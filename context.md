# FreightFlow Pro Project Context

## Business Overview
AI-powered freight brokerage automation platform for Amass Freight and Ambassador International. Handles LCL/FCL ocean freight quotes, door-to-door delivery pricing, multi-carrier trucking quotes, STG terminal fee calculations, and automated email-to-quote processing.

## Tech Stack
- **Backend**: Xano (Workspace: Freight Flow Ai) with XanoScript (.xs files)
- **Database**: Xano PostgreSQL
- **Frontend**: React 19 + Vite + TypeScript + TailwindCSS 4
- **MCP Servers**: TypeScript-based
- **Email**: SendGrid (inbound/outbound)
- **Maps**: Google Maps API (@react-google-maps/api)
- **Carriers**: TAI TMS, Echo Global, TQL, CH Robinson

## AI Agent Architecture
6 agents communicate via Manager Agent:
- **Email Parser**: Extract shipment data from emails
- **Pricing**: Generate freight quotes
- **Booking**: Book with carriers
- **Dispatch**: Track & manage shipments
- **Customer Service**: Handle inquiries
- **Manager**: Orchestrate & escalate

## Key Modules
- Quote generation automation (LCL/FCL ocean freight)
- Container tracking (STG integration)
- Email parsing with AI agents
- LFD alert management
- Multi-carrier booking (TAI, Echo, TQL, CH Robinson)
- Freight class calculations
- Terminal fee calculations

## Project Structure
```
├── agents/          # AI agent definitions (.xs)
├── apis/            # API endpoints (.xs)
├── functions/       # Reusable XanoScript functions
├── tables/          # Database table definitions (.xs)
├── tasks/           # Scheduled tasks (.xs)
├── tools/           # AI agent tools (.xs)
├── mcp_servers/     # Xano MCP server configs
├── docs/            # XanoScript documentation & guidelines
├── FreightFlowPro/
│   ├── frontend/    # React/Vite frontend
│   └── freight-mcp-server/  # TypeScript MCP server
```

## MCP Endpoints
- Primary: https://xjlt-4ifj-k7qu.n7e.xano.io/x2/mcp/14mHnzDR/mcp/sse
- Secondary: https://xjlt-4ifj-k7qu.n7e.xano.io/x2/mcp/freight_flow_ai_v1/mcp/sse

## Development Workflow
1. **Tables** → Create schemas
2. **Functions** → Build reusable logic
3. **APIs** → Define endpoints
4. **Tasks** → Scheduled jobs
5. **Push** → Sync with `push_all_changes_to_xano`
