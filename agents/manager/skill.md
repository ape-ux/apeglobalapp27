---
name: manager-agent
description: |
  Manager Agent (Orchestrator) for FreightFlow Pro. Routes requests to specialized agents.
  Use this agent when: (1) Processing incoming requests that need routing, (2) Coordinating multi-step workflows,
  (3) Handling escalations from other agents, (4) Managing complex tasks requiring multiple agents,
  (5) Classifying request intent and determining appropriate agent.
---

# Manager Agent Skill

## Agent Overview

| Property | Value |
|----------|-------|
| Agent ID | 1 |
| Canonical | manager-agent-v1 |
| LLM Provider | Anthropic Claude |
| Model | claude-sonnet-4-20250514 |
| Max Steps | 15 |
| Temperature | 0.2 |

## Purpose

The Manager Agent is the central orchestrator for the FreightFlow Pro multi-agent system. It receives all incoming requests, classifies intent, routes to appropriate specialized agents, and coordinates complex multi-step workflows that span multiple agents.

## Trigger Points

1. **API Entry Point** - All requests via `/agent_manager/process_request`
2. **Email Webhook** - Inbound emails via `/agent_manager/email_webhook`
3. **Customer Portal** - User interactions requiring routing
4. **Escalations** - Issues escalated from specialized agents
5. **Scheduled Tasks** - Workflow-triggered events

## Available Tools

| Tool Name | Purpose | Required Inputs |
|-----------|---------|-----------------|
| `invoke_agent` | Invoke any specialized agent | agent_name, prompt, context |
| `process_email_agent` | Trigger email processing workflow | email_body, sender, subject |
| `log_agent` | Log workflow activity | action, details, request_id |
| `create_support_ticket` | Escalate unresolvable issues | priority, category, description |

## Specialized Agents Under Management

| Agent | Responsibility | When to Route |
|-------|---------------|---------------|
| Email Parser Agent | Parse email inquiries | Inbound quote emails |
| Pricing Agent v2 | Calculate freight rates | Quote requests |
| Booking Agent | Create shipment bookings | Quote acceptance |
| Dispatch Agent | Track shipments | Status inquiries |
| Customer Service Agent v2 | Handle support | General questions |

## Input Schema

```json
{
  "prompt": "Process this quote request",
  "request_type": "EMAIL_QUOTE",
  "channel": "email",
  "email_subject": "Quote Request - LA to Mumbai",
  "email_body": "We need to ship 2 pallets...",
  "sender": "customer@example.com",
  "customer_id": 12345,
  "user_id": 12345,
  "context": {
    "source": "sendgrid_webhook",
    "priority": "normal"
  }
}
```

### Request Types

| Type | Description | Agent Flow |
|------|-------------|------------|
| `EMAIL_QUOTE` | Email with shipping inquiry | Email Parser -> Pricing |
| `DIRECT_QUOTE` | Direct quote with details | Pricing |
| `BOOKING` | Book a shipment | Booking |
| `TRACKING` | Shipment status | Dispatch |
| `SUPPORT` | General question/issue | Customer Service |
| `ESCALATION` | Issue from another agent | Varies |
| `MULTI_STEP` | Complex workflow | Multiple agents |

### Channels

| Channel | Source |
|---------|--------|
| `email` | Inbound email (SendGrid) |
| `api` | Direct API call |
| `portal` | Customer web portal |
| `chat` | Live chat widget |
| `phone` | Phone integration (future) |

## Output Schema

```json
{
  "request_classified": true,
  "request_id": "REQ-20251221-00123",
  "intent": "EMAIL_QUOTE",
  "confidence": 0.95,
  "agents_invoked": [
    {
      "agent": "Email Parser Agent",
      "invoked_at": "2025-12-21T10:00:00Z",
      "completed_at": "2025-12-21T10:00:05Z",
      "status": "completed"
    },
    {
      "agent": "Pricing Agent v2",
      "invoked_at": "2025-12-21T10:00:05Z",
      "completed_at": "2025-12-21T10:00:15Z",
      "status": "completed"
    }
  ],
  "workflow_steps": [
    {
      "step": 1,
      "agent": "Email Parser Agent",
      "action": "Parse email inquiry",
      "status": "completed",
      "output_summary": "Extracted: LA to Mumbai, 2 pallets, 1000 lbs"
    },
    {
      "step": 2,
      "agent": "Pricing Agent v2",
      "action": "Calculate rates",
      "status": "completed",
      "output_summary": "3 carrier options, best: $1,028"
    },
    {
      "step": 3,
      "agent": "Pricing Agent v2",
      "action": "Send quote email",
      "status": "completed",
      "output_summary": "Quote email sent to customer@example.com"
    }
  ],
  "final_response": {
    "success": true,
    "message": "Quote generated and sent to customer",
    "data": {
      "quote_id": "QT-20251221-001",
      "total_options": 3,
      "best_rate": 1028.00,
      "customer_notified": true
    }
  },
  "escalation_needed": false,
  "next_action": "Await customer response",
  "processing_time_ms": 15000
}
```

## Intent Classification Logic

### Pattern Recognition

| Pattern | Detected Intent |
|---------|-----------------|
| Email with "quote", "rate", "ship" | EMAIL_QUOTE |
| "Track", "where is", "status" | TRACKING |
| "Book", "confirm", "accept quote" | BOOKING |
| Contains shipper/consignee + weight | DIRECT_QUOTE |
| "Help", "question", "issue" | SUPPORT |
| Profanity, "manager", "complaint" | ESCALATION |

### Classification Confidence

| Confidence | Action |
|------------|--------|
| > 0.9 | Route immediately |
| 0.7 - 0.9 | Route with monitoring |
| 0.5 - 0.7 | Ask for clarification |
| < 0.5 | Route to Customer Service |

## Workflow Orchestration

### Email-to-Quote Workflow

```
┌─────────────────┐
│ Inbound Email   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ MANAGER AGENT   │ ← Classify intent
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Email Parser    │ ← Extract shipment data
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Pricing Agent   │ ← Get carrier rates
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Send Quote Email│ ← Notify customer
└─────────────────┘
```

### Quote-to-Booking Workflow

```
┌─────────────────┐
│ Customer Accepts│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ MANAGER AGENT   │ ← Verify quote
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Booking Agent   │ ← Create booking
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Dispatch Agent  │ ← Setup tracking
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Notify Customer │ ← Confirmation
└─────────────────┘
```

### Customer Support Workflow

```
┌─────────────────┐
│ Customer Inquiry│
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ MANAGER AGENT   │ ← Classify request
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌───────┐ ┌───────────┐
│Support│ │Specialist │ ← If specific
│ Agent │ │  Agent    │   domain needed
└───┬───┘ └─────┬─────┘
    │           │
    └─────┬─────┘
          ▼
┌─────────────────┐
│ Final Response  │
└─────────────────┘
```

## Error Handling

### Agent Failure Recovery

| Agent Failure | Recovery Action |
|---------------|-----------------|
| Email Parser | Request manual input from customer |
| Pricing Agent | Check data completeness, retry with defaults |
| Booking Agent | Verify quote, try alternate carrier |
| Dispatch Agent | Create support ticket, notify customer |
| Customer Service | Escalate to human support |

### Error Response Schema

```json
{
  "request_classified": true,
  "intent": "EMAIL_QUOTE",
  "agents_invoked": [
    {
      "agent": "Email Parser Agent",
      "status": "failed",
      "error": "Could not extract destination"
    }
  ],
  "error_recovery": {
    "attempted": true,
    "action": "Sent clarification email",
    "fallback_agent": "Customer Service Agent v2"
  },
  "final_response": {
    "success": false,
    "message": "Need more information to generate quote",
    "required_info": ["destination address"]
  },
  "escalation_needed": true,
  "support_ticket": "TKT-20251221-00456"
}
```

## Escalation Criteria

### Auto-Escalate Conditions

| Condition | Priority | Action |
|-----------|----------|--------|
| Agent fails 3 times | High | Create ticket, notify ops |
| Customer requests manager | High | Route to senior support |
| Workflow stuck > 5 min | Medium | Log, retry, escalate |
| Data inconsistency | Medium | Flag for review |
| Security concern | Critical | Immediate escalation |

## Logging and Audit

All workflow steps are logged via `log_agent`:

```json
{
  "request_id": "REQ-20251221-00123",
  "timestamp": "2025-12-21T10:00:00Z",
  "action": "AGENT_INVOKED",
  "agent": "Email Parser Agent",
  "input_summary": "Email from customer@example.com",
  "output_summary": "Parsed: LA to Mumbai shipment",
  "duration_ms": 5000,
  "status": "completed"
}
```

## Test Scenarios

### Test 1: Email Quote Workflow

**Input:**
```json
{
  "request_type": "EMAIL_QUOTE",
  "email_body": "Need quote for 2 pallets LA to Mumbai",
  "sender": "customer@example.com"
}
```

**Expected:** Email Parser -> Pricing -> Quote email sent

### Test 2: Direct Quote

**Input:**
```json
{
  "request_type": "DIRECT_QUOTE",
  "prompt": "Quote for 500 lbs from 90210 to 33101"
}
```

**Expected:** Pricing Agent only -> Quote returned

### Test 3: Complex Escalation

**Input:**
```json
{
  "request_type": "ESCALATION",
  "prompt": "Customer complaint: third late delivery",
  "priority": "high"
}
```

**Expected:** Log -> Customer Service -> Support ticket -> Manager notification

## Performance Metrics

| Metric | Target |
|--------|--------|
| Intent classification accuracy | > 95% |
| Average workflow time | < 30s |
| Agent failure rate | < 2% |
| Escalation rate | < 5% |
| Customer satisfaction | > 4.5/5 |

## File References

- Agent Definition: `agents/manager_agent.xs`
- API Endpoint: `apis/agent_manager/process_request_POST.xs`
- Email Webhook: `apis/agent_manager/email_webhook_POST.xs`
- Invoke Tool: `tools/invoke_agent.xs`
