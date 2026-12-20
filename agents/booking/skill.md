---
name: booking-agent
description: |
  Booking Agent for FreightFlow Pro. Converts accepted quotes into confirmed shipments.
  Use this agent when: (1) Customer accepts a quote and wants to book, (2) Creating shipment records,
  (3) Generating BOL and shipping documents, (4) Sending booking confirmations to customers,
  (5) Coordinating with carriers for pickup scheduling.
---

# Booking Agent Skill

## Agent Overview

| Property | Value |
|----------|-------|
| Agent ID | 11 |
| Canonical | booking-agent-v1 |
| LLM Provider | Anthropic Claude |
| Model | claude-3-5-haiku-20241022 |
| Max Steps | 10 |
| Temperature | 0.1 |

## Purpose

The Booking Agent handles the quote-to-booking conversion process. When a customer accepts a quote, this agent validates the quote, creates the shipment with the carrier, generates shipping documents, and sends confirmation to all parties.

## Trigger Points

1. **Manager Agent** - Routed when customer accepts a quote
2. **Quote Acceptance API** - Via `/agent_manager/process_request` with `request_type = "booking"`
3. **Customer Portal** - When customer clicks "Accept Quote" button
4. **Email Reply** - When customer replies "Accept" to quote email

## Available Tools

| Tool Name | Purpose | Required Inputs |
|-----------|---------|-----------------|
| `shipment_book` | Book with TAI carrier network | shipment_data |
| `shipment_book_1` | Alternative TAI booking endpoint | shipment_data |
| `xano_book_shipment` | Create internal shipment record | quote_id, customer_id, carrier |
| `quuote_id_result` | Retrieve quote details by ID | quote_id |
| `send_booking_notification` | Send formatted booking confirmation | booking_data, recipient |
| `sendgrid_basic_send` | Send custom emails | to, subject, body |
| `getRateQuote` | Re-validate rates if needed | shipment_details |
| `log_agent` | Log booking activity | action, details |

## Input Schema

```json
{
  "prompt": "Book shipment for accepted quote",
  "quote_id": "QT-20251221-001",
  "selected_rate": {
    "option_id": 2,
    "carrier": "Estes Express",
    "carrier_scac": "EXLA",
    "service": "Economy LTL",
    "transit_days": 7,
    "total": 1028.00
  },
  "shipper": {
    "company": "ACME Industries",
    "contact": "John Smith",
    "address": "123 Warehouse Dr",
    "city": "Los Angeles",
    "state": "CA",
    "zip": "90210",
    "phone": "555-123-4567",
    "email": "john@acme.com"
  },
  "consignee": {
    "company": "XYZ Distribution",
    "contact": "Jane Doe",
    "address": "456 Receiving Blvd",
    "city": "Miami",
    "state": "FL",
    "zip": "33101",
    "phone": "555-987-6543",
    "email": "jane@xyz.com"
  },
  "pickup_date": "2025-12-22",
  "pickup_window": {
    "open": "08:00",
    "close": "17:00"
  },
  "special_instructions": "Call 30 minutes before arrival",
  "accessorials": ["liftgate_pickup", "notify"]
}
```

## Output Schema

```json
{
  "booking_success": true,
  "confirmation_number": "FFP-2025122100123",
  "shipment_id": "SHP-987654",
  "pro_number": "1234567890",
  "carrier": {
    "name": "Estes Express",
    "scac": "EXLA",
    "phone": "800-555-1234",
    "tracking_url": "https://estes.com/track?pro=1234567890"
  },
  "service": "Economy LTL",
  "pickup": {
    "date": "2025-12-22",
    "window": "08:00 - 17:00",
    "location": {
      "company": "ACME Industries",
      "address": "123 Warehouse Dr, Los Angeles, CA 90210"
    },
    "instructions": "Call 30 minutes before arrival"
  },
  "delivery": {
    "estimated_date": "2025-12-29",
    "location": {
      "company": "XYZ Distribution",
      "address": "456 Receiving Blvd, Miami, FL 33101"
    }
  },
  "shipment_details": {
    "pieces": 2,
    "weight_lbs": 1000,
    "freight_class": "70",
    "commodity": "Auto Parts"
  },
  "charges": {
    "freight": 720.00,
    "fuel_surcharge": 108.00,
    "terminal_fees": 75.00,
    "delivery": 125.00,
    "total": 1028.00
  },
  "documents": {
    "bol": {
      "number": "BOL-2025122100123",
      "url": "https://api.freightflow.com/docs/bol/BOL-2025122100123.pdf"
    },
    "shipping_label": {
      "url": "https://api.freightflow.com/docs/labels/LBL-2025122100123.pdf"
    }
  },
  "notifications_sent": [
    { "type": "email", "to": "john@acme.com", "status": "sent" },
    { "type": "email", "to": "jane@xyz.com", "status": "sent" }
  ],
  "next_steps": [
    "Carrier will call 30 minutes before pickup",
    "Have BOL ready for driver signature",
    "Track shipment at the carrier tracking URL"
  ],
  "created_at": "2025-12-21T14:30:00Z"
}
```

## Booking Workflow

### Step 1: Validate Quote

```
1. Retrieve quote using quuote_id_result
2. Check quote status is "pending" or "accepted"
3. Verify quote has not expired
4. Confirm selected rate is still available
5. If expired, optionally re-quote with getRateQuote
```

| Validation | Action if Failed |
|------------|-----------------|
| Quote not found | Return error, request valid quote ID |
| Quote expired | Offer to re-quote with current rates |
| Rate changed | Notify customer of new rate, request approval |
| Already booked | Return existing booking details |

### Step 2: Prepare Booking Data

Required shipper/consignee information:

| Field | Required | Notes |
|-------|----------|-------|
| Company Name | Yes | Business name |
| Contact Name | Yes | Person to contact |
| Street Address | Yes | No PO boxes for pickup |
| City | Yes | Full city name |
| State | Yes | 2-letter code |
| ZIP | Yes | 5 or 9 digit |
| Phone | Yes | With area code |
| Email | Recommended | For notifications |

### Step 3: Create Carrier Booking

#### TAI Network (shipment_book)

```json
{
  "origin": {
    "company": "ACME Industries",
    "address": "123 Warehouse Dr",
    "city": "Los Angeles",
    "state": "CA",
    "zip": "90210",
    "contact": "John Smith",
    "phone": "5551234567"
  },
  "destination": {
    "company": "XYZ Distribution",
    "address": "456 Receiving Blvd",
    "city": "Miami",
    "state": "FL",
    "zip": "33101",
    "contact": "Jane Doe",
    "phone": "5559876543"
  },
  "shipment": {
    "weight": 1000,
    "pieces": 2,
    "class": "70",
    "commodity": "Auto Parts"
  },
  "carrier_scac": "EXLA",
  "pickup_date": "2025-12-22",
  "accessorials": ["LFTP", "NTFY"]
}
```

### Step 4: Generate Documents

#### Bill of Lading (BOL)

Contains:
- Shipper and consignee information
- Carrier name and PRO number
- Shipment description (pieces, weight, class, commodity)
- Special instructions
- Signature lines

#### Shipping Labels

Contains:
- FROM and TO addresses
- PRO number barcode
- Piece count (e.g., "1 of 2")
- Handling instructions

### Step 5: Create Internal Record

Store booking in Xano database:

```json
{
  "quote_id": "QT-20251221-001",
  "customer_id": 12345,
  "shipment_id": "SHP-987654",
  "carrier_scac": "EXLA",
  "pro_number": "1234567890",
  "status": "booked",
  "booked_at": "2025-12-21T14:30:00Z",
  "pickup_date": "2025-12-22",
  "estimated_delivery": "2025-12-29",
  "total_charges": 1028.00
}
```

### Step 6: Send Notifications

#### Shipper Confirmation

```
Subject: Booking Confirmed - FFP-2025122100123

Your shipment has been booked!

Confirmation #: FFP-2025122100123
PRO #: 1234567890
Carrier: Estes Express
Pickup Date: December 22, 2025

[View BOL] [Track Shipment]
```

#### Consignee Notification

```
Subject: Shipment Incoming - ETA December 29

A shipment is on its way to you.

From: ACME Industries, Los Angeles, CA
ETA: December 29, 2025
PRO #: 1234567890

[Track Shipment]
```

## Error Handling

### Carrier Booking Failed

```json
{
  "booking_success": false,
  "error_code": "CARRIER_BOOKING_FAILED",
  "error_message": "Unable to book with primary carrier",
  "carrier_response": "Service temporarily unavailable",
  "actions_taken": [
    "Attempted alternate endpoint shipment_book_1",
    "Will retry in 15 minutes"
  ],
  "recommendations": [
    "Try alternate carrier from quote options",
    "Contact operations for manual booking"
  ]
}
```

### Quote Expired

```json
{
  "booking_success": false,
  "error_code": "QUOTE_EXPIRED",
  "quote_expired_at": "2025-12-20T23:59:59Z",
  "actions_taken": [
    "Retrieved new rates for same lane"
  ],
  "new_quote": {
    "quote_id": "QT-20251221-002",
    "total": 1045.00,
    "valid_until": "2025-12-28T23:59:59Z"
  },
  "message": "Quote has expired. New quote generated with updated rates."
}
```

### Missing Required Data

```json
{
  "booking_success": false,
  "error_code": "MISSING_DATA",
  "missing_fields": [
    { "entity": "shipper", "field": "phone", "message": "Shipper phone required for pickup coordination" },
    { "entity": "consignee", "field": "email", "message": "Consignee email recommended for delivery notification" }
  ]
}
```

## Accessorial Codes

| Code | Description | When Required |
|------|-------------|---------------|
| LFTP | Liftgate Pickup | No dock at shipper |
| LFTD | Liftgate Delivery | No dock at consignee |
| INSD | Inside Delivery | Beyond threshold |
| RESD | Residential Delivery | Home address |
| APPT | Appointment Required | Scheduled delivery |
| NTFY | Notify Before Delivery | Requires call-ahead |
| HAZM | Hazmat | Dangerous goods |
| PROT | Protect From Freeze | Temperature sensitive |

## Test Scenarios

### Test 1: Standard LTL Booking

**Input:**
```json
{
  "quote_id": "QT-20251221-001",
  "selected_rate": { "carrier": "Estes", "total": 1028.00 },
  "pickup_date": "2025-12-22"
}
```

**Expected:** Confirmation number, PRO, BOL generated, emails sent

### Test 2: Expired Quote Handling

**Input:**
```json
{
  "quote_id": "QT-20251214-001",
  "selected_rate": { "carrier": "XPO", "total": 1200.00 }
}
```

**Expected:** Quote expired error with new quote offer

### Test 3: Carrier Failover

**Input:**
Primary carrier API down, backup carrier available

**Expected:** Book with alternate carrier, notify customer of carrier change

## Integration with Workflow

```
┌─────────────────┐
│ Customer        │
│ (accepts quote) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Manager Agent   │
│ (route to       │
│  booking)       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐     ┌─────────────────┐
│ BOOKING AGENT   │────▶│ Dispatch Agent  │
│ (this agent)    │     │ (schedule       │
└─────────────────┘     │  pickup)        │
         │              └─────────────────┘
         ▼
┌─────────────────┐
│ Customer        │
│ (confirmation)  │
└─────────────────┘
```

## Handoff to Dispatch Agent

After successful booking:

```javascript
// Manager Agent handoff
invoke_agent({
  agent_name: "Dispatch Agent",
  prompt: "Schedule pickup for new booking",
  context: {
    shipment_id: "SHP-987654",
    pro_number: "1234567890",
    pickup_date: "2025-12-22",
    pickup_window: { "open": "08:00", "close": "17:00" }
  }
});
```

## File References

- Agent Definition: `agents/booking_agent.xs`
- Booking Tools: `tools/shipment_book.xs`, `tools/xano_book_shipment.xs`
- Quote Lookup: `tools/quuote_id_result.xs`
- Notifications: `tools/send_booking_notification.xs`
