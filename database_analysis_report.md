# FreightFlow Pro Database Structure Analysis
**Workspace: Freight Flow Ai (ID: 1)**
**Generated:** 2026-01-18
**Total Tables:** 171

---

## Executive Summary

This analysis reveals significant architectural issues in the FreightFlow Pro database that pose risks to data integrity, multi-tenancy isolation, and query performance. While the database covers comprehensive freight operations, it suffers from:

- **Zero proper foreign key relationships** defined in Xano (140+ potential missing FKs)
- **37 transactional tables lack tenant isolation** (critical security risk)
- **85 tables missing proper timestamp tracking**
- **69 string-based foreign keys** instead of proper integer references
- **Inconsistent naming conventions** and schema patterns

**Risk Level: HIGH** - Immediate action required for multi-tenant data isolation and relationship integrity.

---

## 1. Core Entity Groups

### User & Auth (19 tables)
**Purpose:** Authentication, authorization, and user management

**Tables:**
- `user`, `tenant`, `tenant_user`, `session`
- `role`, `permission`, `role_permission`, `permission_matrix`
- `app_user_profile`, `agent_user`, `backend_admin_user`
- `user_role`, `ai_agent_session`, `agent_sessions`
- Legacy: `App_ User old`, `dbo-rate_quotes_user_generated-25-live.1765299245`

**Issues:**
- `agent_user` and `agent_sessions` missing tenant_id
- Mixed authentication patterns (some tables auth-enabled, others not)
- Legacy tables still present in production

---

### Freight Operations (27 tables)
**Purpose:** Core shipping, quoting, and booking workflows

**Tables:**
- **Quotes:** `quote`, `quote_item`, `quote_result`, `email_quote`
- **Bookings:** `bookings`, `booking_cargo`, `booking_documents`, `booking_events`, `booking_parties`, `booking_sequences`
- **Shipments:** `shipment`, `shipment_item`, `shipment_event`, `shipment_document`, `shipment_accessorial`, `shipment_location`, `shipment_workflow_log`
- **LCL:** `lcl_booking`, `lcl_pickup_quote`
- **Warehouse:** `warehouse_receipt`
- **Parcel:** `parcel_shipment`
- **Documents:** `document`, `document_template`

**Critical Issues:**
- `booking_*` tables (8 tables) lack tenant_id - **DATA LEAKAGE RISK**
- `quote_item` missing tenant_id
- `shipment_location`, `shipment_workflow_log` missing tenant_id
- No proper foreign keys defined between shipment -> quote -> booking chain
- `booking_documents.document_id` is TEXT instead of INT (should link to `document`)

---

### Billing & Accounting (24 tables)
**Purpose:** Invoicing, payments, accounts payable/receivable

**Tables:**
- **AR:** `accounts_receivable`, `ar_aging_bucket`, `ar_credit_memo`, `ar_payment_term`
- **AP:** `accounts_payable`, `ap_bill`, `ap_bill_item`, `ap_payment`, `ap_payment_application`, `ap_aging_bucket`
- **Invoicing:** `invoice`, `invoice_item`, `invoice_email`, `invoice_status_history`
- **Payments:** `payment`, `payment_method`, `billing_history`
- **General Ledger:** `chart_of_accounts`, `statement_of_account`, `statement_line_item`
- **API Keys:** `amass_api_key`, `customer_api_key`

**Critical Issues:**
- `ap_bill_item`, `ap_payment_application` missing tenant_id
- `invoice_item`, `invoice_email`, `invoice_status_history` missing tenant_id
- No foreign key from `invoice_item.invoice_id` to `invoice`
- Stripe payment IDs stored as TEXT instead of proper references
- `chart_of_accounts` missing created_at timestamp

---

### STG/CFS/LFD (16 tables)
**Purpose:** Container tracking, LFD alerts, CFS operations

**Tables:**
- **Container Tracking:** `container_track`, `stg_container_arrival`, `stg_container_event`
- **Alerts:** `stg_alert`, `lfd_alert`, `stg_notification_log`
- **Facilities:** `stg_location`, `cfs_location`, `stg_facility_fees`, `stg_partner_locations`
- **Consolidation:** `lcl_consolidation`, `consolidation_photo`
- **Tasks:** `stg_task`, `stg_sync_run`
- **Tracking:** `stg_milestone_event`, `stg_transit_times`, `house_bill_number`

**Critical Issues:**
- `stg_notification_log`, `stg_task` missing tenant_id
- `house_bill_number` missing tenant_id (shipment-specific data!)
- No proper FK from `stg_container_event.stg_container_arrival_id` to `stg_container_arrival`

---

### AI Agents (9 tables)
**Purpose:** Agent orchestration, conversations, tool execution

**Tables:**
- `agent`, `agent_run`, `agent_step`, `agent_tool_call`
- `agent_handoffs`, `agent_tasks`, `agent_message`
- `chat_conversation`, `chat_message`, `conversation`

**Critical Issues:**
- **ALL agent tables missing tenant_id** (8 out of 9 tables!)
  - `agent_handoffs`, `agent_message`, `agent_run`, `agent_sessions`
  - `agent_step`, `agent_tasks`, `agent_tool_call`, `agent_user`
- This means agent conversations could leak between tenants
- No proper FKs linking agent execution chain
- `chat_conversation.session_id` and `agent_sessions.session_id` are TEXT

---

### Carrier Integration (8 tables)
**Purpose:** Carrier API integrations and rate management

**Tables:**
- **Generic:** `carrier`, `carrier_rate`
- **C.H. Robinson:** `chr_auth_token`, `chr_events`, `chr_order`, `chr_quote`
- **Echo:** `echo_credentials`
- **TQL:** `tql_token`
- **Estes:** `estes_pickup_requests`

**Issues:**
- `chr_*` tables use TEXT for quote_id instead of proper FK
- `estes_pickup_requests` missing tenant_id
- Carrier tokens stored but no audit trail

---

### ShipEngine (6 tables)
**Purpose:** Parcel shipping integration

**Tables:**
- `shipengine_carrier`, `shipengine_rate_quote`, `shipengine_label`
- `shipengine_pickup`, `shipengine_tracking_event`
- `shipengine_validated_address`, `shipengine_webhook_log`, `shipengine_webhook_registrations`

**Issues:**
- Webhook IDs stored as TEXT instead of proper FKs
- Carrier IDs are TEXT in `shipengine_carrier`

---

### Rate Management (10 tables)
**Purpose:** Rate sheets, tariffs, accessorials

**Tables:**
- `accessorial`, `Accessorials` (duplicate?)
- `carrier_rate`, `rate_agreements`, `rate_shop_log`
- `dg_rates`, `ipi_rates`, `api_rate_limit`
- `ONE_Contract_LAX0092N25_Amendment7_ALL_Rates` (specific contract)
- `searates_sailing_schedules`, `searates_schedule_legs`

**Issues:**
- Duplicate `accessorial` and `Accessorials` tables
- Reference data tables missing updated_at timestamps

---

### Email & Communication (3 tables)
**Purpose:** Email processing, notifications

**Tables:**
- `inbound_email_log`, `message`, `notification`

**Issues:**
- `message` missing tenant_id (user communications!)

---

### Reference Data (9 tables)
**Purpose:** Static carrier rates, port data, sailing schedules

**Tables:**
- **Amass:** `amass_export_origin_charges`, `amass_import_destination_charges`, `amass_import_origin_charges`, `amass_sailing_schedules`
- **Xenon:** `xenon_cities`, `xenon_config`, `xenon_ports_ramps`, `xenon_quote`
- **Other:** `gateway_origins`, `locations_master`

**Issues:**
- Most tables missing both created_at and updated_at timestamps
- Agreement IDs stored as TEXT

---

### System & Config (12 tables)
**Purpose:** API management, workflows, logging

**Tables:**
- **API:** `api_key`, `api_log`, `api_usage_log`, `api_rate_limit`
- **Workflows:** `workflow`, `workflow_run`, `Task`
- **Logs:** `event_log`, `transaction_log`, `escalation_log`, `statement_delivery_log`
- **Webhooks:** `webhook`
- **Integration:** `integration`

**Issues:**
- `escalation_log` missing tenant_id (critical for support!)
- Most log tables missing updated_at
- `Task` has tenant_id but generic name (confusing)

---

### Uncategorized (28 tables)
**Purpose:** Various entities needing proper categorization

**Key Tables:**
- `customer`, `client`, `company`, `vendor`, `sales_agent`
- `address`, `file`, `support_ticket`, `team_invitation`
- `subscription`, `subscription_plan`
- `project_context`, `knowledge_base`
- `customs_clearance_fees`, `loading_plan_assignment`

**Issues:**
- `customer_staff`, `support_ticket` missing tenant_id
- Overlapping concepts: `customer` vs `client` vs `company`

---

## 2. Relationship Quality Check

### Critical Finding: ZERO Proper Foreign Keys Defined

**The database has 0 proper foreign key relationships defined in Xano.**

All relationships between tables are managed in application code through `_id` columns, but Xano doesn't enforce referential integrity. This means:

1. **Orphaned records** can exist (e.g., invoice_item pointing to deleted invoice)
2. **No cascade deletes** - deleting a shipment leaves child records
3. **Query optimization impossible** - Xano can't optimize JOINs
4. **Data integrity at risk** - application bugs can corrupt relationships

### Identified Missing Relationships (140+)

#### Core Freight Flow Chain
```
quote (67 tables reference this)
  ├── quote_item.quote_id
  ├── quote_result.quote_id
  ├── ai_agent_session.quote_id
  ├── bookings.quote_id
  ├── shipment.quote_id
  └── rate_shop_log.quote_id

shipment (48 tables reference this)
  ├── shipment_item.shipment_id
  ├── shipment_event.shipment_id
  ├── shipment_document.shipment_id
  ├── shipment_accessorial.shipment_id
  ├── Task.shipment_id
  ├── document.shipment_id
  ├── invoice.shipment_id
  ├── warehouse_receipt.shipment_id
  └── house_bill_number.shipment_id

customer (22 tables reference this)
  ├── address.customer_id
  ├── quote.customer_id
  ├── shipment.customer_id
  ├── invoice.customer_id
  ├── customer_staff.customer_id
  └── notification.customer_id

user (35 tables reference this)
  ├── app_user_profile.user_id
  ├── quote.user_id
  ├── shipment.user_id
  ├── agent_message.user_id
  └── session.user_id
```

#### Billing Chain
```
invoice
  ├── invoice_item.invoice_id (NO FK!)
  ├── invoice_email.invoice_id (NO FK!)
  ├── invoice_status_history.invoice_id (NO FK!)
  └── payment.invoice_id (NO FK!)

vendor
  ├── accounts_payable.vendor_id (NO FK!)
  ├── ap_bill.vendor_id (NO FK!)
  ├── ap_payment.vendor_id (NO FK!)
  └── ap_aging_bucket.vendor_id (NO FK!)
```

#### STG/Container Chain
```
stg_container_arrival
  ├── stg_container_event.stg_container_arrival_id (NO FK!)
  ├── stg_alert.stg_container_arrival_id (NO FK!)
  ├── stg_milestone_event.stg_container_arrival_id (NO FK!)
  ├── stg_notification_log.stg_container_arrival_id (NO FK!)
  ├── stg_task.stg_container_arrival_id (NO FK!)
  └── house_bill_number.stg_container_arrival_id (NO FK!)
```

### String-Based Foreign Keys (69 instances)

These columns use TEXT type for IDs that should be INT with proper FKs:

**External Service IDs (acceptable as TEXT):**
- Stripe: `stripe_customer_id`, `stripe_payment_intent_id`, `stripe_invoice_id`
- ShipEngine: `shipengine_webhook_id`, `carrier_id`
- Carrier APIs: `tai_shipment_id`, `booking_id`

**Internal IDs (SHOULD BE INT with FK):**
- `booking_documents.document_id` → should link to `document.id`
- `chr_order.quote_id` → should link to `quote.id`
- `chr_quote.quote_id` → should link to `quote.id`
- `email_quote.email_id` → unclear target
- `session_id` in multiple tables → should link to `session.id`

### Circular Dependencies
None detected - application manages relationships in code.

### Orphaned Tables
**5 tables with no foreign key references TO or FROM them:**
- `provider_credential` - not referenced anywhere
- `project_context` - isolated metadata
- `option_conversion_type` - orphaned reference data
- `option_package_type` - orphaned reference data
- `knowledge_base` - not linked to any entity

---

## 3. Data Integrity Issues

### Missing Timestamps (85 tables)

**No created_at AND updated_at (17 tables):**
- All Amass rate tables: `amass_export_lcl_rates_api`, `amass_export_origin_charges`, `amass_import_destination_charges`, `amass_import_origin_charges`, `amass_retail _import_lcl_rates`
- Reference data: `exfreight_export_lcl_rates_api`, `exfreight_shanghai_import_lcl_api`, `global_tariff_rates_api`
- `chart_of_accounts`, `company`, `contact_submissions`, `customer`, `file`, `option_conversion_type`, `option_package_type`, `role`, `vendor`

**No updated_at only (68 tables):**
- All agent tables: `agent`, `agent_handoffs`, `agent_message`, `agent_run`, `agent_step`, `agent_tool_call`
- Most log tables: `api_log`, `api_usage_log`, `event_log`
- Booking tables: `booking_events`, `booking_sequences`
- Many more...

**Impact:**
- Cannot track when records were last modified
- Impossible to implement cache invalidation
- No audit trail for data changes
- Sync operations become unreliable

---

### Inconsistent Naming Conventions

**Multiple patterns coexist:**
1. Underscore-prefixed: `App_ User old` (space in name!)
2. PascalCase: `Accessorials`, `Task`, `ONE_Contract_LAX0092N25_Amendment7_ALL_Rates`
3. snake_case: `accounts_payable`, `api_key` (correct)
4. Prefixed groups: `stg_*`, `agent_*`, `shipengine_*`, `chr_*`

**Duplicates:**
- `accessorial` vs `Accessorials`
- `agent_sessions` vs `ai_agent_session` vs `session`

**Legacy artifacts:**
- `App_ User old` - old user table still in DB
- `dbo-rate_quotes_user_generated-25-live.1765299245` - temp table in production

---

### Missing Indexes

Xano auto-indexes `id` and `created_at`, but manual analysis shows missing indexes on:

**High-traffic foreign keys (no explicit indexes found):**
- `shipment.quote_id`
- `shipment.customer_id`
- `invoice.shipment_id`
- `quote_item.quote_id`
- `shipment_event.shipment_id`
- `agent_message.conversation_id`
- `stg_container_event.stg_container_arrival_id`

**Composite indexes needed for common queries:**
- `(tenant_id, customer_id)` on customer-facing tables
- `(tenant_id, created_at)` for date-range queries
- `(shipment_id, event_type)` on `shipment_event`
- `(status, created_at)` on `quote`, `shipment`, `invoice`

---

## 4. Multi-Tenancy Analysis

### Tables WITH tenant_id (67 tables)
**Properly isolated:**
- Most core operational tables: `quote`, `shipment`, `invoice`, `customer`
- Most API tables: `api_key`, `api_usage_log`
- Warehouse: `warehouse_receipt`, `lcl_booking`
- Billing: `accounts_payable`, `accounts_receivable`, `ar_aging_bucket`, `ap_bill`

### Tables WITHOUT tenant_id (104 tables)

**Reference/lookup data (OK without tenant_id - 47 tables):**
- Rate sheets: `amass_*`, `exfreight_*`, `global_tariff_rates_api`
- Accessorials: `accessorial`, `Accessorials`
- Locations: `xenon_cities`, `xenon_ports_ramps`, `locations_master`
- Sailing schedules: `amass_sailing_schedules`, `searates_sailing_schedules`
- System: `permission`, `role`, `subscription_plan`

**CRITICAL: Transactional data missing tenant_id (37 tables):**

#### Agent System (8 tables) - HIGHEST RISK
- `agent_handoffs` - cross-agent communications could leak
- `agent_message` - conversation history not isolated
- `agent_run` - execution logs not isolated
- `agent_sessions` - session data shared across tenants
- `agent_step` - workflow steps not isolated
- `agent_tasks` - task queue not isolated
- `agent_tool_call` - tool execution history shared
- `agent_user` - agent-user mappings not isolated

**Impact:** AI agents could access data from other tenants' conversations, queries, and workflows.

#### Booking System (8 tables) - HIGH RISK
- `bookings` - core booking records not isolated
- `booking_cargo` - cargo details not isolated
- `booking_documents` - shipping docs not isolated
- `booking_events` - event history not isolated
- `booking_parties` - party data not isolated
- `booking_payments` - payment records not isolated (CRITICAL!)
- `booking_sequences` - booking numbers could collide
- `chr_quote`, `chr_order` - carrier data not isolated

**Impact:** One tenant could view/modify another tenant's bookings and payments.

#### Invoice System (3 tables) - HIGH RISK
- `invoice_item` - line items not isolated
- `invoice_email` - email records not isolated
- `invoice_status_history` - status changes not isolated

**Impact:** Invoice details could leak between tenants.

#### Support & Communication (4 tables) - MEDIUM RISK
- `support_ticket` - support tickets not isolated
- `message` - internal messages not isolated
- `escalation_log` - escalations not isolated
- `chat_conversation`, `chat_message` - chats not isolated

**Impact:** Support tickets and internal communications could leak.

#### Shipment Details (4 tables) - MEDIUM RISK
- `shipment_location` - location history not isolated
- `shipment_workflow_log` - workflow logs not isolated
- `house_bill_number` - HBL numbers not isolated
- `rates_user_generated_shipment_id` - user rates not isolated

**Impact:** Detailed shipment tracking could leak.

#### Accounting Details (2 tables) - LOW RISK
- `ap_bill_item` - bill line items (parent ap_bill has tenant_id)
- `ap_payment_application` - payment applications (parent ap_payment has tenant_id)

**Impact:** Lower risk as parent tables have tenant_id, but still should be isolated.

#### STG Notifications (2 tables) - LOW RISK
- `stg_notification_log` - notification history
- `stg_task` - CFS task management

**Impact:** LFD/CFS notification data could leak.

#### Other (6 tables)
- `customer_staff` - staff assignments not isolated
- `estes_pickup_requests` - carrier pickups not isolated
- `quote_item` - quote line items not isolated

---

### Data Leakage Risk Assessment

**CRITICAL RISK (Immediate Fix Required):**
1. **Agent system tables** - AI conversations accessing wrong tenant data
2. **booking_payments** - financial data exposure
3. **bookings** - shipment bookings visible across tenants

**HIGH RISK (Fix in next sprint):**
4. **invoice_item** - billing details exposure
5. **message** - internal communications leak
6. **support_ticket** - support data exposure

**MEDIUM RISK (Plan to fix):**
7. Agent execution tables (agent_run, agent_step, agent_tool_call)
8. Booking detail tables (booking_cargo, booking_documents, booking_events)
9. Shipment detail tables (shipment_location, shipment_workflow_log)

---

## 5. Performance Concerns

### Large Tables Without Proper Indexing

**High-volume tables identified:**
- `shipment` - central to all operations
- `shipment_event` - grows rapidly with tracking updates
- `quote` - high insert rate from rate shopping
- `agent_message` - grows with AI agent usage
- `invoice_item` - unbounded growth
- `api_log` - rapid growth from API calls

**Missing indexes cause:**
- Slow queries on foreign key lookups
- Full table scans on filtered queries
- JOIN performance degradation

### N+1 Query Risks

**Common access patterns without proper FKs:**

```
Get shipment with all events:
  SELECT shipment WHERE id = X
  SELECT shipment_event WHERE shipment_id = X (N+1!)
  SELECT shipment_item WHERE shipment_id = X (N+1!)
  SELECT shipment_document WHERE shipment_id = X (N+1!)
  SELECT shipment_accessorial WHERE shipment_id = X (N+1!)
```

```
Get quote with line items and results:
  SELECT quote WHERE id = X
  SELECT quote_item WHERE quote_id = X (N+1!)
  SELECT quote_result WHERE quote_id = X (N+1!)
```

```
Get invoice with items and payment history:
  SELECT invoice WHERE id = X
  SELECT invoice_item WHERE invoice_id = X (N+1!)
  SELECT payment WHERE invoice_id = X (N+1!)
  SELECT invoice_status_history WHERE invoice_id = X (N+1!)
```

**Without proper relationships, Xano cannot optimize these into efficient JOINs.**

### Missing Composite Indexes

**Recommended composite indexes:**

```sql
-- Tenant isolation + date filtering
(tenant_id, created_at) on: quote, shipment, invoice, booking

-- Foreign key + status filtering
(shipment_id, status) on: shipment_event
(quote_id, selected) on: quote_result
(customer_id, paid_status) on: invoice

-- Date range queries
(tenant_id, delivery_date) on: shipment
(tenant_id, due_date) on: invoice
(tenant_id, created_at, status) on: quote

-- Agent queries
(tenant_id, conversation_id, created_at) on: agent_message
(tenant_id, agent_id, status) on: agent_run
```

---

## 6. Recommendations

### CRITICAL - Immediate Action Required (Week 1)

#### 1. Add tenant_id to Critical Tables (Priority P0)

**Agent System (HIGHEST PRIORITY):**
```
ALTER TABLE agent_handoffs ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE agent_message ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE agent_run ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE agent_sessions ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE agent_step ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE agent_tasks ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE agent_tool_call ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE agent_user ADD tenant_id INT REFERENCES tenant(id)

-- Update existing records (if any) to default tenant
UPDATE agent_* SET tenant_id = 1 WHERE tenant_id IS NULL
```

**Booking System:**
```
ALTER TABLE bookings ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE booking_cargo ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE booking_documents ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE booking_events ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE booking_parties ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE booking_payments ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE booking_sequences ADD tenant_id INT REFERENCES tenant(id)
```

**Invoice System:**
```
ALTER TABLE invoice_item ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE invoice_email ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE invoice_status_history ADD tenant_id INT REFERENCES tenant(id)
```

**Communication:**
```
ALTER TABLE message ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE support_ticket ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE chat_conversation ADD tenant_id INT REFERENCES tenant(id)
ALTER TABLE chat_message ADD tenant_id INT REFERENCES tenant(id)
```

#### 2. Add Tenant Isolation to ALL API Queries

**Update ALL database queries to include tenant_id filter:**

```javascript
// BEFORE (INSECURE):
const shipments = db.query("shipment")
  .filter("customer_id", "=", customer_id)
  .get();

// AFTER (SECURE):
const shipments = db.query("shipment")
  .filter("tenant_id", "=", auth.tenant_id)
  .filter("customer_id", "=", customer_id)
  .get();
```

**Audit every API endpoint and function for tenant isolation.**

#### 3. Add Row-Level Security Policies

If Xano supports RLS, add policies:
```sql
CREATE POLICY tenant_isolation ON quote
  USING (tenant_id = current_tenant_id());
```

---

### HIGH PRIORITY - Fix in Sprint 1 (Weeks 2-3)

#### 4. Define Proper Foreign Key Relationships

**Create Xano relationships for core chains:**

```javascript
// Quote → Quote Items
quote.items = one-to-many(quote_item, "quote_id")

// Shipment → Events, Items, Documents
shipment.events = one-to-many(shipment_event, "shipment_id")
shipment.items = one-to-many(shipment_item, "shipment_id")
shipment.documents = one-to-many(shipment_document, "shipment_id")

// Invoice → Items, Payments
invoice.items = one-to-many(invoice_item, "invoice_id")
invoice.payments = one-to-many(payment, "invoice_id")

// Customer → Quotes, Shipments, Invoices
customer.quotes = one-to-many(quote, "customer_id")
customer.shipments = one-to-many(shipment, "customer_id")
customer.invoices = one-to-many(invoice, "customer_id")

// STG Container → Events, Alerts, Tasks
stg_container_arrival.events = one-to-many(stg_container_event, "stg_container_arrival_id")
stg_container_arrival.alerts = one-to-many(stg_alert, "stg_container_arrival_id")
stg_container_arrival.tasks = one-to-many(stg_task, "stg_container_arrival_id")
```

**Start with most critical 20 relationships, then expand.**

#### 5. Add Missing Timestamps

**Add updated_at to all tables missing it:**
```javascript
// In Xano table editor, add column:
updated_at: timestamp, default: "now", nullable: false
```

**Priority tables:**
- All agent tables
- All log tables
- booking_events, booking_sequences
- Reference data tables (for cache invalidation)

#### 6. Fix String-Based Internal Foreign Keys

**Convert internal TEXT IDs to INT with proper FKs:**
```
booking_documents.document_id: TEXT → INT (FK to document)
chr_order.quote_id: TEXT → INT (FK to quote)
chr_quote.quote_id: TEXT → INT (FK to quote)
```

**Keep TEXT for external service IDs:**
- Stripe IDs
- ShipEngine IDs
- Carrier booking IDs

---

### MEDIUM PRIORITY - Fix in Sprint 2 (Weeks 4-5)

#### 7. Add Performance Indexes

**Create indexes on high-traffic foreign keys:**
```sql
CREATE INDEX idx_shipment_quote_id ON shipment(quote_id)
CREATE INDEX idx_shipment_customer_id ON shipment(customer_id)
CREATE INDEX idx_invoice_shipment_id ON invoice(shipment_id)
CREATE INDEX idx_shipment_event_shipment_id ON shipment_event(shipment_id)
```

**Create composite indexes for common queries:**
```sql
CREATE INDEX idx_shipment_tenant_date ON shipment(tenant_id, created_at)
CREATE INDEX idx_quote_tenant_status ON quote(tenant_id, status)
CREATE INDEX idx_invoice_tenant_due ON invoice(tenant_id, due_date)
CREATE INDEX idx_agent_message_conv ON agent_message(tenant_id, conversation_id)
```

#### 8. Consolidate Duplicate Tables

**Merge duplicates:**
- `accessorial` and `Accessorials` - pick one, migrate data, drop other
- `agent_sessions` and `ai_agent_session` - consolidate schema

**Rename confusing tables:**
- `Task` → `tenant_task` or `workflow_task` (too generic)
- `App_ User old` → delete if unused or rename properly

**Remove legacy tables:**
- `dbo-rate_quotes_user_generated-25-live.1765299245`

#### 9. Standardize Naming Conventions

**Convert all tables to snake_case:**
- `Accessorials` → `accessorials`
- `Task` → `scheduled_task` or `tenant_task`
- `ONE_Contract_LAX0092N25_Amendment7_ALL_Rates` → `one_contract_rates` or move to file storage

---

### LOWER PRIORITY - Address in Sprint 3+ (Week 6+)

#### 10. Review Orphaned Tables

**Investigate and either integrate or remove:**
- `provider_credential` - document purpose or remove
- `project_context` - link to tenant/user or remove
- `option_conversion_type`, `option_package_type` - use or remove

#### 11. Implement Cascade Delete Policies

**Define cascade behavior for parent-child relationships:**
```
When shipment deleted:
  - CASCADE DELETE: shipment_event, shipment_item, shipment_document
  - SET NULL: invoice.shipment_id (keep invoice, unlink shipment)

When quote deleted:
  - CASCADE DELETE: quote_item, quote_result
  - SET NULL: shipment.quote_id (keep shipment, unlink quote)
```

#### 12. Add Data Validation Constraints

**Add check constraints:**
```sql
ALTER TABLE shipment ADD CONSTRAINT valid_weight CHECK (weight > 0)
ALTER TABLE quote ADD CONSTRAINT valid_status CHECK (status IN ('draft', 'sent', 'accepted', 'expired'))
ALTER TABLE invoice ADD CONSTRAINT valid_total CHECK (total_amount >= 0)
```

#### 13. Implement Soft Deletes

**Add deleted_at column to critical tables:**
```javascript
deleted_at: timestamp, nullable: true, default: null

// Query with soft delete awareness:
const active_shipments = db.query("shipment")
  .filter("tenant_id", "=", tenant_id)
  .filter("deleted_at", "=", null)
  .get();
```

**Tables that need soft delete:**
- `shipment`, `quote`, `invoice` (legal/audit requirements)
- `customer`, `user` (GDPR compliance)
- `booking` (carrier reconciliation)

---

## 7. Implementation Roadmap

### Week 1: Critical Security Fixes
- [ ] Add tenant_id to all 37 transactional tables
- [ ] Audit and update ALL API queries to filter by tenant_id
- [ ] Add tenant_id to WHERE clauses in all functions
- [ ] Test multi-tenant isolation in dev environment
- [ ] Deploy to staging for QA

### Week 2-3: Relationship Integrity
- [ ] Define top 20 foreign key relationships in Xano
- [ ] Update API endpoints to use relationship queries
- [ ] Add updated_at to all tables missing it
- [ ] Test cascade operations
- [ ] Deploy to staging

### Week 4-5: Performance Optimization
- [ ] Add indexes on foreign keys
- [ ] Add composite indexes for common queries
- [ ] Monitor slow query log
- [ ] Optimize N+1 query patterns
- [ ] Load test with realistic data volumes

### Week 6+: Schema Cleanup
- [ ] Merge duplicate tables
- [ ] Standardize naming conventions
- [ ] Remove legacy tables
- [ ] Implement soft deletes
- [ ] Add data validation constraints

---

## 8. Testing Checklist

### Multi-Tenant Isolation Testing
- [ ] Create 2 test tenants with sample data
- [ ] Verify Tenant A cannot query Tenant B's data
- [ ] Test all API endpoints with cross-tenant attempts
- [ ] Verify agent conversations are isolated
- [ ] Test booking/payment isolation

### Relationship Integrity Testing
- [ ] Test cascade deletes on parent records
- [ ] Verify orphaned child records cannot be created
- [ ] Test JOIN query performance with relationships
- [ ] Validate referential integrity constraints

### Performance Testing
- [ ] Load test with 10K shipments, 50K events
- [ ] Monitor query execution times
- [ ] Test pagination on large result sets
- [ ] Profile N+1 query patterns

---

## Conclusion

The FreightFlow Pro database requires **immediate attention** to address critical security vulnerabilities in multi-tenant isolation. The lack of foreign key relationships and missing tenant_id columns poses significant data leakage risks.

**Recommended approach:**
1. **Week 1:** Fix tenant isolation (CRITICAL)
2. **Weeks 2-3:** Add relationships and timestamps (HIGH)
3. **Weeks 4-5:** Optimize performance (MEDIUM)
4. **Week 6+:** Clean up schema (LOW)

Once these issues are addressed, the database will have:
- Proper multi-tenant data isolation
- Referential integrity through foreign keys
- Better query performance through indexes
- Audit trails through timestamps
- Cleaner schema with standardized naming

**Estimated effort:** 4-6 weeks with 1 backend developer focused on schema migrations.

---

**Generated by:** Claude Sonnet 4.5
**Analysis Date:** 2026-01-18
**Database:** Freight Flow Ai Workspace (Xano)
**Total Tables Analyzed:** 171
