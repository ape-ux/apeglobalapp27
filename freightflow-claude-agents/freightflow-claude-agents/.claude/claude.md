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

## Project Rules
1. All XanoScript must follow standard patterns (snake_case params, structured responses)
2. Use snake_case for all Xano function parameters
3. Always validate inputs before API calls
4. Log all errors to agent_message table
5. Test carriers in sandbox before production
6. W/M Rule: 1 CBM = 800 lbs for ocean freight calculations
7. Freight class determined by density (PCF)
