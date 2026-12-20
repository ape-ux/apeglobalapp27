# FreightFlow Pro - STG Network Infrastructure Catalog
**Date:** January 17, 2026  
**Workspace:** Xano Workspace ID 1  
**Scope:** STG, EINSTEIN, NEWTON, ALERTS systems

---

## Executive Summary

This catalog documents the complete backend infrastructure for FreightFlow Pro's STG (Storage) container tracking and automation system. The system monitors Last Free Day (LFD) deadlines across all USA Container Freight Stations (CFS), automates quote generation through Newton AI, tracks containers via Einstein orchestration, and sends proactive alerts to prevent demurrage charges.

**System Architecture:**
- **EINSTEIN**: AI-powered orchestration brain (Claude) - monitors, analyzes, dispatches
- **NEWTON**: Quote automation agent - email parsing, CFS routing, TAI booking
- **STG Network**: Real-time container tracking across all USA CFS facilities
- **ALERTS**: Proactive LFD monitoring with email notifications

---

## 1. DATABASE TABLES

### 1.1 STG Container & Tracking Tables

| Table ID | Table Name | Description | Key Fields |
|----------|------------|-------------|------------|
| 134 | `cfs_location` | CFS/logistics facilities database | code, name, city, state, zip, lat, lng, free_days |
| 24 | `container_track` | Container status and location tracking | container_number, status, location, lfd_pier, lfd_cfs |
| 25 | `lfd_alert` | LFD alerts for containers | container_id, alert_status, severity, days_until_lfd |
| 20 | `notification` | System notifications and alerts | type, recipient, message, sent_at |
| 169 | `locations_master` | Master location reference (UN/LOCODEs) | locode, city, country, lat, lng |

**Key Missing Tables:**
- ✗ `stg_container_arrival` - Need to track container arrivals at CFS
- ✗ `stg_milestone_event` - Need to track milestone events (discharge, available, stripped)
- ✗ `stg_location` - Need STG-specific location data beyond cfs_location
- ✗ `house_bill_number` (or `stg_hbl`) - Need HBL tracking table

### 1.2 Shipment & Quote Tables

| Table ID | Table Name | Description |
|----------|------------|-------------|
| 100 | `email_quote` | Email-parsed quotes from Newton | 
| 139 | `lcl_booking` | LCL booking management |
| 140 | `lcl_pickup_quote` | LCL pickup quotes to CFS |

### 1.3 Freight Operations Tables

| Table ID | Table Name | Description |
|----------|------------|-------------|
| 170 | `amass_sailing_schedules` | Sailing schedules and routes |
| 178 | `booking_payments` | Stripe payment tracking |
| 165 | `chr_quote` | C.H. Robinson quotes |

---

## 2. FUNCTIONS (35 Total)

### 2.1 STG Container Sync Functions (13)

| Function ID | Name | Description | Status |
|-------------|------|-------------|--------|
| 171 | `stg/list_containers_from_stg` | Fetch container list from STG API | ✅ Active |
| 170 | `stg/get_container_detail` | Get detailed container info from STG | ✅ Active |
| 172 | `stg/upsert_task_from_container` | Auto-create tasks from container status | ✅ Active |
| 130 | `stg/sync_containers` | Sync containers with HBL extraction (60-day) | ✅ Active |
| 134 | `stg/sync_all` | Master orchestrator for all STG syncs | ✅ Active |
| 131 | `stg/extract_hbls_from_container` | Extract HBLs from cfsLotDetails | ✅ Active |
| 137 | `stg/match_hbl_to_shipment` | Link HBLs to existing shipments | ✅ Active |
| 138 | `stg/create_dispatch_from_container` | Create dispatch from ready containers | ✅ Active |
| 135 | `stg/monitor_hbl_lfd` | Monitor HBL LFDs and link to shipments | ✅ Active |
| 103 | `track_single_container` | Track single container with caching | ✅ Active |
| 129 | `stg/import_last60_allcontainers` | Import last 60 days of containers | ✅ Active |
| 105 | `stg/calculate_lfd_status` | Calculate LFD status from date | ✅ Active |
| 13 | `container_track/calculate_lfd` | Calculate and update LFD for HBL/Lot | ✅ Active |

### 2.2 STG Alert Functions (7)

| Function ID | Name | Description | Status |
|-------------|------|-------------|--------|
| 132 | `stg/monitor_lfd_and_create_alerts` | Monitor LFD and create alerts | ✅ Active |
| 133 | `tasks/resolve_closed_container_alerts` | Resolve alerts for closed containers | ✅ Active |
| 117 | `alerts/send_lfd_alert_email` | Send LFD alert via SendGrid | ✅ Active |
| 107 | `alerts/manage_alert_action` | Acknowledge/resolve alerts | ✅ Active |
| 106 | `alerts/get_dashboard_alerts` | Get filtered/sorted alerts | ✅ Active |
| 102 | `alerts/process_lfd_alert` | Generate LFD alerts by container status | ✅ Active |
| 101 | `alerts/manage_lfd_alert` | Create/update LFD alert records | ✅ Active |

### 2.3 STG Location & Geocoding Functions (8)

| Function ID | Name | Description | Status |
|-------------|------|-------------|--------|
| 149 | `locations/sync_stg_facilities` | Link STG CFS facilities with matching | ✅ Active |
| 51 | `stg/geocode_stg_table` | Geocode specific STG table | ✅ Active |
| 48 | `stg/geocode_all_stg_tables` | Geocode all STG tables | ✅ Active |
| 47 | `stg/process_geocoding_batch` | Batch geocoding processor | ✅ Active |
| 46 | `stg/geocode_all_stg_locations` | Geocode stg_location records | ✅ Active |
| 85 | `stg/lookup_location_by_zip` | Lookup STG location by ZIP | ✅ Active |
| 52 | `tasks/update_stg_coordinates` | Update geo coordinates for STG | ✅ Active |
| 14 | `update_stg_location_latlng` | Update lat/lng for locations | ✅ Active |

### 2.4 STG Cost Calculation Functions (4)

| Function ID | Name | Description | Status |
|-------------|------|-------------|--------|
| 34 | `door_delivery/calculate_stg_terminal_fees` | Calculate STG terminal fees (W/M) | ✅ Active |
| 33 | `door_delivery/calculate_ipi_costs` | Calculate IPI costs with STG fees | ✅ Active |
| 32 | `door_delivery/calculate_total_costs` | Total door delivery cost calculator | ✅ Active |
| 83 | `admin/import_stg_facilities_from_excel` | Import STG facility fee data | ✅ Active |

### 2.5 STG Nearest CFS Functions (3)

| Function ID | Name | Description | Status |
|-------------|------|-------------|--------|
| 31 | `newton/find_closest_stg` | Find closest STG by lat/lng | ✅ Active |
| 86 | `newton/find_nearest_cfs` | Find nearest CFS facility | ✅ Active |
| 95 | `door_delivery/find_closest_stg` | Find closest STG (duplicate?) | ✅ Active |

### 2.6 NEWTON Quote & Booking Functions (10)

| Function ID | Name | Description | Status |
|-------------|------|-------------|--------|
| 139 | `newton/store_quote_record` | Store email quote to database | ✅ Active |
| 136 | `newton/create_shipment_from_booking` | Create shipment from TAI booking | ✅ Active |
| 96 | `newton/compare_gateway_rates` | Multi-gateway IPI rate comparison | ✅ Active |
| 93 | `newton/send_quote_email` | Send quote via SendGrid | ✅ Active |
| 91 | `newton/book_tai_shipment` | Book with TAI Cloud Broker API | ✅ Active |
| 90 | `newton/get_tai_trucking_quotes` | Get LTL quotes from TAI | ✅ Active |
| 89 | `newton/parse_email_with_fallback` | Parse email with AI + regex | ✅ Active |
| 88 | `newton/geocode_and_validate` | Geocode delivery ZIP | ✅ Active |
| 87 | `newton/calculate_door_delivery_quote` | Calculate door delivery quote | ✅ Active |

---

## 3. API GROUPS (5 Relevant)

### 3.1 STG Financials & Tracking (API Group 71)

**Name:** `STG Financials & Tracking`  
**Description:** STG Financials & Tracking - Guarantee charges, arrival tracking, LFD monitoring, and financial operations  
**Canonical:** MDtcogTI  
**Endpoints:** 9

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/guarantee/add` | POST | Add guarantee charges for ocean import |
| `/pallet/calculate` | POST | Calculate pallet charges for job lot |
| `/lfd/monitor` | POST | Run LFD monitoring process |
| `/containers/sync` | GET | Sync all containers from STG API |
| `/dashboard/containers` | GET | Container dashboard with LFD metrics |
| `/door-delivery/inquiry` | POST | Door delivery webhook processor |
| `/arrival/tracking` | GET | Container arrival tracking interface |
| `/track/single` | POST | Single container tracking |

### 3.2 Einstein Brain (API Group 67)

**Name:** `Einstein`  
**Description:** Einstein - The Brain. AI-powered orchestration using Claude. Monitors LFD, STG, TAI shipments across all USA CFS  
**Canonical:** iWccaU-3  
**Endpoints:** 14

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/brain` | POST | Claude AI powered orchestration |
| `/init_tables` | POST | Schema definition for tracking tables |
| `/sync_stg` | POST | Sync STG containers (60-day lookback) |
| `/lfd_alerts` | GET | Get actionable LFD alerts |
| `/dashboard` | GET | Facility dashboard with LFD tracking |
| `/container_detail` | GET | Detailed container info with timeline |
| `/dispatch_triggers` | GET | Containers requiring dispatch action |
| `/agent_activity` | GET | Agent activity feed |
| `/quote_workflow` | POST | Quote workflow orchestration |
| `/booking_workflow` | POST | Booking workflow orchestration |
| `/container_workflow` | POST | Container workflow orchestration |
| `/customer_service_workflow` | POST | Customer service workflow |
| `/shipment_timeline` | GET | Complete shipment lifecycle |
| `/pending_dispatches` | GET | Containers ready for dispatch |

### 3.3 STG Operations (API Group 23)

**Name:** `STG Operations`  
**Description:** STG Operations - Container tracking, availability checks, warehouse management, and shipment status  
**Canonical:** M6Xz5_I1

### 3.4 STG Arrival Tracking (API Group 93)

**Name:** `STG Arrival Tracking API Group`  
**Description:** Interfaces with STG Validation API for container and CFS tracking  
**Tags:** cfs, lfd, stg, hbl, container, door delivery  
**Canonical:** lt8FkLwE

### 3.5 SendGrid API (API Group 30)

**Name:** `SendGrid API`  
**Description:** SendGrid API - Email processing and webhooks  
**Canonical:** 5e9BgwVw  
**Purpose:** Email validation, Newton AI email parsing for quotes

---

## 4. SCHEDULED TASKS (4)

| Task ID | Name | Schedule | Description | Status |
|---------|------|----------|-------------|--------|
| 2 | `stg_lfd_monitor_einstein` | Every 4 hours | Einstein STG LFD Monitor | ✅ Active |
| 3 | `sync_stg_containers_12hr` | Every 12 hours (0 */12 * * *) | Sync STG containers | ✅ Active |
| 4 | `get_stg_containers` | Manual/scheduled | Retrieve and log container data | ✅ Active |
| 1 | `lfd_monitor` | Weekly (Mon 2AM UTC) | Weekly STG container sync | ✅ Active |

---

## 5. AI AGENTS (7)

| Agent ID | Name | LLM | Purpose | Tags |
|----------|------|-----|---------|------|
| 17 | Backend Management Agent | Google Gemini | Xano backend operations, DB management | - |
| 8 | Email Parser Agent | Claude Sonnet 4 | Extract shipment data from emails | email, parsing, quote-request |
| 9 | Pricing Agent v2 | Google Gemini | Multi-carrier rate calculations | pricing, rates, quotes |
| 15 | Booking Agent | Claude 3.5 Haiku | Book shipments with carriers | booking, shipment, bol |
| 16 | Dispatch Agent | Google Gemini Flash | Track shipments, manage pickups | dispatch, tracking, operations |
| 13 | Customer Service Agent v2 | Claude 3.5 Sonnet | Handle inquiries, provide updates | support, customer, service |
| 14 | Manager Agent | Claude (Anthropic) | Central orchestrator for workflows | manager, orchestrator, routing |

---

## 6. SYSTEM GAPS & REQUIREMENTS

### 6.1 Missing Core Tables

**CRITICAL - Need to Create:**

1. **`stg_container_arrival`** - Track container arrivals at CFS
   - Fields: container_number, mbl_number, vessel_name, vessel_eta, discharge_date, available_at_cfs, strip_date, go_date, lcl_free_time_expires, cfs_code, cfs_location_id, customer_reference, lifecycle_stage, alert_status, days_until_lfd

2. **`stg_milestone_event`** - Track milestone events
   - Fields: container_arrival_id, event_type, event_date, event_location, event_description, source_system

3. **`house_bill_number`** (or `stg_hbl`) - Track HBLs within containers
   - Fields: hbl_number, container_arrival_id, consignee_name, consignee_address, pieces, weight_kg, cbm, commodity_description, hazmat, lcl_lfd, pier_lfd, shipment_id

4. **`stg_location`** - STG-specific CFS location data
   - Fields: stg_code, facility_name, address, city, state, zip, lat, lng, free_days_lcl, free_days_pier, storage_rate_per_day, terminal_handling_fee

### 6.2 Missing Functions

**CRITICAL - Need to Create:**

1. **`stg/create_container_arrival_record`** - Create arrival records from STG API
2. **`stg/update_lifecycle_stage`** - Update container lifecycle (Vessel→Discharge→Available→Stripped→Delivered)
3. **`stg/calculate_demurrage_charges`** - Calculate actual demurrage costs
4. **`alerts/send_batch_lfd_emails`** - Batch email sending for daily alerts
5. **`einstein/analyze_dispatch_priorities`** - AI-powered dispatch prioritization
6. **`stg/sync_realtime_container_status`** - Real-time webhook listener for STG updates

### 6.3 Missing API Endpoints

**CRITICAL - Need to Create:**

1. **Einstein API:**
   - `POST /einstein/dispatch_recommendation` - Get AI dispatch recommendations
   - `GET /einstein/system_health` - System health check and metrics
   - `POST /einstein/trigger_workflow` - Manual workflow trigger

2. **STG Tracking API:**
   - `GET /stg/container/{container_number}/timeline` - Full container timeline
   - `POST /stg/webhook/status_update` - Receive STG webhooks
   - `GET /stg/cfs/{cfs_code}/inventory` - Current CFS inventory

3. **Alerts API:**
   - `POST /alerts/acknowledge_bulk` - Bulk acknowledge alerts
   - `GET /alerts/summary_by_cfs` - Alert summary by CFS location

---

## 7. IMPLEMENTATION ROADMAP

### Phase 1: Core STG Infrastructure (PRIORITY)
1. ✅ Create missing core tables (stg_container_arrival, stg_milestone_event, house_bill_number, stg_location)
2. ✅ Build container arrival sync from STG API
3. ✅ Implement HBL extraction and linking
4. ✅ Set up lifecycle stage tracking

### Phase 2: LFD Monitoring & Alerts
1. ✅ Enhance LFD calculation logic
2. ✅ Build alert creation workflow
3. ✅ Implement email notification system
4. ✅ Create alert dashboard endpoints

### Phase 3: Einstein Orchestration
1. Build dispatch recommendation engine
2. Implement workflow automation
3. Create system health monitoring
4. Build reporting and analytics

### Phase 4: Newton Quote Automation
1. ✅ Email parsing integration
2. ✅ TAI booking automation
3. ✅ Multi-gateway rate comparison
4. Shipment creation from quotes

---

## 8. INTEGRATION POINTS

### External APIs
- **STG Validation API** - Container tracking, HBL data, CFS locations
- **TAI Cloud Broker API** - LTL trucking quotes and booking
- **SendGrid API** - Email notifications
- **Google Maps API** - Geocoding and distance calculation

### Internal Systems
- **Xano Database** - All data storage
- **Claude AI (Anthropic)** - Einstein brain, email parsing
- **Google Gemini** - Agent operations, rate analysis

---

## 9. DATA FLOW ARCHITECTURE

```
STG API → sync_containers → stg_container_arrival → extract_hbls → house_bill_number
                                     ↓
                          monitor_lfd_and_create_alerts → lfd_alert
                                     ↓
                          send_lfd_alert_email → SendGrid → Customer

Newton Email → parse_email → email_quote → get_tai_quotes → book_tai_shipment → shipment
                                                                      ↓
                                                    create_shipment_from_booking

Einstein Brain → dashboard → container_detail → dispatch_triggers → pending_dispatches
```

---

## 10. RECOMMENDED NEXT STEPS

### Immediate Actions (Week 1)
1. Create the 4 missing core tables (stg_container_arrival, stg_milestone_event, house_bill_number, stg_location)
2. Test full container sync workflow with real STG data
3. Validate LFD calculations against actual STG data
4. Set up email alert testing with sample data

### Short-term (Weeks 2-4)
1. Build Einstein dispatch recommendation logic
2. Implement real-time STG webhook receiver
3. Create comprehensive dashboard with live data
4. Test Newton end-to-end quote→booking flow

### Medium-term (Month 2-3)
1. Optimize database queries and indexing
2. Build analytics and reporting
3. Implement machine learning for demurrage prediction
4. Create mobile-friendly alert interface

---

## APPENDIX A: STG API Integration Details

### Available STG Endpoints (Per Documentation)
- `/allcontainerswcfs` - All containers with CFS details
- `/container/{containerNumber}` - Single container with cfsLotDetails
- `/allcontainers` - Basic container list
- Guarantee API endpoints for charges
- Pallet calculation endpoints

### Data Fields from STG API
- Container number, MBL, vessel info, dates
- CFS lot details (nested HBL data)
- Location codes, customer references
- LFD dates (Pier and CFS/Lot)
- Attachments and documents

---

**Document Version:** 1.0  
**Last Updated:** January 17, 2026  
**Generated by:** Claude AI (Sonnet 4.5)  
**Contact:** campos@freightflow.ai
