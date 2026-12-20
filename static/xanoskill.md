# FreightFlow Pro - Xano Skills & Integration Guide

## Overview

FreightFlow Pro is a multi-channel AI-powered freight quoting system built on Xano. It supports communication via:

- **Web Chat** - Direct chatbot interface
- **Email** - SendGrid Inbound Parse webhook
- **WhatsApp** - Webhook integration
- **Telegram** - Bot API integration
- **Voice** - Text-to-speech/Speech-to-text integration

## Core Agent

### Amass Amb Pricing Manager (Agent #5)

The primary AI agent for LCL ocean freight quoting. Uses Google Gemini 2.5 Flash.

**Capabilities:**
- Parse email/chat inquiries for shipment details
- Calculate freight class (NMFC)
- Geocode ZIP codes for distance calculations
- Find closest CFS facilities
- Get LCL ocean freight rates
- Calculate IPI and terminal fees
- Get trucking/delivery quotes
- Send quote responses via email

## API Endpoints

### Chat Interface
```
POST /api:5e9BgwVw/agent-chat
Content-Type: application/json

{
  "prompt": "I need a quote for shipping 2 pallets from LA to Mumbai"
}
```

### SendGrid Inbound Webhook
```
POST /api:5e9BgwVw/sendgrid-inbound_webhook
Content-Type: application/json

{
  "from": "customer@example.com",
  "to": "equote@amas-amb.com",
  "subject": "LCL Quote Request",
  "text": "Shipment details...",
  "html": "",
  "envelope": "{}"
}
```

## Available Tools

| Tool | Purpose | Required Inputs |
|------|---------|-----------------|
| `enstein` | Primary email quote processor | subject, body, email_from |
| `lcl_parse_email_inquiry` | Parse email for shipment details | email content |
| `geocode_zipcode` | Get coordinates from ZIP | zipcode |
| `determine_freight_class` | Calculate NMFC class | length, width, height, weight |
| `Calculate_NMFC_freight_class` | Alternative freight class calc | dimensions, weight |
| `find_closest_stg` | Find nearest CFS facility | coordinates |
| `call_supabase_rates` | Get LCL ocean rates | origin_port, destination_port, cbm |
| `echo_get_rates` | Alternative rate lookup | route details |
| `calculate_ipi_costs` | Calculate IPI costs | shipment details |
| `calculate_stg_terminal_fees` | Terminal handling fees | facility, cargo |
| `get_delivery_quote` | Trucking/delivery rates | origin, destination |
| `sendgrid_basic_send` | Send email response | to_email, subject, body |
| `quote_email_notification` | Send quote notification | quote details |
| `create_support_ticket` | Create support ticket | user_id, subject, description |
| `log_agent` | Log agent activity | activity data |

## Database Tables

### inbound_email_log
Logs all incoming emails from SendGrid webhook.

| Field | Type | Description |
|-------|------|-------------|
| id | int | Primary key |
| from_address | text | Sender email |
| to_address | text | Recipient email |
| subject | text | Email subject |
| body_text | text | Plain text body |
| body_html | text | HTML body |
| envelope | json | SendGrid envelope |
| received_at | timestamp | When received |
| status | text | processing/completed/failed |
| agent_response | json | Agent's response |
| processed_at | timestamp | When processed |
| error_message | text | Error if failed |

### agent_conversation
Tracks AI agent conversations.

### agent_message
Logs individual messages in conversations.

## Scheduled Tasks

### quote_monitor
Runs every 15 minutes to:
- Find stale pending conversations (>30 min)
- Send alert emails for stale quotes
- Generate daily summary at midnight
- Track failed conversations

## MCP Server Triggers

### freight_quoting_on_connect
Fires when a client connects to the Freight Quoting MCP server.
- Logs connections for audit
- Filters tools based on user permissions
- Initializes session context

## Environment Variables Required

| Variable | Description |
|----------|-------------|
| `gemini_key` | Google Gemini API key |
| `sendgrid_api_key` | SendGrid API key |
| `sendgrid_from_email` | Verified sender email |
| `ALERT_EMAIL` | Email for system alerts |
| `REPORT_EMAIL` | Email for daily reports |

## Chatbot Integration

The chatbot HTML file (`chatbot.html`) connects to the agent-chat endpoint. To use:

1. Host the HTML file on any web server
2. Update the `API_URL` constant to your Xano endpoint
3. No authentication required for testing

## Workflow Example

1. **User sends quote request** (via chat/email/WhatsApp)
2. **System logs the request** to database
3. **Agent receives the prompt** with shipment details
4. **Agent calls enstein tool** to process the request
5. **enstein parses email** and extracts:
   - Origin/destination
   - Cargo dimensions and weight
   - Commodity type
6. **Agent calculates freight class** using dimensions
7. **Agent retrieves rates** from database
8. **Agent compiles quote** with all costs
9. **Agent sends response** via email/chat
10. **System logs completion** in database

## Error Handling

All API endpoints use try_catch blocks to:
- Log errors to database
- Return meaningful error messages
- Update status to "failed" with error details
- Allow for retry/recovery

## Security Notes

- Chat endpoint has `auth = false` for testing
- Production should enable authentication
- Webhook endpoints validate SendGrid signatures
- Environment variables store sensitive keys
