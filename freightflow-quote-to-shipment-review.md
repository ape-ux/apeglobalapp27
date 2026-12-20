# FreightFlow Pro: Quote-to-Shipment Automation Review

## Executive Summary

This document reviews the existing Newton functions, Einstein endpoints, and SendGrid webhooks to provide a comprehensive plan for automating the quote-to-shipment-to-HBL matching workflow.

---

## Current System Architecture

### 1. Newton Functions (Quote Pipeline)

| Function ID | Name | Purpose | Status |
|-------------|------|---------|--------|
| #89 | `newton/parse_email_with_fallback` | AI email parsing with regex fallback | ✅ Working |
| #88 | `newton/geocode_and_validate` | ZIP code validation & geocoding | ✅ Working |
| #86 | `newton/find_nearest_cfs` | Find closest CFS to delivery | ✅ Working |
| #31 | `newton/find_closest_stg` | Distance calculation using geo | ✅ Working |
| #87 | `newton/calculate_door_delivery_quote` | IPI + terminal fee pricing | ✅ Working |
| #90 | `newton/get_tai_trucking_quotes` | TAI LTL rate quotes (excludes ODFL) | ✅ Working |
| #91 | `newton/book_tai_shipment` | TAI booking with v13 API | ✅ Working |
| #92 | `newton/store_quote_record` | Save to `email_quote` table | ✅ Working |
| #93 | `newton/send_quote_email` | SendGrid quote confirmation | ✅ Working |
| #96 | `newton/compare_gateway_rates` | Multi-gateway IPI comparison | ✅ Working |

### 2. SendGrid Webhook Endpoint

**Endpoint**: `POST /sendgrid/inbound` (API ID #986)

**Current Flow**:
```
1. Email arrives → SendGrid webhook
2. Log to inbound_email_log
3. Call Newton AI (apeglobal.io/api:t1nPOzUD/newton_full)
4. Newton processes Steps 1-9:
   - Parse email
   - Geocode destination
   - Find nearest CFS
   - Calculate IPI/terminal fees
   - Get TAI trucking quotes
   - Book with TAI (if criteria met)
   - Store quote record
   - Send confirmation email
5. Update log with results (tai_shipment_id, quote_ref)
```

**Response Fields**:
- `status`: completed/failed
- `log_id`: inbound_email_log.id
- `tai_shipment_id`: TAI booking ID (if booked)
- `quote_ref`: email_id (e.g., "EQ-123-331")
- `quote_sent`: boolean

### 3. Einstein Endpoints (API Group #67)

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/brain` | POST | Claude AI orchestration with STG data |
| `/dashboard` | GET | Facility overview with LFD status |
| `/lfd_alerts` | GET | Actionable alerts with storage costs |
| `/container_detail` | GET | Container timeline and costs |
| `/dispatch_triggers` | GET | Containers needing dispatch (≤2 days to LFD) |
| `/agent_activity` | GET | Activity feed (24hr lookback) |
| `/sync_stg` | POST | Sync containers from STG API |
| `/quote_workflow` | POST | Quote generation MCP trigger |
| `/booking_workflow` | POST | Booking MCP trigger |
| `/container_workflow` | POST | Container monitoring MCP trigger |
| `/customer_service_workflow` | POST | Support MCP trigger |

---

## Data Flow Analysis

### Current Quote-to-Booking Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         EMAIL QUOTE REQUEST                          │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  SendGrid Webhook: POST /sendgrid/inbound                           │
│  - Logs email to inbound_email_log                                  │
│  - Calls Newton AI for processing                                   │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Newton AI Processing Pipeline                                       │
│  1. parse_email_with_fallback → Extract cargo/delivery details      │
│  2. geocode_and_validate → Validate ZIP, get lat/lng                │
│  3. find_nearest_cfs → Find closest STG facility                    │
│  4. calculate_door_delivery_quote → IPI + terminal fees             │
│  5. get_tai_trucking_quotes → LTL carrier rates                     │
│  6. book_tai_shipment → Auto-book if criteria met                   │
│  7. store_quote_record → Save to email_quote table                  │
│  8. send_quote_email → SendGrid confirmation                        │
└──────────────────────────────┬──────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  email_quote Table Record                                           │
│  - email_id: "EQ-{id}-{zip_prefix}"                                │
│  - tai_shipment_id: TAI booking reference                          │
│  - status: pending/booked                                           │
│  - shipment_id: NULL (not yet linked)                              │
│  - hbl_number: NULL (not yet linked)                               │
└─────────────────────────────────────────────────────────────────────┘
```

### Missing Link: Quote → Shipment → HBL

The system currently:
- ✅ Creates quotes in `email_quote` table
- ✅ Books with TAI and gets `tai_shipment_id`
- ❌ Does NOT create `shipment` table records
- ❌ Does NOT link to `house_bill_number` table
- ❌ Does NOT match arriving containers to quotes

---

## Gap Analysis

### Gap 1: Shipment Record Creation

**Problem**: When a quote converts to booking, no `shipment` table record is created.

**Current State**:
- `email_quote.tai_shipment_id` = TAI booking ID
- `email_quote.shipment_id` = 0 (empty)
- `shipment` table has no record

**Required Action**: Create `shipment` record when TAI booking succeeds.

### Gap 2: HBL Matching

**Problem**: Arriving HBLs from STG sync cannot be matched to booked quotes.

**Current State**:
- `house_bill_number` table populated via STG sync (Function #131)
- `house_bill_number.shipment_id` = NULL
- No mechanism to match HBL to `email_quote`

**Matching Criteria Options**:
1. **Customer Reference** - `email_quote.email_from` ↔ `house_bill_number.customer_reference`
2. **Consignee Name** - `email_quote.consignee_name` ↔ HBL consignee
3. **Delivery ZIP** - `email_quote.delivery_zip` ↔ HBL destination
4. **Date Range** - Quote date ± 60 days of HBL vessel ETA
5. **Manual HBL Input** - Customer provides HBL# in original email

### Gap 3: Dispatch Automation

**Problem**: When HBL reaches LFD threshold, no automatic dispatch request is created.

**Current State**:
- `stg_alert` monitors LFD
- `dispatch_triggers` endpoint returns actionable items
- No automatic `shipment` creation for dispatch

---

## Recommended Implementation

### Phase 1: Shipment Record Creation

**New Function: `newton/create_shipment_from_booking`**

```xanoscript
function "newton/create_shipment_from_booking" {
  input {
    int email_quote_id
    json booking_data
    json cfs_data
    json delivery_data
  }

  stack {
    // Get quote record
    db.get email_quote {
      field_name = "id"
      field_value = $input.email_quote_id
    } as $quote

    // Create shipment record
    db.add shipment {
      data = {
        created_at: now
        tai_shipment_id: $input.booking_data.tai_shipment_id
        pro_number: $input.booking_data.pro_number
        carrier_scac: $input.booking_data.carrier_scac
        carrier_name: $input.booking_data.carrier_name
        service_level: $input.booking_data.service_level
        status: "Booked"
        
        // Origin (CFS)
        origin_company: $input.cfs_data.name
        origin_street: $input.cfs_data.address
        origin_city: $input.cfs_data.city
        origin_state: $input.cfs_data.state
        origin_zip: $input.cfs_data.zip_code
        origin_country: "US"
        
        // Destination
        destination_company: $quote.consignee_name
        destination_street: $quote.delivery_address
        destination_city: $quote.delivery_city
        destination_state: $quote.delivery_state
        destination_zip: $quote.delivery_zip
        destination_country: "US"
        
        // Cargo
        total_weight: $quote.weight_lbs
        total_pieces: $quote.quantity
        
        // References
        customer_reference: $quote.email_id
        file_number: $quote.email_id
        
        // Charges
        total_charge: $quote.grand_total
      }
    } as $shipment

    // Update email_quote with shipment_id
    db.edit email_quote {
      field_name = "id"
      field_value = $input.email_quote_id
      data = {
        shipment_id: $shipment.id
        status: "booked"
        booked_at: now
      }
    }
  }

  response = {
    success: true
    shipment_id: $shipment.id
    tai_shipment_id: $input.booking_data.tai_shipment_id
  }
}
```

### Phase 2: HBL Matching Function

**New Function: `newton/match_hbl_to_shipment`**

```xanoscript
function "newton/match_hbl_to_shipment" {
  input {
    int hbl_id
    text hbl_number?
  }

  stack {
    // Get HBL record
    db.get house_bill_number {
      field_name = "id"
      field_value = $input.hbl_id
    } as $hbl

    // Skip if already matched
    precondition ($hbl.shipment_id == null || $hbl.shipment_id == 0) {
      error = "HBL already linked to shipment"
    }

    // Strategy 1: Match by customer reference
    var $matches = []
    
    db.query email_quote {
      where = $db.email_quote.status == "booked"
        && $db.email_quote.delivery_zip == ($hbl.cfs_station|slice:0:5)
      return = {type: "list"}
    } as $potential_matches

    // Strategy 2: Match by consignee name (fuzzy)
    foreach ($potential_matches) {
      each as $quote {
        // Score matching criteria
        var $score = 0
        
        // Check customer reference match
        conditional {
          if ($hbl.customer_reference != null && 
              $quote.email_from includes $hbl.customer_reference) {
            var.update $score { value = $score + 50 }
          }
        }
        
        // Check ZIP match
        conditional {
          if ($quote.delivery_zip == $hbl.cfs_station) {
            var.update $score { value = $score + 30 }
          }
        }
        
        // Check date range (within 60 days)
        // ... date logic
        
        conditional {
          if ($score >= 50) {
            array.push $matches {
              value = {
                email_quote_id: $quote.id
                shipment_id: $quote.shipment_id
                score: $score
              }
            }
          }
        }
      }
    }

    // Link to best match
    var $best_match = $matches|sort:"score":"desc"|first

    conditional {
      if ($best_match != null) {
        db.edit house_bill_number {
          field_name = "id"
          field_value = $input.hbl_id
          data = {
            shipment_id: $best_match.shipment_id
            dispatch_status: "pending"
            updated_at: now
          }
        }
      }
    }
  }

  response = {
    success: $best_match != null
    matched_shipment_id: $best_match.shipment_id
    match_score: $best_match.score
    total_candidates: $matches|count
  }
}
```

### Phase 3: Automated Dispatch Request

**New Function: `newton/create_dispatch_from_hbl`**

```xanoscript
function "newton/create_dispatch_from_hbl" {
  input {
    int hbl_id
    timestamp requested_pickup_date?
  }

  stack {
    // Get HBL with container details
    db.get house_bill_number {
      field_name = "id"
      field_value = $input.hbl_id
    } as $hbl

    // Get container arrival info
    db.get stg_container_arrival {
      field_name = "id"
      field_value = $hbl.stg_container_arrival_id
    } as $container

    // Get CFS info
    db.get stg_location {
      field_name = "code"
      field_value = $hbl.cfs_station
    } as $cfs

    // Check if shipment already exists
    var $shipment_id = $hbl.shipment_id

    conditional {
      if ($shipment_id == null || $shipment_id == 0) {
        // Create new shipment for dispatch
        db.add shipment {
          data = {
            created_at: now
            status: "Ready"
            
            // Origin (CFS)
            origin_company: $cfs.name
            origin_street: $cfs.address
            origin_city: $cfs.city
            origin_state: $cfs.state
            origin_zip: $cfs.zip_code
            
            // Cargo from HBL
            total_weight: $hbl.weight_in_lbs
            total_pieces: $hbl.pieces_manifested
            customer_reference: $hbl.house_bill_number
            
            internal_notes: "Auto-created from HBL dispatch trigger"
          }
        } as $new_shipment
        
        var.update $shipment_id { value = $new_shipment.id }
      }
    }

    // Update HBL with dispatch info
    db.edit house_bill_number {
      field_name = "id"
      field_value = $input.hbl_id
      data = {
        shipment_id: $shipment_id
        dispatch_status: "pending"
        dispatch_date: now
        pickup_appointment: $input.requested_pickup_date
        updated_at: now
      }
    }
  }

  response = {
    success: true
    shipment_id: $shipment_id
    hbl_number: $hbl.house_bill_number
    cfs_location: $cfs.name
    dispatch_status: "pending"
  }
}
```

### Phase 4: Update SendGrid Inbound Webhook

Modify `POST /sendgrid/inbound` to create shipment record:

```xanoscript
// After Newton AI returns successful booking...
conditional {
  if ($newton.response.status == 200 && $shipment_id != null) {
    // Create shipment record
    function.run "newton/create_shipment_from_booking" {
      input = {
        email_quote_id: $quote_id
        booking_data: {
          tai_shipment_id: $shipment_id
          carrier_scac: $res.booking.selected_rate.carrierSCAC
          carrier_name: $res.booking.selected_rate.carrierName
        }
        cfs_data: $res.cfs
        delivery_data: $res.delivery
      }
    } as $shipment_result
  }
}
```

### Phase 5: Scheduled Task - HBL Matching

**New Task: `match_hbls_to_shipments`**

```xanoscript
task "match_hbls_to_shipments" {
  schedule = "0 */4 * * *"  // Every 4 hours
  
  stack {
    // Get unmatched HBLs
    db.query house_bill_number {
      where = ($db.house_bill_number.shipment_id == null 
               || $db.house_bill_number.shipment_id == 0)
        && $db.house_bill_number.dispatch_status != "delivered"
      return = {type: "list"}
    } as $unmatched_hbls

    var $matched_count = 0
    var $errors = []

    foreach ($unmatched_hbls) {
      each as $hbl {
        try_catch {
          try {
            function.run "newton/match_hbl_to_shipment" {
              input = { hbl_id: $hbl.id }
            } as $result
            
            conditional {
              if ($result.success) {
                var.update $matched_count { value = $matched_count + 1 }
              }
            }
          }
          catch {
            array.push $errors { value = $hbl.id }
          }
        }
      }
    }
  }

  response = {
    total_processed: $unmatched_hbls|count
    matched: $matched_count
    errors: $errors
  }
}
```

---

## Updated Data Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                      QUOTE REQUEST (Email)                          │
└──────────────────────────────┬──────────────────────────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────────────┐
│  SendGrid Inbound Webhook                                           │
│  → Newton AI Pipeline → TAI Booking                                 │
│  → create_shipment_from_booking() [NEW]                            │
└──────────────────────────────┬──────────────────────────────────────┘
                               ▼
           ┌───────────────────┴───────────────────┐
           │                                       │
           ▼                                       ▼
┌──────────────────────┐               ┌──────────────────────┐
│    email_quote       │               │      shipment        │
│  ├─ id               │◄──────────────│  ├─ id               │
│  ├─ tai_shipment_id  │               │  ├─ tai_shipment_id  │
│  ├─ shipment_id ─────┼───────────────│  ├─ status: Booked   │
│  └─ status: booked   │               │  └─ origin/dest      │
└──────────────────────┘               └──────────────────────┘
                                                   │
                                                   │ (match_hbl_to_shipment)
                                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    STG Container Sync                               │
│  Function #130: sync_containers (every 12 hours)                    │
│  Function #131: extract_hbls_from_container                         │
└──────────────────────────────┬──────────────────────────────────────┘
                               ▼
           ┌───────────────────┴───────────────────┐
           │                                       │
           ▼                                       ▼
┌──────────────────────┐               ┌──────────────────────┐
│ stg_container_arrival│               │  house_bill_number   │
│  ├─ container_number │               │  ├─ house_bill_number│
│  ├─ alert_status     │               │  ├─ shipment_id ─────┼──► shipment
│  └─ days_until_lfd   │               │  ├─ dispatch_status  │
└──────────────────────┘               │  └─ stg_container_id │
                                       └──────────────────────┘
                                                   │
                                                   │ (LFD triggers)
                                                   ▼
┌─────────────────────────────────────────────────────────────────────┐
│  Dispatch Workflow                                                  │
│  1. LFD WARNING/CRITICAL detected                                   │
│  2. create_dispatch_from_hbl() creates/links shipment              │
│  3. User approves dispatch                                          │
│  4. TAI booking via newton/book_tai_shipment()                     │
│  5. Track to delivery                                               │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Implementation Priority

### Immediate (This Week)

1. **Create `newton/create_shipment_from_booking`** - Link quotes to shipments
2. **Modify SendGrid inbound webhook** - Call shipment creation after booking
3. **Test end-to-end flow** - Email → Quote → Booking → Shipment

### Short Term (Next 2 Weeks)

4. **Create `newton/match_hbl_to_shipment`** - Auto-match HBLs
5. **Create scheduled task** - Run matching every 4 hours
6. **Update STG HBL extraction** - Call matching after HBL creation

### Medium Term (Next Month)

7. **Create `newton/create_dispatch_from_hbl`** - Auto-dispatch
8. **Build dispatch approval UI endpoint** - User confirms dispatch
9. **Add dispatch status tracking** - Update throughout lifecycle

---

## API Endpoints to Create

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/dispatch/request` | Request dispatch for HBL |
| GET | `/dispatch/pending` | List pending dispatches |
| POST | `/dispatch/approve` | Approve and book with TAI |
| PUT | `/dispatch/update` | Update dispatch status |
| GET | `/shipment/{id}/hbls` | Get HBLs linked to shipment |
| POST | `/hbl/{id}/match` | Manually match HBL to shipment |

---

## Questions to Resolve

1. **Auto-booking criteria**: What CBM/weight threshold triggers auto-booking vs quote-only?
2. **HBL matching priority**: When multiple quotes match an HBL, which criteria takes precedence?
3. **Dispatch approval**: Should dispatch be auto-approved for certain customers/CFS?
4. **Multi-HBL dispatch**: Can multiple HBLs from same container be dispatched together?
5. **Customer notification**: Should customers receive automatic LFD warning emails?

---

## Conclusion

The current system successfully:
- Receives quote requests via email
- Parses and validates cargo/delivery data
- Calculates pricing (IPI + terminal + trucking)
- Books with TAI carrier
- Sends quote confirmations

**Key gaps to address**:
1. Create `shipment` records when quotes convert
2. Link arriving HBLs to booked shipments
3. Automate dispatch based on LFD alerts

The recommended implementation creates a complete lifecycle from quote → shipment → HBL → dispatch → delivery.
