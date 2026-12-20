---
name: dispatch-agent
description: |
  Dispatch Agent for FreightFlow Pro. Manages shipment tracking, status updates, and exception handling.
  Use this agent when: (1) Tracking shipment status, (2) Scheduling pickups and deliveries,
  (3) Handling shipping exceptions and delays, (4) Sending status notifications to customers,
  (5) Managing POD (Proof of Delivery) documentation.
---

# Dispatch Agent Skill

## Agent Overview

| Property | Value |
|----------|-------|
| Agent ID | 12 |
| Canonical | dispatch-agent-v1 |
| LLM Provider | Google Gemini |
| Model | gemini-2.5-flash |
| Max Steps | 8 |
| Temperature | 0.1 |

## Purpose

The Dispatch Agent manages the operational lifecycle of shipments from booking to delivery. It monitors tracking updates, handles exceptions proactively, coordinates with carriers, and keeps all stakeholders informed of shipment status.

## Trigger Points

1. **Booking Agent Handoff** - After successful booking
2. **Carrier Webhook** - Tracking updates from carrier APIs
3. **Scheduled Task** - Periodic status checks
4. **Customer Inquiry** - "Where is my shipment?" requests
5. **Exception Alert** - Delay or issue notifications

## Available Tools

| Tool Name | Purpose | Required Inputs |
|-----------|---------|-----------------|
| `shipping_getRateQuotes` | Track shipment status | pro_number, carrier_scac |
| `options_accessorials` | Manage accessorial services | shipment_id, accessorial_code |
| `get_reference_options` | Lookup by reference number | reference |
| `log_agent` | Log dispatch activity | action, shipment_id, details |
| `sendgrid_basic_send` | Send status notifications | to, subject, body |
| `geocode_zipcode` | Get location coordinates | zipCode |
| `create_support_ticket` | Escalate issues | priority, description, shipment_id |

## Status Code Reference

| Code | Description | Customer Visible |
|------|-------------|------------------|
| QUOTED | Quote generated | No |
| BOOKED | Booking confirmed | Yes |
| PICKUP_SCHEDULED | Pickup arranged with carrier | Yes |
| PICKED_UP | Cargo collected from shipper | Yes |
| IN_TRANSIT | En route to destination | Yes |
| AT_TERMINAL | At intermediate terminal | Yes |
| OUT_FOR_DELIVERY | On truck for final delivery | Yes |
| DELIVERED | Successfully delivered | Yes |
| POD_RECEIVED | Proof of delivery received | Yes |
| EXCEPTION | Issue requiring attention | Yes |
| CANCELLED | Shipment cancelled | Yes |

## Input Schema

```json
{
  "prompt": "Check shipment status",
  "shipment_id": "SHP-987654",
  "pro_number": "1234567890",
  "reference": "PO-ABC123",
  "tracking_number": "1234567890",
  "action": "status_check",
  "exception_type": null,
  "reschedule_date": null
}
```

### Action Types

| Action | Description |
|--------|-------------|
| `status_check` | Get current shipment status |
| `schedule_pickup` | Arrange carrier pickup |
| `reschedule_delivery` | Change delivery date |
| `add_accessorial` | Add service to shipment |
| `report_exception` | Log an exception |
| `request_pod` | Request proof of delivery |
| `escalate` | Escalate to Manager |

## Output Schema

```json
{
  "dispatch_success": true,
  "shipment": {
    "shipment_id": "SHP-987654",
    "pro_number": "1234567890",
    "reference": "PO-ABC123",
    "carrier": "Estes Express",
    "carrier_scac": "EXLA",
    "service": "Economy LTL"
  },
  "status": {
    "current": "IN_TRANSIT",
    "timestamp": "2025-12-23T14:30:00Z",
    "location": "Dallas, TX",
    "description": "Departed Dallas terminal"
  },
  "origin": {
    "company": "ACME Industries",
    "city": "Los Angeles",
    "state": "CA",
    "pickup_date": "2025-12-22",
    "actual_pickup": "2025-12-22T10:45:00Z"
  },
  "destination": {
    "company": "XYZ Distribution",
    "city": "Miami",
    "state": "FL",
    "original_eta": "2025-12-29",
    "current_eta": "2025-12-29"
  },
  "timeline": [
    {
      "status": "BOOKED",
      "timestamp": "2025-12-21T14:30:00Z",
      "location": null,
      "description": "Booking confirmed"
    },
    {
      "status": "PICKUP_SCHEDULED",
      "timestamp": "2025-12-21T15:00:00Z",
      "location": "Los Angeles, CA",
      "description": "Pickup scheduled for Dec 22"
    },
    {
      "status": "PICKED_UP",
      "timestamp": "2025-12-22T10:45:00Z",
      "location": "Los Angeles, CA",
      "description": "Picked up from shipper"
    },
    {
      "status": "IN_TRANSIT",
      "timestamp": "2025-12-23T14:30:00Z",
      "location": "Dallas, TX",
      "description": "Departed Dallas terminal"
    }
  ],
  "transit_progress": {
    "days_in_transit": 2,
    "days_remaining": 5,
    "percent_complete": 40
  },
  "exceptions": [],
  "pod": {
    "available": false,
    "url": null,
    "signed_by": null,
    "timestamp": null
  },
  "next_action": "Monitor for arrival at destination terminal",
  "notifications_sent": []
}
```

## Exception Handling

### Exception Types

| Type | Description | Auto-Escalate |
|------|-------------|---------------|
| DELAY | Transit delay | If > 24 hours |
| DAMAGE | Cargo damage reported | Yes |
| REFUSED | Delivery refused | Yes |
| MISSING | Missing/short shipment | Yes |
| WEATHER | Weather delay | No |
| MECHANICAL | Carrier mechanical issue | No |
| ADDRESS | Address issue | No |
| CLOSED | Consignee closed | No |

### Exception Response Schema

```json
{
  "dispatch_success": true,
  "exception_logged": true,
  "exception": {
    "type": "DELAY",
    "severity": "medium",
    "reported_at": "2025-12-24T08:00:00Z",
    "description": "Weather delay due to winter storm",
    "impact": {
      "original_eta": "2025-12-29",
      "revised_eta": "2025-12-31",
      "delay_hours": 48
    },
    "resolution": {
      "status": "monitoring",
      "actions_taken": [
        "Updated ETA in system",
        "Notified customer via email",
        "Logged delay reason"
      ],
      "next_steps": [
        "Monitor weather conditions",
        "Update customer when shipment resumes"
      ]
    }
  },
  "escalated": false,
  "escalation_reason": null
}
```

### Escalation Criteria

| Condition | Priority | Auto-Escalate |
|-----------|----------|---------------|
| Delivery delayed > 24 hours | High | Yes |
| Cargo damage reported | Critical | Yes |
| Customer complaint received | High | Yes |
| Carrier unresponsive | High | Yes |
| High-value shipment ($50K+) issue | Critical | Yes |
| Hazmat incident | Critical | Yes |

## Notification Triggers

| Event | Notify Shipper | Notify Consignee |
|-------|----------------|------------------|
| Pickup completed | Yes | Yes |
| Arrival at terminal | No | No |
| Out for delivery | No | Yes |
| Delivery completed | Yes | Yes |
| Any exception | Yes | Yes |
| ETA change > 4 hours | Yes | Yes |
| POD available | Yes | No |

### Notification Templates

#### Pickup Completed

```
Subject: Shipment Picked Up - PRO 1234567890

Your shipment has been picked up!

PRO #: 1234567890
Carrier: Estes Express
Pickup: December 22, 2025 at 10:45 AM
ETA: December 29, 2025

[Track Shipment]
```

#### Delivery Completed

```
Subject: Shipment Delivered - PRO 1234567890

Your shipment has been delivered!

PRO #: 1234567890
Delivered: December 29, 2025 at 2:30 PM
Signed By: J. Smith

[View POD]
```

#### Exception Alert

```
Subject: Shipment Update Required - PRO 1234567890

There is an update regarding your shipment.

PRO #: 1234567890
Status: Weather Delay
Original ETA: December 29, 2025
New ETA: December 31, 2025

We apologize for any inconvenience. Track your shipment for the latest updates.

[Track Shipment] [Contact Support]
```

## Proof of Delivery (POD)

### POD Response Schema

```json
{
  "pod": {
    "available": true,
    "document_id": "POD-2025122900123",
    "url": "https://api.freightflow.com/docs/pod/POD-2025122900123.pdf",
    "delivery_timestamp": "2025-12-29T14:30:00Z",
    "signed_by": "J. Smith",
    "signature_image_url": "https://api.freightflow.com/docs/sig/SIG-2025122900123.png",
    "delivery_location": {
      "address": "456 Receiving Blvd",
      "city": "Miami",
      "state": "FL",
      "coordinates": { "lat": 25.7617, "lng": -80.1918 }
    },
    "notes": "Delivered to receiving dock B",
    "pieces_received": 2,
    "condition": "Good"
  }
}
```

## Dispatch Workflows

### Pickup Scheduling

```
1. Receive booking confirmation from Booking Agent
2. Extract pickup date and window
3. Verify carrier has pickup request
4. Confirm pickup appointment
5. Update shipment status to PICKUP_SCHEDULED
6. Send notification to shipper
7. Monitor for pickup completion
```

### Status Monitoring

```
1. Query carrier tracking API (shipping_getRateQuotes)
2. Compare current status with last known status
3. If changed:
   - Update shipment record
   - Log status change
   - Determine if notification required
   - Send notifications if triggered
4. Check for potential delays
5. Escalate if criteria met
```

### Exception Handling

```
1. Receive exception notification
2. Classify exception type and severity
3. Log exception details
4. Determine impact on ETA
5. Check escalation criteria
6. If escalate:
   - Create support ticket
   - Notify Manager Agent
7. Send customer notification
8. Monitor for resolution
```

## Test Scenarios

### Test 1: Status Check

**Input:**
```json
{
  "action": "status_check",
  "pro_number": "1234567890"
}
```

**Expected:** Current status, timeline, ETA

### Test 2: Exception Handling

**Input:**
```json
{
  "action": "report_exception",
  "pro_number": "1234567890",
  "exception_type": "DELAY",
  "details": "Weather delay - winter storm"
}
```

**Expected:** Exception logged, notifications sent, escalation if > 24 hours

### Test 3: POD Request

**Input:**
```json
{
  "action": "request_pod",
  "shipment_id": "SHP-987654"
}
```

**Expected:** POD document URL if delivered, or status update

## Integration with Workflow

```
┌─────────────────┐
│ Booking Agent   │
│ (new booking)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐     ┌─────────────────┐
│ DISPATCH AGENT  │────▶│ Customer Service│
│ (this agent)    │     │ (inquiries)     │
└────────┬────────┘     └─────────────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌───────┐ ┌───────────┐
│Carrier│ │ Manager   │
│ APIs  │ │ (escalate)│
└───────┘ └───────────┘
```

## Handoff Scenarios

### To Customer Service Agent

When customer has questions:

```javascript
invoke_agent({
  agent_name: "Customer Service Agent",
  prompt: "Customer asking about shipment status",
  context: {
    shipment_id: "SHP-987654",
    customer_email: "customer@example.com",
    question: "When will my shipment arrive?"
  }
});
```

### To Manager Agent (Escalation)

When escalation criteria met:

```javascript
invoke_agent({
  agent_name: "Manager Agent",
  prompt: "Escalation: Shipment delay exceeds 24 hours",
  context: {
    shipment_id: "SHP-987654",
    exception_type: "DELAY",
    delay_hours: 36,
    customer_email: "customer@example.com",
    priority: "high"
  }
});
```

## File References

- Agent Definition: `agents/dispatch_agent.xs`
- Tracking Tools: `tools/shipping_getRateQuotes.xs`
- Support Ticket: `tools/create_support_ticket.xs`
- Notifications: `tools/sendgrid_basic_send.xs`
