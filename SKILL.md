---
name: freightflow-pro
description: |
  FreightFlow Pro freight brokerage automation system built on Xano backend with MCP server integration.
  Use this skill when: (1) Working with freight quotes, shipments, or logistics operations, 
  (2) Building or debugging Xano AI agents, tools, or XanoScript functions,
  (3) Integrating with TAI, Echo, or other carrier APIs,
  (4) Processing emails for quote requests,
  (5) Calculating freight rates, IPI costs, terminal fees, or trucking quotes,
  (6) Managing the multi-agent ecosystem (Email Parser, Pricing, Booking, Dispatch, Customer Service, Manager agents).
---

# FreightFlow Pro Operations Skill

## System Overview

FreightFlow Pro is an AI-powered freight brokerage automation platform for Amass Freight and Ambassador International. The system processes quote requests via email, generates door-to-door shipping quotes, books shipments, and manages the complete freight lifecycle.

### Infrastructure

| Component | Details |
|-----------|---------|
| Backend | Xano (Workspace: Freight Flow Ai, ID: 1) |
| MCP Servers | Freight Quoting MCP (#7), FreightFlow Ai (#2) |
| AI Agents | 6 agents (Email Parser, Pricing, Booking, Dispatch, Customer Service, Manager) |
| Email | SendGrid (inbound parse + outbound) |
| Carriers | TAI TMS, Echo Global, TQL, CH Robinson |
| STG Partner | STG Logistics (86 CFS facilities) |

### MCP Endpoints

```
Primary:   https://xjlt-4ifj-k7qu.n7e.xano.io/x2/mcp/14mHnzDR/mcp/sse
Secondary: https://xjlt-4ifj-k7qu.n7e.xano.io/x2/mcp/freight_flow_ai_v1/mcp/sse
```

## Core Workflows

### 1. Email-to-Quote Workflow

```
Email Received → Parse Email → Geocode ZIP → Find STG Terminal → 
Calculate Freight Class → Get Ocean Rates → Calculate IPI → 
Calculate Terminal Fees → Get Trucking Quotes → Compile Quote → Send Email
```

### 2. Quote-to-Booking Workflow

```
Quote Accepted → Validate Quote → Book Carrier (TAI/Echo) → 
Generate BOL → Create Shipment Record → Send Confirmation → Notify Dispatch
```

### 3. Shipment Tracking Workflow

```
Shipment Booked → Schedule Pickup → Monitor Tracking → 
Update Status → Handle Exceptions → Deliver → Get POD → Close Shipment
```

## Agent Specifications

### Agent Roles & Tools

| Agent | ID | Purpose | Key Tools |
|-------|-----|---------|-----------|
| Email Parser | 10 | Extract shipment data from emails | parse_email, validate_address, extract_attachments |
| Pricing | 5 | Generate freight quotes | geocode, find_stg, calc_freight_class, get_rates, calc_ipi |
| Booking | 11 | Book shipments with carriers | book_tai, book_echo, generate_bol, create_shipment |
| Dispatch | 12 | Track & manage shipments | track_shipment, update_status, handle_exception |
| Customer Service | 13 | Handle inquiries & support | search_shipments, get_quote_status, create_ticket |
| Manager | 14 | Orchestrate & escalate | call_agent, route_request, handle_escalation |

### Agent Communication Pattern

Agents communicate via the Manager Agent using `call_agent` tool:
```javascript
// Manager calling Pricing Agent
call_agent({ agent_id: 5, prompt: "Generate quote for shipment: {...}" })
```

## Pricing Calculations

### W/M Rule (Weight/Measure)

Ocean freight uses whichever is greater:
- **1 CBM = 800 lbs** (volume-to-weight conversion)
- Calculate both, charge the higher

```javascript
// W/M Calculation
const volumeWeight = cbm * 800; // lbs
const actualWeight = weight_kg * 2.20462; // convert to lbs
const chargeableWeight = Math.max(volumeWeight, actualWeight);
```

### Freight Class Determination

Based on density (PCF = lbs per cubic foot):
```javascript
const volumeCuFt = (length * width * height) / 1728; // inches to cu ft
const density = weight / volumeCuFt;

// Density → Class mapping
// ≥50 PCF → Class 50    |  ≥35 PCF → Class 55
// ≥30 PCF → Class 60    |  ≥22.5 PCF → Class 65
// ≥15 PCF → Class 70    |  ≥13.5 PCF → Class 77.5
// ≥12 PCF → Class 85    |  ≥10.5 PCF → Class 92.5
// ≥9 PCF → Class 100    |  ≥8 PCF → Class 110
// ≥7 PCF → Class 125    |  ≥6 PCF → Class 150
// ≥5 PCF → Class 175    |  ≥4 PCF → Class 200
// ≥3 PCF → Class 250    |  ≥2 PCF → Class 300
// ≥1 PCF → Class 400    |  <1 PCF → Class 500
```

### STG Terminal Fees Structure

| Fee Type | Amount | Notes |
|----------|--------|-------|
| Handling | $125 | Per shipment |
| Documentation | $75 | Per shipment |
| Drayage | $350 | Port to CFS |
| Storage | $25/day | 3 days free |
| Exam | $150 | If required |
| Chassis | $75/day | If needed |

### IPI (Inland Point Intermodal) Costs

IPI rates vary by origin port and destination zone. Query `ipi_rates` table with:
- `origin_port`: LAX, NYC, CHI, etc.
- `destination_zip`: 5-digit ZIP code

## XanoScript Patterns

### Tool Function Template

```javascript
// Standard tool function structure
function tool_name(inputs) {
  // 1. Validate inputs
  if (!inputs.required_field) {
    return { error: "Missing required field" };
  }
  
  // 2. Process data
  const result = processData(inputs);
  
  // 3. Return structured response
  return {
    success: true,
    data: result
  };
}
```

### Database Query Pattern

```javascript
// Query with filters
const records = db.query("table_name")
  .filter("field", "=", value)
  .filter("status", "!=", "deleted")
  .get();
```

### API Call Pattern (TAI)

```javascript
// TAI Rate Quote Request
const taiRequest = {
  AuthenticationKey: env.TAI_API_KEY,
  OriginZipCode: origin_zip,
  DestinationZipCode: dest_zip,
  Commodities: [{
    HandlingQuantity: pieces,
    Length: length,
    Width: width,
    Height: height,
    WeightTotal: weight,
    FreightClass: freight_class,
    PackagingType: 120 // Pallet
  }]
};
```

## Environment Variables

| Variable | Purpose |
|----------|---------|
| TAI_API_KEY | TAI TMS authentication |
| ECHO_API_KEY | Echo Global authentication |
| SENDGRID_API_KEY | SendGrid email service |
| SENDGRID_FROM_EMAIL | Verified sender address |
| GOOGLE_MAPS_KEY | Geocoding service |

## Database Tables

### Core Tables

| Table | Purpose |
|-------|---------|
| customer | Customer records with credit terms |
| quote_request | Inbound quote requests from email |
| quote | Generated quotes with itemized costs |
| shipment | Booked shipments with tracking |
| shipment_event | Tracking events timeline |
| carrier | Carrier info and API credentials |

### Reference Tables

| Table | Purpose |
|-------|---------|
| stg_facility_fees | STG terminal locations and fees |
| ipi_rates | IPI inland transportation rates |
| accessorial | Accessorial service codes |
| package_types | Package type codes |
| hazmat_classes | Hazmat classifications |

### Agent Tables

| Table | Purpose |
|-------|---------|
| agent_conversation | Agent session tracking |
| agent_message | Conversation message logs |

## Troubleshooting

### Common Tool Errors

| Error | Cause | Fix |
|-------|-------|-----|
| "Missing param: X" | Parameter name mismatch | Check camelCase vs snake_case |
| "Unsupported parameter reference" | Query on non-existent column | Add column or remove filter |
| "Function does not exist" | Missing dependency | Create required function |
| "ACCESS_DENIED" | Invalid API key | Check environment variable |

### Debugging Steps

1. Check `agent_message` table for error details
2. Verify environment variables are set
3. Test tool in isolation with known inputs
4. Check API response codes and bodies
5. Verify database columns exist

## Integration Patterns

### SendGrid Inbound Email

Webhook endpoint receives:
```json
{
  "from": "customer@example.com",
  "to": "quotes@amas-amb.com",
  "subject": "Quote Request",
  "text": "Email body content",
  "attachments": 0
}
```

### MCP Tool Call

```javascript
// From external AI (Claude, etc.)
const result = await client.callTool('enstein', {
  body: 'Get quote for 2 pallets, 48x40x48, 500lbs each, LA to NYC'
});
```

## File References

- `references/agents.md` - Detailed agent configurations and prompts
- `references/api-schemas.md` - TAI, Echo, carrier API schemas
- `references/database-schema.md` - Complete table definitions
- `references/xanoscript-examples.md` - Code examples for common operations
