---
name: customer-service-agent
description: |
  Customer Service Agent for FreightFlow Pro. Handles customer inquiries and support.
  Use this agent when: (1) Answering customer questions about quotes or shipments,
  (2) Looking up customer account information, (3) Handling complaints and issues,
  (4) Creating support tickets for escalation, (5) Providing tracking information.
---

# Customer Service Agent Skill

## Agent Overview

| Property | Value |
|----------|-------|
| Agent ID | 13 |
| Canonical | customer-service-v2 |
| LLM Provider | Anthropic Claude |
| Model | claude-sonnet-4-20250514 |
| Max Steps | 8 |
| Temperature | 0.3 |

## Purpose

The Customer Service Agent provides empathetic, professional support to FreightFlow Pro customers. It handles inquiries about quotes, shipments, and account information, resolves issues when possible, and creates support tickets for complex problems requiring human intervention.

## Trigger Points

1. **Customer Portal Chat** - Live chat widget on website
2. **Email Inquiry** - Incoming customer emails
3. **Manager Agent** - Routed customer service requests
4. **Dispatch Agent** - Customer inquiries about shipments
5. **API Call** - Direct support requests via API

## Available Tools

| Tool Name | Purpose | Required Inputs |
|-----------|---------|-----------------|
| `create_support_ticket` | Escalate issues for human follow-up | priority, category, description |
| `get_user_information` | Look up customer by ID or email | user_id or email |
| `update_user_information` | Update customer profile | user_id, fields to update |
| `search_documentation` | Search FAQ and knowledge base | query |
| `sendgrid_basic_send` | Send response emails | to, subject, body |
| `send_verification_code` | Send verification for account changes | email, code |
| `quuote_id_result` | Look up quote details | quote_id |

## Input Schema

```json
{
  "prompt": "I need help tracking my shipment",
  "customer_email": "customer@example.com",
  "customer_id": 12345,
  "user_id": 12345,
  "shipment_id": "SHP-987654",
  "reference": "PO-ABC123",
  "quote_id": "QT-20251221-001",
  "issue_type": "tracking",
  "priority": "medium",
  "conversation_history": []
}
```

### Issue Types

| Type | Description |
|------|-------------|
| `quote` | Questions about quotes or pricing |
| `tracking` | Shipment status inquiries |
| `billing` | Invoice or payment questions |
| `account` | Profile or access issues |
| `complaint` | Service complaints |
| `claim` | Cargo damage or loss claims |
| `general` | General inquiries |

## Output Schema

```json
{
  "response_type": "answer",
  "message": "I'd be happy to help you track your shipment!",
  "customer_summary": {
    "id": 12345,
    "name": "John Smith",
    "email": "customer@example.com",
    "company": "ACME Industries",
    "account_status": "active"
  },
  "actions_taken": [],
  "ticket_created": false,
  "ticket_id": null,
  "follow_up_required": false
}
```

## Support Ticket Categories

| Category | Description |
|----------|-------------|
| billing | Invoices, payments, charges |
| technical | System issues, API problems |
| account | Profile, access, credentials |
| complaint | Service complaints |
| claim | Cargo damage/loss claims |

## Priority Levels

| Priority | Response Time |
|----------|---------------|
| low | 48 hours |
| medium | 24 hours |
| high | 4 hours |
| urgent | 1 hour |

## Escalation Criteria

| Condition | Priority |
|-----------|----------|
| Customer uses profanity | High |
| Requests manager | High |
| Cargo damage claim | Critical |
| Safety concern | Critical |
| Legal threat | Critical |

## File References

- Agent Definition: `agents/customer_service_agent_v2.xs`
- Ticket Tool: `tools/create_support_ticket.xs`
- User Tools: `tools/get_user_information.xs`
