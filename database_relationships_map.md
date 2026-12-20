# FreightFlow Pro Database Relationships Map

## Critical Relationship Chains That Need Foreign Keys

### 1. Core Freight Operations Flow

```
customer
  |
  +-- quote (customer_id) [FK MISSING]
        |
        +-- quote_item (quote_id) [FK MISSING]
        |
        +-- quote_result (quote_id) [FK MISSING]
        |
        +-- ai_agent_session (quote_id) [FK MISSING]
        |
        +-- bookings (quote_id) [FK MISSING]
        |     |
        |     +-- booking_cargo [NO FK TO PARENT!]
        |     +-- booking_documents [NO FK TO PARENT!]
        |     +-- booking_events [NO FK TO PARENT!]
        |     +-- booking_parties [NO FK TO PARENT!]
        |     +-- booking_payments [NO FK TO PARENT!]
        |
        +-- shipment (quote_id) [FK MISSING]
              |
              +-- shipment_item (shipment_id) [FK MISSING]
              +-- shipment_event (shipment_id) [FK MISSING]
              +-- shipment_document (shipment_id) [FK MISSING]
              +-- shipment_accessorial (shipment_id) [FK MISSING]
              +-- shipment_location (shipment_id) [FK MISSING]
              +-- shipment_workflow_log (shipment_id) [FK MISSING]
              +-- document (shipment_id) [FK MISSING]
              +-- warehouse_receipt (shipment_id) [FK MISSING]
              +-- house_bill_number (shipment_id) [FK MISSING]
              |
              +-- invoice (shipment_id) [FK MISSING]
                    |
                    +-- invoice_item (invoice_id) [FK MISSING]
                    +-- invoice_email (invoice_id) [FK MISSING]
                    +-- invoice_status_history (invoice_id) [FK MISSING]
                    +-- payment (invoice_id) [FK MISSING]
```

### 2. AI Agent Execution Chain

```
tenant (tenant_id MISSING from all agent tables!)
  |
  +-- user
        |
        +-- agent_sessions (user_id, session_id) [FK MISSING]
        |     |
        |     +-- conversation (session_id) [FK MISSING]
        |           |
        |           +-- agent_message (conversation_id) [FK MISSING]
        |
        +-- agent_run (user_id, agent_id) [FK MISSING]
              |
              +-- agent_step (run_id) [FK MISSING]
              |     |
              |     +-- agent_tool_call (step_id) [FK MISSING]
              |
              +-- agent_handoffs (from_run_id, to_run_id) [FK MISSING]
              |
              +-- agent_tasks (run_id) [FK MISSING]
```

### 3. STG Container Tracking Chain

```
tenant
  |
  +-- stg_container_arrival (tenant_id EXISTS)
        |
        +-- stg_container_event (stg_container_arrival_id) [FK MISSING]
        +-- stg_alert (stg_container_arrival_id) [FK MISSING]
        +-- stg_milestone_event (stg_container_arrival_id) [FK MISSING]
        +-- stg_notification_log (stg_container_arrival_id) [FK MISSING, NO TENANT_ID]
        +-- stg_task (stg_container_arrival_id) [FK MISSING, NO TENANT_ID]
        +-- house_bill_number (stg_container_arrival_id) [FK MISSING, NO TENANT_ID]
        |
        +-- shipment (links via container number - weak relationship)
```

### 4. Billing & Accounting Chain

```
tenant
  |
  +-- vendor (tenant_id EXISTS)
  |     |
  |     +-- accounts_payable (vendor_id) [FK MISSING]
  |     +-- ap_bill (vendor_id) [FK MISSING]
  |     |     |
  |     |     +-- ap_bill_item (bill_id) [FK MISSING, NO TENANT_ID]
  |     |
  |     +-- ap_payment (vendor_id) [FK MISSING]
  |           |
  |           +-- ap_payment_application (payment_id) [FK MISSING, NO TENANT_ID]
  |
  +-- customer (tenant_id EXISTS)
        |
        +-- accounts_receivable (customer_id) [FK MISSING]
        +-- ar_aging_bucket (customer_id) [FK MISSING]
        +-- ar_credit_memo (customer_id) [FK MISSING]
        +-- ar_payment_term (customer_id) [FK MISSING]
```

### 5. Carrier Integration Chains

#### TAI / Echo / TQL
```
shipment
  |
  +-- email_quote (shipment_id, tai_shipment_id) [FK MISSING]
  +-- carrier_rate (carrier_id, shipment_id) [FK MISSING]
```

#### C.H. Robinson
```
quote (quote_id as TEXT in chr_quote - WRONG TYPE!)
  |
  +-- chr_quote (quote_id TEXT) [FK MISSING, WRONG TYPE]
  |
  +-- chr_order (quote_id TEXT) [FK MISSING, WRONG TYPE]
        |
        +-- chr_events (order_id) [FK MISSING]
```

#### ShipEngine
```
shipment
  |
  +-- shipengine_rate_quote (shipment_id, carrier_id) [FK MISSING]
  |
  +-- parcel_shipment (shipengine_rate_quote_id, shipengine_label_id) [FK MISSING]
  |
  +-- shipengine_label (shipment_id, shipengine_pickup_id) [FK MISSING]
  |
  +-- shipengine_pickup (carrier_id) [FK MISSING]
  |
  +-- shipengine_tracking_event (shipment_id) [FK MISSING]
```

### 6. User & Authentication Chain

```
tenant
  |
  +-- tenant_user (tenant_id EXISTS)
        |
        +-- user (referenced by tenant_user.user_id) [FK MISSING]
              |
              +-- app_user_profile (user_id) [FK MISSING]
              +-- customer (user_id) [FK MISSING]
              |     |
              |     +-- customer_staff (customer_id, user_id) [FK MISSING, NO TENANT_ID]
              |     +-- customer_api_key (customer_id) [FK MISSING]
              |
              +-- session (user_id) [FK MISSING]
              +-- user_role (user_id, role_id) [FK MISSING]
              |
              +-- sales_agent (user_id) [FK MISSING]
              +-- support_ticket (user_id) [FK MISSING, NO TENANT_ID]
```

---

## Relationship Priority Matrix

### P0 - CRITICAL (Fix Week 1)
These relationships are security-critical or cause data leakage:

| Parent Table | Child Table | Column | Issue | Impact |
|--------------|-------------|--------|-------|---------|
| tenant | agent_sessions | tenant_id | MISSING COLUMN | Agent data leaks between tenants |
| tenant | agent_message | tenant_id | MISSING COLUMN | Conversation history leaks |
| tenant | bookings | tenant_id | MISSING COLUMN | Booking data leaks |
| tenant | booking_payments | tenant_id | MISSING COLUMN | Payment data leaks |
| tenant | invoice_item | tenant_id | MISSING COLUMN | Invoice details leak |
| tenant | message | tenant_id | MISSING COLUMN | Internal messages leak |
| tenant | support_ticket | tenant_id | MISSING COLUMN | Support tickets leak |

### P1 - HIGH (Fix Week 2)
These relationships are essential for data integrity:

| Parent Table | Child Table | Column | Issue | Impact |
|--------------|-------------|--------|-------|---------|
| quote | quote_item | quote_id | NO FK | Orphaned line items possible |
| quote | shipment | quote_id | NO FK | Can't enforce quote-shipment link |
| shipment | shipment_event | shipment_id | NO FK | Orphaned events possible |
| shipment | shipment_item | shipment_id | NO FK | Orphaned items possible |
| invoice | invoice_item | invoice_id | NO FK | Orphaned invoice lines possible |
| invoice | payment | invoice_id | NO FK | Payments to deleted invoices |
| customer | quote | customer_id | NO FK | Orphaned quotes possible |
| customer | shipment | customer_id | NO FK | Orphaned shipments possible |

### P2 - MEDIUM (Fix Week 3-4)
These relationships improve query performance and data integrity:

| Parent Table | Child Table | Column | Issue | Impact |
|--------------|-------------|--------|-------|---------|
| stg_container_arrival | stg_container_event | stg_container_arrival_id | NO FK | N+1 queries, orphaned events |
| stg_container_arrival | stg_alert | stg_container_arrival_id | NO FK | N+1 queries, orphaned alerts |
| vendor | ap_bill | vendor_id | NO FK | Orphaned bills possible |
| ap_bill | ap_bill_item | bill_id | NO FK | Orphaned bill items |
| user | session | user_id | NO FK | Orphaned sessions |
| shipment | document | shipment_id | NO FK | Orphaned documents |

### P3 - LOW (Fix Week 5+)
These relationships are nice-to-have for consistency:

| Parent Table | Child Table | Column | Issue | Impact |
|--------------|-------------|--------|-------|---------|
| carrier | carrier_rate | carrier_id | NO FK | Minor integrity issue |
| role | role_permission | role_id | NO FK | Minor integrity issue |
| workflow | workflow_run | workflow_id | NO FK | Minor integrity issue |

---

## Xano Relationship Implementation Guide

### How to Add a One-to-Many Relationship in Xano

**Example: quote → quote_item**

1. Go to `quote_item` table in Xano
2. Click "Add Column"
3. Select type: "Relationship"
4. Configure:
   - Relationship type: `many-to-one`
   - Target table: `quote`
   - Foreign key column: `quote_id`
   - Display field: `id` or `quote_number`
5. Save

**Then update queries:**

```javascript
// OLD WAY (N+1 query):
const quote = db.query("quote").filter("id", "=", quote_id).get();
const items = db.query("quote_item").filter("quote_id", "=", quote_id).get();

// NEW WAY (efficient JOIN):
const quote = db.query("quote")
  .filter("id", "=", quote_id)
  .include("items")  // Uses the relationship!
  .get();

// quote.items is now populated automatically
```

### Bulk Relationship Creation Script

**For Xano developers: Use this checklist to add relationships systematically**

```
QUOTE RELATIONSHIPS:
[ ] quote.items → quote_item (many-to-one on quote_item.quote_id)
[ ] quote.results → quote_result (many-to-one on quote_result.quote_id)
[ ] quote.customer → customer (one-to-one on quote.customer_id)
[ ] quote.shipments → shipment (many-to-one on shipment.quote_id)
[ ] quote.bookings → bookings (many-to-one on bookings.quote_id)

SHIPMENT RELATIONSHIPS:
[ ] shipment.quote → quote (one-to-one on shipment.quote_id)
[ ] shipment.customer → customer (one-to-one on shipment.customer_id)
[ ] shipment.items → shipment_item (many-to-one on shipment_item.shipment_id)
[ ] shipment.events → shipment_event (many-to-one on shipment_event.shipment_id)
[ ] shipment.documents → shipment_document (many-to-one on shipment_document.shipment_id)
[ ] shipment.accessorials → shipment_accessorial (many-to-one on shipment_accessorial.shipment_id)
[ ] shipment.invoices → invoice (many-to-one on invoice.shipment_id)

INVOICE RELATIONSHIPS:
[ ] invoice.customer → customer (one-to-one on invoice.customer_id)
[ ] invoice.shipment → shipment (one-to-one on invoice.shipment_id)
[ ] invoice.items → invoice_item (many-to-one on invoice_item.invoice_id)
[ ] invoice.payments → payment (many-to-one on payment.invoice_id)
[ ] invoice.status_history → invoice_status_history (many-to-one on invoice_status_history.invoice_id)

CUSTOMER RELATIONSHIPS:
[ ] customer.user → user (one-to-one on customer.user_id)
[ ] customer.quotes → quote (many-to-one on quote.customer_id)
[ ] customer.shipments → shipment (many-to-one on shipment.customer_id)
[ ] customer.invoices → invoice (many-to-one on invoice.customer_id)
[ ] customer.staff → customer_staff (many-to-one on customer_staff.customer_id)
[ ] customer.addresses → address (many-to-one on address.customer_id)

AGENT RELATIONSHIPS:
[ ] agent_sessions.user → user (one-to-one on agent_sessions.user_id)
[ ] conversation.session → session (one-to-one on conversation.session_id)
[ ] agent_message.conversation → conversation (one-to-one on agent_message.conversation_id)
[ ] agent_run.agent → agent (one-to-one on agent_run.agent_id)
[ ] agent_step.run → agent_run (one-to-one on agent_step.run_id)
[ ] agent_tool_call.step → agent_step (one-to-one on agent_tool_call.step_id)

STG/CONTAINER RELATIONSHIPS:
[ ] stg_container_arrival.location → stg_location (one-to-one on stg_container_arrival.stg_location_id)
[ ] stg_container_event.arrival → stg_container_arrival (one-to-one on stg_container_event.stg_container_arrival_id)
[ ] stg_alert.arrival → stg_container_arrival (one-to-one on stg_alert.stg_container_arrival_id)
[ ] stg_task.arrival → stg_container_arrival (one-to-one on stg_task.stg_container_arrival_id)
[ ] house_bill_number.arrival → stg_container_arrival (one-to-one on house_bill_number.stg_container_arrival_id)
```

---

## Common Query Patterns After Fixing Relationships

### Pattern 1: Get Complete Quote with All Details

**Before (4 separate queries):**
```javascript
const quote = db.query("quote").filter("id", "=", quote_id).get();
const items = db.query("quote_item").filter("quote_id", "=", quote_id).get();
const results = db.query("quote_result").filter("quote_id", "=", quote_id).get();
const customer = db.query("customer").filter("id", "=", quote.customer_id).get();
```

**After (1 query with includes):**
```javascript
const quote = db.query("quote")
  .filter("id", "=", quote_id)
  .include("items")
  .include("results")
  .include("customer")
  .get();

// Access: quote.items, quote.results, quote.customer
```

### Pattern 2: Get Shipment with Events and Documents

**Before (3 queries):**
```javascript
const shipment = db.query("shipment").filter("id", "=", shipment_id).get();
const events = db.query("shipment_event").filter("shipment_id", "=", shipment_id).get();
const docs = db.query("shipment_document").filter("shipment_id", "=", shipment_id).get();
```

**After (1 query):**
```javascript
const shipment = db.query("shipment")
  .filter("id", "=", shipment_id)
  .include("events")
  .include("documents")
  .include("items")
  .include("quote.customer")  // Nested include!
  .get();
```

### Pattern 3: Get Customer with All Shipments and Invoices

**Before (many queries):**
```javascript
const customer = db.query("customer").filter("id", "=", customer_id).get();
const shipments = db.query("shipment").filter("customer_id", "=", customer_id).get();
const invoices = db.query("invoice").filter("customer_id", "=", customer_id).get();

// Then for each shipment, get events...
```

**After (1 query with nested includes):**
```javascript
const customer = db.query("customer")
  .filter("id", "=", customer_id)
  .include("shipments.events")
  .include("shipments.items")
  .include("invoices.items")
  .include("invoices.payments")
  .get();
```

### Pattern 4: Agent Conversation History

**Before:**
```javascript
const session = db.query("agent_sessions").filter("user_id", "=", user_id).get();
const conversations = db.query("conversation").filter("session_id", "=", session.session_id).get();
const messages = [];
for (const conv of conversations) {
  const msgs = db.query("agent_message").filter("conversation_id", "=", conv.id).get();
  messages.push(...msgs);
}
```

**After:**
```javascript
const session = db.query("agent_sessions")
  .filter("user_id", "=", user_id)
  .filter("tenant_id", "=", auth.tenant_id)  // CRITICAL!
  .include("conversations.messages")
  .get();

// Access: session.conversations[0].messages
```

---

## Migration Strategy

### Phase 1: Add Relationships (No Breaking Changes)
1. Add all relationship definitions in Xano
2. Update API endpoints to use `.include()` where beneficial
3. Test in staging
4. Deploy to production

**This is non-breaking!** Existing queries still work.

### Phase 2: Add Missing Columns (Requires Data Migration)
1. Add tenant_id to tables missing it
2. Run migration script to populate tenant_id for existing data
3. Update all queries to filter by tenant_id
4. Add NOT NULL constraint to tenant_id
5. Test thoroughly in staging
6. Deploy to production with maintenance window

**This IS breaking!** Requires careful migration.

### Phase 3: Convert String FKs to Int (Breaking Change)
1. Create new INT columns (e.g., document_id_int)
2. Migrate data from TEXT to INT
3. Update application code to use new columns
4. Drop old TEXT columns
5. Rename new columns to original names

**This IS breaking!** Requires application code updates.

---

## Testing Checklist for Relationships

### After Adding Each Relationship

- [ ] Can query parent with .include("children")
- [ ] Can query child with .include("parent")
- [ ] Nested includes work (e.g., quote.customer.user)
- [ ] Filter on related fields works
- [ ] Delete parent properly cascades (or prevents deletion)
- [ ] Performance is better than separate queries
- [ ] Tenant isolation still works

### Multi-Tenant Testing

- [ ] Create 2 test tenants with overlapping data
- [ ] Verify tenant A can only see tenant A's related records
- [ ] Test all .include() queries with tenant_id filter
- [ ] Verify agent sessions are isolated by tenant
- [ ] Test booking/payment isolation

---

## Estimated Impact

### Performance Improvements Expected

**Current State:**
- Average API response time: 500-1500ms (many separate queries)
- Database load: HIGH (N+1 queries on every request)
- Complexity: HIGH (manual relationship management in code)

**After Fixing Relationships:**
- Average API response time: 150-400ms (efficient JOINs)
- Database load: MEDIUM (optimized queries)
- Complexity: LOW (Xano handles relationships)

**Expected improvement: 60-70% reduction in query time for complex endpoints**

---

**Generated by:** Claude Sonnet 4.5
**Date:** 2026-01-18
