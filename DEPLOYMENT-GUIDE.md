# FreightFlow Pro - Component Deployment Guide

## Overview

This guide covers deploying three automation components to your Xano workspace:

1. **SendGrid Inbound Webhook** - API endpoint to receive quote request emails
2. **Quote Monitor Task** - Scheduled background task (every 15 min)
3. **MCP Server Trigger** - Fires on client connection to Freight Quoting MCP

---

## Component 1: SendGrid Inbound Webhook API Endpoint

### Purpose
Receives incoming emails from SendGrid Inbound Parse and routes them to Agent #5 (Amass Amb Pricing Manager) for automated quote generation.

### Configuration

| Setting | Value |
|---------|-------|
| **API Group** | Sendgrid Validation (ID: 26) |
| **Path** | `/sendgrid/inbound` |
| **Method** | POST |
| **Authentication** | None (SendGrid doesn't send auth) |
| **Full URL** | `https://xjlt-4ifj-k7qu.n7e.xano.io/api:v1/sendgrid/inbound` |

### Workflow

```
1. SendGrid POSTs email data to webhook
2. Extract email fields (from, to, subject, body)
3. Log to agent_conversation table
4. Call Agent #5 with formatted prompt
5. Agent processes quote (parse → geocode → calculate → respond)
6. Log completion and return status
```

### Deployment via Xano Metadata API

```bash
curl -X POST "https://xjlt-4ifj-k7qu.n7e.xano.io/api:meta/workspace/1/api" \
  -H "Authorization: Bearer YOUR_METADATA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "api_group_id": 26,
    "xanoscript": "... (contents of 1-sendgrid-inbound-webhook.xs) ..."
  }'
```

### SendGrid Configuration

1. Log into SendGrid Dashboard → Settings → Inbound Parse
2. Add Host & URL:
   - **Domain**: `quotes.amas-amb.com` (or your domain)
   - **URL**: `https://xjlt-4ifj-k7qu.n7e.xano.io/api:v1/sendgrid/inbound`
3. Enable "POST the raw, full MIME message"
4. Configure MX records: Point to `mx.sendgrid.net`

---

## Component 2: Quote Monitor Background Task

### Purpose
Runs every 15 minutes to:
- Find stale pending conversations (>30 min old)
- Alert operations team via email
- Generate daily summary reports at midnight
- Track failed conversations for retry

### Schedule

| Setting | Value |
|---------|-------|
| **Frequency** | Every 15 minutes (900 seconds) |
| **Start Time** | 2025-12-21 00:00:00 UTC |
| **End Time** | None (runs indefinitely) |

### Alerts Sent

1. **Stale Quote Alert**: When a quote request is pending >30 minutes
   - Recipient: `equote@amas-amb.com`
   - Subject: `⚠️ Stale Quote Request Alert - Conversation #[ID]`

2. **Daily Summary** (at midnight):
   - Total requests processed
   - Completion rate
   - Current stale/failed counts

### Deployment via Xano Metadata API

```bash
curl -X POST "https://xjlt-4ifj-k7qu.n7e.xano.io/api:meta/workspace/1/task" \
  -H "Authorization: Bearer YOUR_METADATA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "xanoscript": "... (contents of 2-quote-monitor-task.xs) ..."
  }'
```

### Environment Variables Required

| Variable | Description |
|----------|-------------|
| `sendgrid_api_key` | Your SendGrid API key (SG.xxx) |
| `sendgrid_from_email` | Verified sender email |

---

## Component 3: MCP Server Trigger

### Purpose
Fires when a client connects to the Freight Quoting MCP server (ID: 7). Used for:
- Connection logging and audit
- Permission-based tool filtering
- Context initialization

### Configuration

| Setting | Value |
|---------|-------|
| **MCP Server** | Freight Quoting MCP (ID: 7) |
| **Trigger Event** | Client Connection |
| **Action** | `{connection: true}` |

### Features

1. **Connection Logging**: Creates record in `agent_conversation` table
2. **Permission Filtering**: Optionally restricts tools based on user role
3. **Context Initialization**: Adds workspace context to toolset

### Deployment via Xano Metadata API

```bash
curl -X POST "https://xjlt-4ifj-k7qu.n7e.xano.io/api:meta/workspace/1/mcp_server_trigger" \
  -H "Authorization: Bearer YOUR_METADATA_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "mcp_server_id": 7,
    "xanoscript": "... (contents of 3-mcp-server-trigger.xs) ..."
  }'
```

---

## Deployment Checklist

### Pre-Deployment
- [ ] Verify Xano Metadata API access token has required scopes
- [ ] Confirm SendGrid account is configured with verified sender
- [ ] Ensure `agent_conversation` and `agent_message` tables exist
- [ ] Verify Agent #5 (Amass Amb Pricing Manager) is configured

### Deployment Steps
1. [ ] Create SendGrid inbound webhook endpoint in API Group 26
2. [ ] Create quote_monitor background task
3. [ ] Create MCP server trigger for server #7
4. [ ] Configure SendGrid Inbound Parse with webhook URL
5. [ ] Set up MX records for receiving domain
6. [ ] Test inbound email processing end-to-end

### Post-Deployment Verification
- [ ] Send test email to `quotes@amas-amb.com`
- [ ] Verify webhook receives the email (check Xano request history)
- [ ] Confirm Agent #5 processes the quote
- [ ] Check `agent_conversation` table for new record
- [ ] Verify quote response email is sent
- [ ] Test MCP connection and trigger logging
- [ ] Wait 15 min and verify task execution in task history

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Webhook not receiving emails | Check SendGrid Inbound Parse settings; verify MX records |
| Agent not processing | Verify Agent #5 tools are configured; check agent_message for errors |
| Task not running | Ensure task is enabled and published; check schedule settings |
| MCP trigger not firing | Verify mcp_server name matches exactly; check MCP server is enabled |
| Email not sending | Verify sendgrid_api_key and sendgrid_from_email env variables |

---

## API Endpoints Summary

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/sendgrid/inbound` | POST | Receive SendGrid webhook |
| (Task) `quote_monitor` | Scheduled | Monitor stale quotes |
| (Trigger) `freight_quoting_on_connect` | Event | MCP connection handler |

---

## Files Included

1. `1-sendgrid-inbound-webhook.xs` - API endpoint XanoScript
2. `2-quote-monitor-task.xs` - Background task XanoScript
3. `3-mcp-server-trigger.xs` - MCP trigger XanoScript
4. `DEPLOYMENT-GUIDE.md` - This deployment guide

---

*FreightFlow Pro - Powered by Xano & Anthropic Claude*
