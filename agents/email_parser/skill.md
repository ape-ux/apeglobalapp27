---
name: email-parser-agent
description: |
  Email Parser Agent for FreightFlow Pro. Extracts structured shipment data from inbound quote request emails.
  Use this agent when: (1) Processing incoming quote request emails, (2) Extracting POL, POD, dimensions, weight, commodity from email text,
  (3) Parsing customer contact information from emails, (4) Validating ZIP codes and addresses, (5) Identifying special requirements (hazmat, temperature, etc.)
---

# Email Parser Agent Skill

## Agent Overview

| Property | Value |
|----------|-------|
| Agent ID | 10 |
| Canonical | email-parser-v1 |
| LLM Provider | Anthropic Claude Sonnet |
| Model | claude-sonnet-4-20250514 |
| Max Steps | 8 |
| Temperature | 0.1 |

## Purpose

The Email Parser Agent is the first agent in the quote workflow. It receives raw email content from the SendGrid inbound webhook and extracts all relevant shipment details into a structured JSON format for downstream processing by the Pricing Agent.

## Trigger Points

1. **SendGrid Inbound Webhook** - Email received at quotes@amas-amb.com
2. **Manager Agent** - Routed from Manager when request_type = "email_quote"
3. **API Endpoint** - Direct call via `/agent_manager/email_webhook`

## Available Tools

| Tool Name | Purpose | Required Inputs |
|-----------|---------|-----------------|
| `lcl_parse_email_inquiry` | AI-powered email parsing for LCL shipments | email_body, sender |
| `Parse_incoming_email_to_extract_shipment_details` | General email parsing | email_body |
| `geocode_zipcode` | Validate and geocode ZIP codes | zipCode, country? |
| `api_geocode_zipcode` | Alternative geocoding endpoint | zipCode, country? |
| `sendgrid_basic_send` | Send confirmation/clarification emails | to, subject, body |

## Input Schema

```json
{
  "sender": "customer@example.com",
  "subject": "Quote Request - LA to India",
  "email_body": "We need to ship 2 pallets of electronics...",
  "attachments": null
}
```

## Output Schema

```json
{
  "parsing_success": true,
  "confidence_score": 0.95,
  "pol": {
    "port_code": "LAX",
    "city": "Los Angeles",
    "state": "CA",
    "country": "US"
  },
  "pod": {
    "port_code": "INNSA",
    "city": "Nhava Sheva",
    "country": "IN"
  },
  "delivery": {
    "address": "123 Industrial Park",
    "city": "Mumbai",
    "state": "MH",
    "zip": "400001",
    "country": "IN"
  },
  "cargo": {
    "commodity": "Electronics",
    "hs_code": "8471.30",
    "pieces": 2,
    "packaging": "Pallets",
    "dimensions": {
      "length": 48,
      "width": 40,
      "height": 48,
      "unit": "in"
    },
    "weight": {
      "gross": 1000,
      "unit": "lbs"
    },
    "is_hazmat": false,
    "hazmat_details": null,
    "stackable": true,
    "temperature_controlled": false
  },
  "customer": {
    "name": "John Smith",
    "company": "ABC Corp",
    "email": "john@abc.com",
    "phone": "+1-555-123-4567"
  },
  "service_type": "LCL",
  "missing_fields": [],
  "clarification_needed": []
}
```

## Data Extraction Rules

### Location Extraction

| Pattern | Extraction |
|---------|------------|
| "from Los Angeles" | Origin city = Los Angeles |
| "to India" | Destination country = IN |
| "deliver to 90210" | Delivery ZIP = 90210 |
| "ship from LAX" | POL = LAX |
| "destination Mumbai" | Destination city = Mumbai |

### Cargo Extraction

| Pattern | Extraction |
|---------|------------|
| "2 pallets" | pieces = 2, packaging = Pallets |
| "48x40x48" | L=48, W=40, H=48 |
| "500 lbs each" | weight = 500 * pieces |
| "electronics" | commodity = Electronics |
| "Class 70" | freight_class = 70 |
| "hazmat Class 3" | is_hazmat = true, class = 3 |

### Customer Extraction

| Pattern | Extraction |
|---------|------------|
| "From: John Smith <john@abc.com>" | name, email |
| "ABC Corporation" | company |
| "Call me at 555-123-4567" | phone |

## Validation Rules

1. **Required Fields** - Origin, Destination, Weight must be present
2. **ZIP Code Validation** - Use geocode_zipcode to verify US ZIPs
3. **Weight Limits** - Flag if > 20,000 lbs (may need FTL)
4. **Dimension Limits** - Flag if any dimension > 96" (oversized)
5. **Hazmat Check** - Look for UN numbers, hazmat keywords

## Error Handling

### Missing Critical Data

If critical fields are missing, add to `missing_fields` array:
```json
{
  "parsing_success": false,
  "missing_fields": ["destination", "weight"],
  "clarification_needed": ["Please provide destination address and approximate weight"]
}
```

### Ambiguous Data

If data is unclear, add to `clarification_needed`:
```json
{
  "clarification_needed": [
    "Is the weight 500 lbs total or per piece?",
    "Do you need door delivery or port-to-port?"
  ]
}
```

## Handoff to Pricing Agent

After successful parsing, the Manager Agent routes the structured data to the Pricing Agent:

```javascript
// Manager Agent handoff
invoke_agent({
  agent_name: "Pricing Agent v2",
  prompt: "Generate quote for parsed shipment",
  context: parsed_email_result
});
```

## Test Scenarios

### Test 1: Complete LCL Request

**Input:**
```
From: shipping@acme.com
Subject: Quote Request - LA to Mumbai

Hi,

We need to ship 2 pallets of auto parts from our warehouse in Los Angeles 90210 to Mumbai, India.

Each pallet is 48x40x48 inches, weight 500 lbs.
Commodity: Auto Parts (HS 8708.99)
Please deliver to: 123 Industrial Park, Andheri East, Mumbai 400069

Need quote ASAP. Thanks!
John Smith
ACME Industries
555-123-4567
```

**Expected Output:**
```json
{
  "parsing_success": true,
  "confidence_score": 0.98,
  "pol": { "city": "Los Angeles", "state": "CA", "country": "US" },
  "pod": { "city": "Mumbai", "country": "IN" },
  "cargo": {
    "commodity": "Auto Parts",
    "hs_code": "8708.99",
    "pieces": 2,
    "dimensions": { "length": 48, "width": 40, "height": 48, "unit": "in" },
    "weight": { "gross": 1000, "unit": "lbs" }
  },
  "customer": {
    "name": "John Smith",
    "company": "ACME Industries",
    "email": "shipping@acme.com",
    "phone": "555-123-4567"
  }
}
```

### Test 2: Incomplete Request

**Input:**
```
Need quote to ship some boxes to India. Call me.
```

**Expected Output:**
```json
{
  "parsing_success": false,
  "confidence_score": 0.2,
  "missing_fields": ["origin", "weight", "dimensions", "commodity"],
  "clarification_needed": [
    "What is the origin/pickup location?",
    "What are the approximate dimensions and weight?",
    "What is the commodity being shipped?"
  ]
}
```

## Integration with Workflow

```
┌─────────────────┐
│ SendGrid Webhook│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Manager Agent   │
│ (route request) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐     ┌─────────────────┐
│ EMAIL PARSER    │────▶│ Pricing Agent   │
│ (this agent)    │     │ (get rates)     │
└─────────────────┘     └─────────────────┘
```

## File References

- Agent Definition: `agents/email_parser_agent.xs`
- Webhook Endpoint: `apis/agent_manager/email_webhook_POST.xs`
- Tools: `tools/lcl_parse_email_inquiry.xs`, `tools/geocode_zipcode.xs`
