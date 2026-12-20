# FreightFlow Pro - Complete Workflow

## ✅ Newton Full Workflow (v18) - Updated 2026-01-09

### Endpoint
`POST https://app.apeglobal.io/api:t1nPOzUD/newton_full`

### Workflow Steps

```
1. Email arrives at SendGrid → equotes@amass-amb.com
   └─ SendGrid webhook calls newton_full
   ↓
2. newton/parse_email_with_fallback
   └─ Extracts: commodity, weight, dimensions, delivery ZIP
   ↓
3. newton/geocode_and_validate
   └─ Validates ZIP, gets lat/lng coordinates
   ↓
4. newton/compare_gateway_rates
   └─ Multi-gateway IPI cost comparison
   ↓
5. newton/find_nearest_cfs
   └─ Finds closest STG CFS facility
   ↓
6. newton/calculate_door_delivery_quote
   └─ Calculates IPI rates + terminal fees
   ↓
7. newton/get_tai_trucking_quotes
   └─ Gets LTL carrier rates from TAI Cloud
   ↓
8. newton/book_tai_shipment
   └─ Books carrier → Returns TAI shipment ID
   ↓
9. newton/store_quote_record
   └─ Saves to email_quote table
   ↓
10. newton/create_shipment_from_booking (NEW in v18)
    └─ Creates record in shipment table
    └─ Links email_quote.shipment_id
    └─ Creates shipment_event audit trail
   ↓
11. newton/send_quote_email
    └─ Sends HTML to equotes@amass-amb.com
    └─ Includes: Quote details + TAI shipment ID + Shipment ID
```

### Response Structure
```json
{
  "success": true,
  "workflow_status": "completed",
  "email_id": "AMASS-20260109-001",
  "quote_id": 123,
  "shipment_id": 456,         // NEW in v18
  "quote_sent": true,
  "booking": {
    "tai_shipment_id": "TAI-12345",
    "bol_url": "https://...",
    "carrier": "RLCA"
  },
  "routing": {
    "origin": "Carson, CA",
    "destination": "Miami, FL"
  },
  "cargo": {
    "description": "General Cargo",
    "quantity": 1,
    "cbm": 2.5,
    "weight_kg": 500
  },
  "pricing": {
    "ocean_freight": 0,
    "ipi": 150.00,
    "terminal": 85.00,
    "trucking": 450.00,
    "grand_total": 685.00
  }
}
```

---

## ✅ STG Container Tracking Workflow

```
11. stg/sync_containers (runs every 12 hours)
    └─ Syncs containers from STG API
    └─ Updates stg_container_arrival table
   ↓
12. stg/extract_hbls_from_container
    └─ Populates house_bill_number table
   ↓
13. stg/match_hbl_to_shipment
    └─ Links HBL to shipment by customer_reference
    └─ Updates shipment_id on house_bill_number
   ↓
14. stg/monitor_lfd_and_create_alerts (runs every 4 hours)
    └─ Creates alerts for approaching LFD
   ↓
15. stg/auto_dispatch_ready_containers (runs every 4 hours)
    └─ Finds containers at CFS with LFD ≤ 2 days
    └─ Has HBLs with consignee destination
   ↓
16. stg/create_dispatch_from_container
    └─ Creates dispatch shipment in shipment table
    └─ Updates container lifecycle_stage = "DISPATCHED"
    └─ Links all HBLs to new shipment
```

---

## Database Flow

### Quote → Shipment
```
email_quote                shipment
┌─────────────┐           ┌─────────────────┐
│ id          │──────────▶│ id              │
│ shipment_id │           │ tai_shipment_id │
│ status      │           │ customer_reference │
│ booking     │           │ (= HBL number)  │
└─────────────┘           └─────────────────┘
```

### Container → HBL → Shipment
```
stg_container_arrival     house_bill_number        shipment
┌──────────────────┐     ┌──────────────────┐    ┌─────────────┐
│ id               │◀────│stg_container_    │    │ id          │
│ container_number │     │  arrival_id      │    │ customer_   │
│ shipment_id      │────▶│ shipment_id      │───▶│  reference  │
│ lifecycle_stage  │     │ house_bill_number│    │ (= HBL)     │
└──────────────────┘     └──────────────────┘    └─────────────┘
```

---

## Key Changes Made Today

1. **`newton_full` v17 → v18**
   - Added Step 10: `newton/create_shipment_from_booking`
   - Now creates shipment record after successful TAI booking
   - Response includes `shipment_id`

2. **Fixed Table References**
   - `stg/match_hbl_to_shipment` - Uses `house_bill_number` (not `stg_hbl`)
   - `stg/create_dispatch_from_container` - Uses `house_bill_number`
   - `stg/auto_dispatch_ready_containers` - Uses `house_bill_number`

3. **Complete End-to-End Flow**
   - Email → Quote → Booking → Shipment → Container Tracking → Dispatch
   - All linked by `shipment_id` and `customer_reference` (HBL number)

---

*Updated: 2026-01-09 22:14 UTC*
