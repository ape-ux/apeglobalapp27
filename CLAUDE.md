# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FreightFlow Pro is an AI-powered freight brokerage automation platform for Amass Freight and Ambassador International. The system processes quote requests via email, generates door-to-door shipping quotes (LCL/FCL ocean freight), books shipments with multiple carriers, calculates STG terminal fees, and manages the complete freight lifecycle through 6 AI agents.

## Tech Stack

- **Backend**: Xano (Workspace: Freight Flow Ai) with XanoScript (.xs files)
- **Frontend**: React 19 + Vite + TypeScript + TailwindCSS 4 (in `FreightFlowPro/frontend/`)
- **MCP Servers**: TypeScript-based (`FreightFlowPro/freight-mcp-server/`)
- **Database**: Xano PostgreSQL
- **Carriers**: TAI TMS, Echo Global, TQL, CH Robinson
- **Email**: SendGrid (inbound/outbound)
- **Maps**: Google Maps API (@react-google-maps/api)

## Common Commands

### Frontend (FreightFlowPro/frontend/)
```bash
npm run dev      # Start dev server
npm run build    # TypeScript check + Vite build
npm run lint     # ESLint
npm run preview  # Preview production build
```

### MCP Server (FreightFlowPro/freight-mcp-server/)
```bash
npm run build    # Compile TypeScript
npm run dev      # Watch mode
npm run start    # Run compiled server
```

### Xano Sync
```bash
# Push all changes to Xano backend
push_all_changes_to_xano  # (Xano MCP tool)

# Get API specs before frontend work
get_xano_api_specifications  # (Xano MCP tool)
```

### Windows Note
When running npx commands on Windows, use `cmd /c` prefix:
```bash
cmd /c npx <command>
```

## Project Structure

```
├── agents/          # AI agent definitions (.xs)
├── apis/            # API endpoints (.xs)
├── functions/       # Reusable XanoScript functions
├── tables/          # Database table definitions (.xs)
├── tasks/           # Scheduled tasks (.xs)
├── tools/           # AI agent tools (.xs)
├── mcp_servers/     # Xano MCP server configs
├── static/          # Static frontend assets
├── docs/            # XanoScript documentation & guidelines
├── FreightFlowPro/
│   ├── frontend/    # React/Vite frontend
│   └── freight-mcp-server/  # TypeScript MCP server
```

## XanoScript Development Workflow

Work through these phases sequentially:

1. **Tables** (`tables/`): Create without cross-references first, add relationships after all tables exist
2. **Functions** (`functions/`): Build reusable logic
3. **APIs** (`apis/`): Define endpoints
4. **Tasks** (`tasks/`): Scheduled jobs
5. **Push**: Sync with `push_all_changes_to_xano`

### Key Documentation
- `docs/table_guideline.md` / `docs/table_examples.md`
- `docs/function_guideline.md` / `docs/function_examples.md`
- `docs/api_query_guideline.md` / `docs/api_query_examples.md`
- `docs/db_query_guideline.md` - Database query syntax
- `docs/expression_guideline.md` - Expression lexicon
- `docs/functions.md` - Statement reference
- `docs/input_guideline.md` - Input parameter syntax
- `docs/tips_and_tricks.md` - XanoScript syntax rules

### XanoScript Syntax Rules
- Comments use `//` on their own line, outside statements
- Use snake_case for function parameters
- Break complex expressions into intermediate variables
- Use built-in user auth/table; extend rather than recreate

## AI Agent Architecture

6 agents communicate via Manager Agent using `call_agent` tool:

| Agent | Purpose | Key Tools |
|-------|---------|-----------|
| Email Parser | Extract shipment data from emails | parse_email, validate_address |
| Pricing | Generate freight quotes | geocode, find_stg, calc_freight_class, get_rates |
| Booking | Book with carriers | book_tai, book_echo, generate_bol |
| Dispatch | Track & manage shipments | track_shipment, update_status |
| Customer Service | Handle inquiries | search_shipments, get_quote_status |
| Manager | Orchestrate & escalate | call_agent, route_request |

### MCP Endpoints
```
Primary:   https://xjlt-4ifj-k7qu.n7e.xano.io/x2/mcp/14mHnzDR/mcp/sse
Secondary: https://xjlt-4ifj-k7qu.n7e.xano.io/x2/mcp/freight_flow_ai_v1/mcp/sse
```

## Freight Pricing Calculations

### W/M Rule (Weight/Measure)
Ocean freight charges whichever is greater: 1 CBM = 800 lbs

### Freight Class (by density PCF = lbs/cu ft)
- >= 50 PCF: Class 50
- >= 30 PCF: Class 60
- >= 15 PCF: Class 70
- >= 10.5 PCF: Class 92.5
- < 1 PCF: Class 500

### STG Terminal Fees
- Handling: $125/shipment
- Documentation: $75/shipment
- Drayage: $350 (port to CFS)
- Storage: $25/day (3 days free)

## Xano Workspace Information

- **Workspace ID**: Check with `listWorkspaces` MCP tool
- **Primary MCP**: https://xjlt-4ifj-k7qu.n7e.xano.io/x2/mcp/14mHnzDR/mcp/sse
- **Secondary MCP**: https://xjlt-4ifj-k7qu.n7e.xano.io/x2/mcp/freight_flow_ai_v1/mcp/sse

### Working with Xano MCP
1. Confirm workspace ID with user or use `listWorkspaces`
2. Use `getWorkspaceContext` to map all workspace items
3. Consult `documentation` tool for XanoScript syntax before generating code
4. Set `include_xanoscript: true` when viewing existing items

### Database Modifications (CRITICAL)
**ALWAYS confirm with user before:**
- Removing table columns
- Renaming columns
- Changing schema types
- Deleting tables
- Truncating tables
- Bulk delete operations

Database changes can cause irreversible damage. Only skip confirmation if user explicitly requests it.

## Project Rules

1. All XanoScript must follow patterns in `SKILL.md` and `xano_instance/SKILL.md`
2. Use snake_case for Xano function parameters
3. Always validate inputs before API calls
4. Log errors to `agent_message` table
5. Test carriers in sandbox before production
6. Break complex expressions into intermediate variables
7. Use built-in user auth/table; extend rather than recreate
8. Comments use `//` on their own line, outside statements
