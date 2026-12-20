---
name: FreightFlow Pro AI Agent
description: Freight brokerage automation for Amass Freight and Ambassador International
version: 1.0.0
---

# FreightFlow Pro - AI Agent Workspace

## Business Context
FreightFlow Pro is an AI-powered freight brokerage automation platform for Amass Freight and Ambassador International. We handle:
- LCL/FCL ocean freight quotes
- Door-to-door delivery pricing
- Multi-carrier trucking quotes (TAI, Echo, TQL)
- STG terminal fee calculations
- Automated email-to-quote processing

## Tech Stack
- **Backend**: Xano (Workspace: Freight Flow Ai)
- **MCP Servers**: FreightFlow Ai MCP, Freight Quoting MCP
- **Database**: Xano PostgreSQL
- **Email**: SendGrid (inbound/outbound)
- **Carriers**: TAI TMS, Echo Global, TQL, CH Robinson
- **Frontend**: React/Next.js (planned)

## Xano Workspace Details
- **Workspace ID**: (auto-detected from MCP connection)
- **Branch**: v1 (production)
- **API Base**: app.apeglobal.io

## Key Database Tables
- `quotes` - Freight quotes with multi-leg pricing
- `shipments` - Active shipment tracking
- `containers` - STG container tracking with LFD
- `carriers` - Carrier partnerships and rate cards
- `customers` - Client management (Amass, Ambassador)
- `terminal_fees` - STG fee structures
- `emails` - Email processing queue
- `agent_message` - Error logging and debugging

## Agent Routing Rules

### Development Tasks
Route to `xano-developer` when:
- Building or debugging Xano functions/APIs
- Creating or modifying XanoScript
- Working with database schemas
- Integrating carrier APIs

Route to `api-integrator` when:
- Connecting new carrier APIs (TAI, Echo, etc.)
- Debugging webhook endpoints
- Testing MCP server tools

Route to `debugger` when:
- Fixing errors in agent tools
- Troubleshooting API responses
- Resolving database query issues

Route to `code-reviewer` when:
- After completing any code changes
- Before deploying to production
- Reviewing pull requests

### Marketing Tasks
Route to `content-strategist` when:
- Creating blog posts about freight/logistics
- Developing marketing copy
- Writing customer-facing documentation

Route to `email-copywriter` when:
- Writing quote response templates
- Creating customer onboarding sequences
- Drafting promotional emails

Route to `seo-analyst` when:
- Keyword research for logistics terms
- Analyzing competitor content
- Optimizing website copy

Route to `social-media-manager` when:
- Creating LinkedIn posts
- Developing social content calendar
- Crafting industry thought leadership content

## Project Rules & Standards

### XanoScript Standards
1. Use `snake_case` for all function parameters
2. Use `camelCase` for internal variables
3. Always validate inputs before API calls
4. Return structured responses: `{ success: boolean, data: object, error: string }`
5. Log all errors to `agent_message` table
6. Test in Xano debugger before deployment

### Freight Calculation Rules
1. **W/M Rule**: 1 CBM = 800 lbs for ocean freight (166.67 lbs/cuft)
2. **Freight Class**: Determined by density (PCF - pounds per cubic foot)
3. **Terminal Fees**: STG uses max(weight, volume * 800) for W/M
4. **IPI Calculation**: 0.3464% of cargo value (CBP bond fee)
5. **LFD Tracking**: Last Free Day = Discharge Date + Free Days - 1

### Carrier Integration Rules
- Test all carriers in sandbox before production
- TAI: Use TMS API for real-time quotes
- Echo: Rate engine API with fallback to manual
- Handle rate limit errors gracefully
- Cache carrier rates for 15 minutes

### Error Handling Pattern
```javascript
try {
  // Main logic
  var result = carrier_api_call(params)
  return { success: true, data: result }
} catch (error) {
  // Log to agent_message
  $db.insert("agent_message", {
    level: "error",
    message: error.toString(),
    context: JSON.stringify(params)
  })
  return { success: false, error: error.toString() }
}
```

## Current Development Priorities
1. Fix W/M calculation in STG fee endpoints
2. Debug IPI double-charging issue
3. Implement TAI Cloud rate caching
4. Add LFD alert automation
5. Build email-to-quote parser (Newton integration)

## Common Commands
- List tables: `getTables workspace_id=YOUR_ID`
- Search quotes: `searchTableContent table_id=X search={status:"active"}`
- View API logs: `getApiRequestHistory workspace_id=X`
- Debug function: `getFunction function_id=X include_xanoscript=true`

## Business Contacts
- **Amass Freight**: Primary customer, focus on FCL/LCL ocean
- **Ambassador International**: Secondary, door-to-door specialists
- **Carriers**: TAI (trucking), Echo (LTL/TL), STG (terminal)