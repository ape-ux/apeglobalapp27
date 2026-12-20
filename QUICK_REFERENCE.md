# FreightFlow Pro Database - Quick Reference Guide

## Critical Issues at a Glance

### CRITICAL: 37 Tables Missing tenant_id

```
AGENT SYSTEM (8 tables - AI data could leak!)
├── agent_handoffs
├── agent_message
├── agent_run
├── agent_sessions
├── agent_step
├── agent_tasks
├── agent_tool_call
└── agent_user

BOOKING SYSTEM (8 tables - booking/payment data could leak!)
├── bookings
├── booking_cargo
├── booking_documents
├── booking_events
├── booking_parties
├── booking_payments  ← FINANCIAL DATA!
├── booking_sequences
└── chr_order, chr_quote

INVOICE DETAILS (3 tables)
├── invoice_item
├── invoice_email
└── invoice_status_history

COMMUNICATIONS (4 tables)
├── message
├── support_ticket
├── chat_conversation
└── chat_message

OTHER (14 tables)
├── shipment_location
├── shipment_workflow_log
├── house_bill_number
├── customer_staff
├── quote_item
└── ... 9 more
```

---

## Tables by Priority for tenant_id Fix

### Priority 0 (Week 1 - DO NOT DELAY!)
| Table | Risk | Why Critical |
|-------|------|--------------|
| agent_message | CRITICAL | AI conversations leak |
| agent_sessions | CRITICAL | Session data shared |
| bookings | CRITICAL | Booking records leak |
| booking_payments | CRITICAL | Payment data leak |
| invoice_item | HIGH | Invoice details leak |
| message | HIGH | Internal messages leak |
| support_ticket | HIGH | Support tickets leak |

### Priority 1 (Week 2)
| Table | Risk | Why Important |
|-------|------|---------------|
| agent_run, agent_step | HIGH | Agent execution logs |
| booking_cargo, booking_documents | HIGH | Booking details |
| chat_conversation, chat_message | MEDIUM | Chat history |
| invoice_email, invoice_status_history | MEDIUM | Invoice tracking |

### Priority 2 (Week 3)
| Table | Risk | Why Needed |
|-------|------|------------|
| shipment_location | MEDIUM | Location history |
| shipment_workflow_log | MEDIUM | Workflow logs |
| customer_staff | LOW | Staff assignments |
| stg_notification_log | LOW | STG notifications |

---

## Critical Foreign Keys Missing

### Core Freight Flow (MUST FIX FIRST)

```
quote (id: int)
  |
  ├─→ quote_item.quote_id [NO FK!]
  ├─→ quote_result.quote_id [NO FK!]
  ├─→ bookings.quote_id [NO FK!]
  └─→ shipment.quote_id [NO FK!]

shipment (id: int)
  |
  ├─→ shipment_event.shipment_id [NO FK!]
  ├─→ shipment_item.shipment_id [NO FK!]
  ├─→ shipment_document.shipment_id [NO FK!]
  ├─→ invoice.shipment_id [NO FK!]
  └─→ warehouse_receipt.shipment_id [NO FK!]

invoice (id: int)
  |
  ├─→ invoice_item.invoice_id [NO FK!]
  ├─→ invoice_email.invoice_id [NO FK!]
  ├─→ payment.invoice_id [NO FK!]
  └─→ invoice_status_history.invoice_id [NO FK!]
```

### Agent Flow (HIGH PRIORITY)

```
agent_run (id: int)
  |
  ├─→ agent_step.run_id [NO FK!]
  ├─→ agent_handoffs.from_run_id [NO FK!]
  └─→ agent_tasks.run_id [NO FK!]

conversation (id: int)
  |
  └─→ agent_message.conversation_id [NO FK!]
```

---

## Common Query Fixes Needed

### Pattern 1: Add tenant_id Filter (ALL QUERIES!)

**BEFORE (INSECURE):**
```javascript
const shipments = db.query("shipment")
  .filter("customer_id", "=", customer_id)
  .get();
```

**AFTER (SECURE):**
```javascript
const shipments = db.query("shipment")
  .filter("tenant_id", "=", auth.tenant_id)  // ← ADD THIS FIRST!
  .filter("customer_id", "=", customer_id)
  .get();
```

### Pattern 2: Use Relationships Instead of Multiple Queries

**BEFORE (SLOW - N+1 queries):**
```javascript
const quote = db.query("quote").filter("id", "=", quote_id).get();
const items = db.query("quote_item").filter("quote_id", "=", quote_id).get();
const results = db.query("quote_result").filter("quote_id", "=", quote_id).get();
```

**AFTER (FAST - 1 query with JOINs):**
```javascript
const quote = db.query("quote")
  .filter("tenant_id", "=", auth.tenant_id)  // ← ALWAYS FIRST!
  .filter("id", "=", quote_id)
  .include("items")      // ← Relationship!
  .include("results")    // ← Relationship!
  .include("customer")   // ← Relationship!
  .get();
```

---

## Migration Checklist

### Pre-Migration
- [ ] Full database backup created and verified
- [ ] Staging environment ready
- [ ] All migration scripts tested in staging
- [ ] API endpoint updates prepared
- [ ] Rollback plan documented
- [ ] Team on standby

### Week 1: Agent Tables
- [ ] agent_handoffs
- [ ] agent_message
- [ ] agent_run
- [ ] agent_sessions
- [ ] agent_step
- [ ] agent_tasks
- [ ] agent_tool_call
- [ ] agent_user

### Week 1: Booking Tables
- [ ] bookings
- [ ] booking_cargo
- [ ] booking_documents
- [ ] booking_events
- [ ] booking_parties
- [ ] booking_payments
- [ ] booking_sequences

### Week 1: Invoice Tables
- [ ] invoice_item
- [ ] invoice_email
- [ ] invoice_status_history

### Week 1: Communication Tables
- [ ] message
- [ ] support_ticket
- [ ] chat_conversation
- [ ] chat_message

### Week 2+: Remaining Tables
- [ ] shipment_location
- [ ] shipment_workflow_log
- [ ] house_bill_number
- [ ] customer_staff
- [ ] quote_item
- [ ] (12 more tables...)

---

## Testing Quick Commands

### Test 1: Verify tenant_id Added
```javascript
// Check if tenant_id column exists
const schema = db.getTableSchema("agent_message");
const has_tenant = schema.columns.some(col => col.name === "tenant_id");

if (!has_tenant) {
  return { error: "tenant_id column missing!" };
}
```

### Test 2: Verify All Records Have tenant_id
```javascript
// Check for null tenant_id
const null_count = db.query("agent_message")
  .filter("tenant_id", "=", null)
  .count();

if (null_count > 0) {
  return { error: `${null_count} records missing tenant_id!` };
}
```

### Test 3: Test Cross-Tenant Isolation
```javascript
// Create test data for 2 tenants
const msg1 = db.insert("agent_message", {
  tenant_id: 100,
  content: "Tenant 1 message"
});

const msg2 = db.insert("agent_message", {
  tenant_id: 200,
  content: "Tenant 2 message"
});

// Try to access tenant 1's message from tenant 2 context
auth.tenant_id = 200;

const leaked = db.query("agent_message")
  .filter("tenant_id", "=", auth.tenant_id)
  .filter("id", "=", msg1.id)
  .get();

if (leaked.length > 0) {
  return { error: "TENANT ISOLATION FAILED!" };
}

return { success: true };
```

### Test 4: Performance Before/After
```javascript
// Before: Multiple queries
const start = Date.now();

const quote = db.query("quote").filter("id", "=", 123).get();
const items = db.query("quote_item").filter("quote_id", "=", 123).get();
const results = db.query("quote_result").filter("quote_id", "=", 123).get();

const time_before = Date.now() - start;

// After: Single query with relationships
const start2 = Date.now();

const quote2 = db.query("quote")
  .filter("id", "=", 123)
  .include("items")
  .include("results")
  .get();

const time_after = Date.now() - start2;

return {
  before: `${time_before}ms`,
  after: `${time_after}ms`,
  improvement: `${Math.round((time_before - time_after) / time_before * 100)}%`
};
```

---

## API Endpoint Audit Template

Use this to audit EVERY API endpoint:

```javascript
// 1. Check authentication
if (!auth || !auth.id) {
  return { error: "Unauthorized", code: 401 };
}

// 2. Get tenant_id from auth
const tenant_id = auth.tenant_id;

if (!tenant_id) {
  return { error: "No tenant context", code: 403 };
}

// 3. ALL queries must filter by tenant_id FIRST
const data = db.query("TABLE_NAME")
  .filter("tenant_id", "=", tenant_id)  // ← FIRST FILTER!
  .filter("other_field", "=", other_value)
  .get();

// 4. Return data
return data;
```

**Search for violations:**
```bash
# Find queries missing tenant_id filter
grep -r "db.query(" ./apis/ | grep -v "tenant_id"
```

---

## Xano Relationship Quick Add

### In Xano UI:

1. Go to child table (e.g., `quote_item`)
2. Add Column
3. Type: "Relationship"
4. Relationship type: `many-to-one`
5. Target table: `quote`
6. Foreign key: `quote_id`
7. Save

### Then use in queries:

```javascript
// Single include
const quote = db.query("quote")
  .filter("id", "=", quote_id)
  .include("items")  // ← Uses relationship
  .get();

// Multiple includes
const quote = db.query("quote")
  .filter("id", "=", quote_id)
  .include("items")
  .include("results")
  .include("customer")
  .get();

// Nested includes
const customer = db.query("customer")
  .filter("id", "=", customer_id)
  .include("quotes.items")        // ← Nested!
  .include("shipments.events")    // ← Nested!
  .get();
```

---

## Common Mistakes to Avoid

### Mistake 1: Trusting client-provided tenant_id
```javascript
// WRONG - client could send wrong tenant_id!
function bad_endpoint(params) {
  const tenant_id = params.tenant_id;  // ← DANGER!

  return db.query("shipment")
    .filter("tenant_id", "=", tenant_id)
    .get();
}

// RIGHT - always get from auth
function good_endpoint(params) {
  const tenant_id = auth.tenant_id;  // ← SAFE!

  return db.query("shipment")
    .filter("tenant_id", "=", tenant_id)
    .get();
}
```

### Mistake 2: Missing tenant_id in INSERT
```javascript
// WRONG - new record has no tenant_id!
db.insert("shipment", {
  customer_id: 123,
  status: "pending"
  // ← Missing tenant_id!
});

// RIGHT - always include tenant_id
db.insert("shipment", {
  tenant_id: auth.tenant_id,  // ← REQUIRED!
  customer_id: 123,
  status: "pending"
});
```

### Mistake 3: Using separate queries instead of relationships
```javascript
// WRONG - N+1 queries!
const shipments = db.query("shipment").get();

for (const shipment of shipments) {
  shipment.events = db.query("shipment_event")
    .filter("shipment_id", "=", shipment.id)
    .get();
}

// RIGHT - use relationships!
const shipments = db.query("shipment")
  .include("events")
  .get();
```

### Mistake 4: Forgetting to filter by tenant_id in aggregations
```javascript
// WRONG - counts across ALL tenants!
const total_shipments = db.query("shipment").count();

// RIGHT - count for this tenant only
const total_shipments = db.query("shipment")
  .filter("tenant_id", "=", auth.tenant_id)
  .count();
```

---

## Performance Targets

### Current State (BEFORE fixes)
- API response time: 500-1500ms
- Database queries per request: 5-15
- N+1 query problems: Everywhere
- Database load: HIGH

### Target State (AFTER fixes)
- API response time: 150-400ms ← 60-70% improvement
- Database queries per request: 1-3 ← 70% reduction
- N+1 query problems: Eliminated
- Database load: MEDIUM

---

## Key Files Reference

| File | Purpose | Use When |
|------|---------|----------|
| `ANALYSIS_SUMMARY.md` | Executive overview | Sharing with stakeholders |
| `database_analysis_report.md` | Full technical analysis | Deep dive into issues |
| `database_relationships_map.md` | Relationship diagrams | Implementing foreign keys |
| `tenant_isolation_migration_plan.md` | Step-by-step migration | Doing the actual migration |
| `QUICK_REFERENCE.md` (this file) | Quick lookup | Day-to-day development |

---

## Emergency Contacts

**If you discover a data leak in production:**

1. **IMMEDIATELY** put affected endpoints in maintenance mode
2. Review access logs for unauthorized access
3. Notify security team
4. Follow incident response plan
5. Escalate to management

**If migration fails:**

1. Stop deployment
2. Restore from backup
3. Review rollback plan in `tenant_isolation_migration_plan.md`
4. Conduct root cause analysis
5. Fix and retry in staging

---

## Success Checklist

After completing all migrations, verify:

- [ ] All 37 tables have tenant_id column (NOT NULL)
- [ ] All API endpoints filter by tenant_id
- [ ] Tenant isolation tests: 100% pass rate
- [ ] Cross-tenant access tests: 0 failures
- [ ] Top 20 relationships defined
- [ ] API response time < 400ms average
- [ ] No orphaned records in database
- [ ] All tables have created_at and updated_at
- [ ] Code review passed
- [ ] Security audit passed

---

**Last Updated:** 2026-01-18
**Version:** 1.0
**Status:** CRITICAL ISSUES IDENTIFIED - ACTION REQUIRED
