# STG CFS Tracking System - Comprehensive Review & Action Plan

**Date**: 2026-01-17
**Workspace**: Freight Flow Ai (ID: 1)
**Customer Code**: 5858L (Einstein/Amass)
**STG API**: https://prodapi.stgusa.com/validation

---

## Executive Summary

This document provides a comprehensive comparison between your **existing STG implementation** and the **blueprint for CFS Tracking + LFD Monitor**, along with a prioritized action plan to align them.

**Key Findings**:
- ✅ **Strong Foundation**: You have excellent base tables and sync logic
- ⚠️ **Gaps**: Missing event logging, task management, and frontend APIs
- 🎯 **Alignment**: ~60% complete vs. blueprint specification

---

## Current State Analysis

### Tables (Database Schema)

#### ✅ What You Have (GOOD!)

| Table | Status | Blueprint Match | Notes |
|-------|--------|-----------------|-------|
| `stg_container_arrival` | ✅ Excellent | 95% | Matches `stg_container` in blueprint; has lifecycle tracking, LFD fields, alert status |
| `stg_milestone_event` | ✅ Good | 80% | Event tracking exists but not used for audit trail |
| `stg_alert` | ✅ Excellent | 100% | Complete alert system with severity, status, notification tracking |
| `stg_location` | ✅ Good | N/A | STG facility/CFS locations with geocoding |
| `stg_facility_fees` | ✅ Bonus | N/A | Fee calculation data |

#### ❌ What's Missing (NEEDED!)

| Table | Blueprint Name | Purpose | Priority |
|-------|----------------|---------|----------|
| **Event Log** | `stg_container_event` | Audit trail: every sync, status change, LFD update | HIGH |
| **Task Queue** | `stg_task` | Ops follow-ups: CALL_CFS, PAY_CHARGES, SCHEDULE_PICKUP, RESOLVE_HOLD | HIGH |
| **Notification Log** | `stg_notification_log` | Dedupe sent alerts (WhatsApp/Email/Telegram) | MEDIUM |

**Schema Comparison**:

```diff
BLUEPRINT                           YOUR IMPLEMENTATION
+ stg_container                    ✅ stg_container_arrival (almost identical!)
+ stg_container_event              ❌ Missing (need to create)
+ stg_task                         ❌ Missing (need to create)
+ stg_shipment (optional HBL)      ⚠️  house_bill_number table exists (different structure)
+ stg_notification_log             ❌ Missing (need to create)
```

---

### Functions & Business Logic

#### ✅ What You Have

| Function | Location | Blueprint Match | Notes |
|----------|----------|-----------------|-------|
| Container sync logic | `tasks/sync_stg_containers.xs` | 80% | Strong sync from STG API, lifecycle detection, LFD calc |
| Alert generation | `functions/stg/generate_stg_alerts.xs` | 70% | Creates alerts in `stg_alert` table |
| Free time calculator | `functions/stg/calculate_free_time_status.xs` | 90% | Computes days-to-LFD, alert status |
| Lifecycle processor | `functions/stg/process_container_lifecycle.xs` | 75% | Stage detection logic |

#### ❌ What's Missing

| Function (Blueprint) | Purpose | Priority |
|----------------------|---------|----------|
| `stg/list_containers` | Wrapper to fetch from STG API with customer/CFS params | HIGH |
| `stg/get_container_detail` | Fetch `/container/{number}` detail + enrich | HIGH |
| `lfd/compute_status` | Standalone LFD status calculator (OK/WARNING/CRITICAL/OVERDUE/CLOSED) | MEDIUM (exists inline) |
| `stg/sync_last_60_arrivals` | **Main sync engine** with rate limiting, error isolation, upsert logic | HIGH (upgrade current sync) |
| `tasks/upsert_from_container` | Auto-create tasks (URGENT_RECOVERY, SCHEDULE_PICKUP, RESOLVE_HOLD) based on rules | HIGH |
| `notify/send_lfd_alert` | Dedupe + send WhatsApp/Telegram/Email alerts | MEDIUM |

**Key Gap**: **Task creation automation** - your sync doesn't auto-generate follow-up tasks for ops team.

---

### Scheduled Tasks

#### ✅ What You Have

| Task | Schedule | Blueprint Match | Notes |
|------|----------|-----------------|-------|
| `sync_stg_containers` | Every 4 hours | ✅ Matches! | Runs on 4-hour interval (14400s) starting 2026-01-01 |

**Current Logic**:
1. Loop through `stg_location` (all active CFS stations)
2. Call `/allcontainerswcfs/{customerCode}/{cfsCode}` for each
3. Upsert into `stg_container_arrival`
4. Calculate lifecycle stage + LFD status inline
5. Generate alerts via `generate_stg_alerts` function

**Blueprint Requirements** ✅ vs. Your Implementation:

| Requirement | Status | Notes |
|-------------|--------|-------|
| Pull last 60 arrivals | ⚠️ Partial | You pull ALL containers for each CFS (not filtered to 60) |
| Sort by arrival date (ata/availableAtPier/vesselETA desc) | ❌ No | No sorting or limiting to 60 |
| Upsert container data | ✅ Yes | Good upsert logic |
| Fetch detail if needed | ❌ No | You don't call `/container/{number}` for missing fields |
| Compute LFD status | ✅ Yes | Inline calculation works |
| Write event log on changes | ❌ No | No `stg_container_event` writes |
| Create tasks based on rules | ❌ No | No task automation |
| Send dedupe alerts | ⚠️ Partial | Alerts created in DB, but no dedupe log for sent notifications |

---

### API Endpoints (Frontend Layer)

#### ✅ What You Have

| API Group | Endpoints | Blueprint Match |
|-----------|-----------|-----------------|
| `stg_operations` | `track_single_POST` | 10% (very basic) |
| `stg_arrival_tracking_api_group` | Unknown (need to check) | ? |
| `stg_availabilty` | External STG API wrapper | N/A (backend integration) |

#### ❌ What's Missing (CRITICAL for Dashboard!)

| Endpoint (Blueprint) | Purpose | HTTP Method | Priority |
|----------------------|---------|-------------|----------|
| `/cfs/containers` | Dashboard list with filters (status, location, q, limit, offset) | GET | CRITICAL |
| `/cfs/containers/{container_number}` | Container detail page | GET | CRITICAL |
| `/cfs/containers/{container_number}/refresh` | Manual sync/refresh for ops | POST | HIGH |
| `/cfs/tasks` | Task queue (status, priority filters) | GET | HIGH |
| `/cfs/tasks/{task_id}` | Update task (status, assigned_to, notes) | PATCH | HIGH |
| `/cfs/watch` | Add container to watchlist | POST | MEDIUM |

**Current State**: You have backend sync + alerts, but **NO clean frontend API layer** for a dashboard UI.

---

## Blueprint Alignment Analysis

### Data Model: 85% Complete ✅

| Component | Blueprint | Your Implementation | Gap |
|-----------|-----------|---------------------|-----|
| **Core container tracking** | `stg_container` | ✅ `stg_container_arrival` (excellent!) | None |
| **Event audit trail** | `stg_container_event` | ❌ Missing | Need to create |
| **Task/ops queue** | `stg_task` | ❌ Missing | Need to create |
| **Alert system** | Not in blueprint | ✅ `stg_alert` (bonus!) | You're ahead! |
| **Notification dedupe** | `stg_notification_log` | ❌ Missing | Need to create |

### Sync Engine: 70% Complete ⚠️

| Component | Blueprint | Your Implementation | Gap |
|-----------|-----------|---------------------|-----|
| **4-hour schedule** | ✅ Required | ✅ Implemented | None |
| **Multi-CFS support** | ✅ Required | ✅ Loop through locations | None |
| **Pull from STG API** | ✅ `/allcontainerswcfs` | ✅ Correct endpoint | None |
| **Last 60 arrivals filter** | ✅ Sort + limit 60 | ❌ Pull ALL containers | Need sorting logic |
| **Upsert logic** | ✅ Required | ✅ Good implementation | None |
| **Detail enrichment** | ✅ Call `/container/{number}` | ❌ Not implemented | Need detail fetch |
| **LFD calculation** | ✅ Required | ✅ Inline logic works | None |
| **Event logging** | ✅ Write to `stg_container_event` | ❌ No event writes | Need to add |
| **Task creation** | ✅ Auto-generate tasks | ❌ No task automation | High priority gap |
| **Rate limiting** | ✅ Sleep 100-300ms | ❌ No throttling | Could hit rate limits |
| **Error isolation** | ✅ Try/catch per container | ✅ Good try/catch | None |

### Frontend APIs: 15% Complete ❌

| Component | Blueprint | Your Implementation | Gap |
|-----------|-----------|---------------------|-----|
| **Dashboard list API** | ✅ `/cfs/containers` with filters | ❌ Missing | Critical |
| **Container detail API** | ✅ `/cfs/containers/{number}` | ⚠️ Basic `track_single_POST` | Needs upgrade |
| **Manual refresh API** | ✅ POST `/cfs/containers/{number}/refresh` | ❌ Missing | High priority |
| **Task queue API** | ✅ GET `/cfs/tasks` | ❌ Missing | High priority |
| **Task update API** | ✅ PATCH `/cfs/tasks/{id}` | ❌ Missing | High priority |
| **Watchlist API** | ✅ POST `/cfs/watch` | ❌ Missing | Medium priority |

---

## Action Plan (Prioritized)

### Phase 1: Fix Critical Gaps (Days 1-2)

#### 1.1 Create Missing Tables

**File**: `tables/stg_container_event.xs`

```xs
// Append-only event log for container lifecycle audit trail
table stg_container_event {
  auth = false

  schema {
    int id
    int stg_container_arrival_id { table = "stg_container_arrival" }
    text container_number filters=trim
    enum event_type {
      values = [
        "SYNC"
        "LFD_STATUS_CHANGED"
        "LIFECYCLE_CHANGED"
        "OUTGATED"
        "STRIPPED"
        "HOLD_ADDED"
        "HOLD_REMOVED"
        "ALERT_TRIGGERED"
        "TASK_CREATED"
        "MANUAL_REFRESH"
      ]
    }
    timestamp event_at?=now
    json payload?  // Old/new values, change details
    json diff?     // Specific field changes
    int user_id? { table = "user" }
    timestamp created_at?=now
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "btree", field: [{name: "stg_container_arrival_id", op: "asc"}]}
    {type: "btree", field: [{name: "container_number", op: "asc"}]}
    {type: "btree", field: [{name: "event_type", op: "asc"}]}
    {type: "btree", field: [{name: "event_at", op: "desc"}]}
  ]
}
```

**File**: `tables/stg_task.xs`

```xs
// Operations task queue for STG container follow-ups
table stg_task {
  auth = false

  schema {
    int id
    int stg_container_arrival_id? { table = "stg_container_arrival" }
    text container_number? filters=trim
    enum task_type {
      values = [
        "CALL_CFS"
        "PAY_CHARGES"
        "SCHEDULE_PICKUP"
        "DOCS_MISSING"
        "CUSTOMS_HOLD"
        "FREIGHT_HOLD"
        "URGENT_RECOVERY"
        "BOOK_TRUCKER"
        "RESOLVE_HOLD"
        "OTHER"
      ]
    }
    int priority  // 1-5 (5 = most urgent)
    enum status {
      values = ["OPEN", "IN_PROGRESS", "DONE", "CANCELLED"]
    }
    timestamp due_at?
    int assigned_to? { table = "user" }
    text notes?
    text resolution_note?
    timestamp created_at?=now
    timestamp updated_at?
    timestamp completed_at?
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "btree", field: [{name: "stg_container_arrival_id", op: "asc"}]}
    {type: "btree", field: [{name: "task_type", op: "asc"}]}
    {type: "btree", field: [{name: "status", op: "asc"}]}
    {type: "btree", field: [{name: "priority", op: "desc"}]}
    {type: "btree", field: [{name: "due_at", op: "asc"}]}
  ]
}
```

**File**: `tables/stg_notification_log.xs`

```xs
// Dedupe log for sent notifications (prevent spam)
table stg_notification_log {
  auth = false

  schema {
    int id
    int stg_container_arrival_id { table = "stg_container_arrival" }
    text container_number filters=trim
    enum notification_type {
      values = ["EMAIL", "WHATSAPP", "TELEGRAM", "SMS"]
    }
    text recipient
    enum alert_level {
      values = ["INFO", "WARNING", "CRITICAL", "URGENT"]
    }
    text subject?
    text message_body?
    bool sent_successfully
    text error_message?
    // Dedupe key: containerNumber + lfd_status + date
    text dedupe_key filters=trim  // e.g., "CONTAINER123_CRITICAL_2026-01-17"
    timestamp sent_at?=now
    timestamp created_at?=now
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "btree|unique", field: [{name: "dedupe_key", op: "asc"}]}
    {type: "btree", field: [{name: "container_number", op: "asc"}]}
    {type: "btree", field: [{name: "sent_at", op: "desc"}]}
  ]
}
```

**Action**: Create these 3 tables in Xano or as `.xs` files

---

#### 1.2 Upgrade Sync Task to Match Blueprint

**File**: `tasks/sync_stg_containers_v2.xs` (or update existing)

**Key Changes**:

1. **Add "Last 60 arrivals" logic**:
   - After fetching containers from STG, sort by `ata` (or `availableAtPier` or `vesselETA`) descending
   - Take only top 60

2. **Add event logging**:
   - Before updating container, store old values
   - After update, compare old vs. new
   - If `lifecycle_stage` or `alert_status` changed → write to `stg_container_event`

3. **Add task creation**:
   - After upsert, check rules:
     - If `alert_status == "OVERDUE"` → create task `URGENT_RECOVERY` (priority 5, due now)
     - If `alert_status == "CRITICAL"` → create task `SCHEDULE_PICKUP` (priority 4, due today)
     - If container has holds (from `cfsLotDetails`) → create task `RESOLVE_HOLD`

4. **Add rate limiting**:
   - Add `sleep.milliseconds` for 200ms between container detail calls

**Pseudo-code addition**:

```xs
// After upsert...
conditional {
  if ($old_lifecycle_stage != $new_lifecycle_stage || $old_alert_status != $new_alert_status) {
    db.add stg_container_event {
      data = {
        stg_container_arrival_id: $container_id
        container_number: $container.containerNumber
        event_type: "LFD_STATUS_CHANGED"
        payload: {old: $old_alert_status, new: $new_alert_status}
        event_at: now
      }
    }
  }
}

// Task creation
conditional {
  if ($alert_status == "OVERDUE") {
    db.add stg_task {
      data = {
        stg_container_arrival_id: $container_id
        container_number: $container.containerNumber
        task_type: "URGENT_RECOVERY"
        priority: 5
        status: "OPEN"
        due_at: now
        notes: "LFD exceeded - immediate action required"
      }
    }
  }
}
```

---

#### 1.3 Create Frontend Dashboard APIs

**API Group**: `cfs_dashboard` (new)

**File**: `apis/cfs_dashboard/api_group.xs`

```xs
api_group "cfs_dashboard" {
  name = "CFS Container Dashboard API"
  base_url = "/cfs"
  description = "Clean frontend API for STG container tracking dashboard"
}
```

**Endpoint 1**: `GET /cfs/containers` - Dashboard List

**File**: `apis/cfs_dashboard/containers_GET.xs`

```xs
// Dashboard: list containers with filters
api "GET /containers" {
  inputs {
    text status?  // OK, WARNING, CRITICAL, OVERDUE, CLOSED
    text location?
    text cfs_code?
    text q?  // Search: container number, master bill, customer ref
    int limit?=60
    int offset?=0
  }

  stack {
    var $where_conditions { value = [] }

    conditional {
      if ($inputs.status) {
        array.push $where_conditions { value = ($db.stg_container_arrival.alert_status == $inputs.status) }
      }
      if ($inputs.cfs_code) {
        array.push $where_conditions { value = ($db.stg_container_arrival.cfs_code == $inputs.cfs_code) }
      }
      if ($inputs.q) {
        array.push $where_conditions {
          value = (
            ($db.stg_container_arrival.container_number|contains:$inputs.q) ||
            ($db.stg_container_arrival.master_bill_number|contains:$inputs.q) ||
            ($db.stg_container_arrival.customer_reference|contains:$inputs.q)
          )
        }
      }
    }

    db.query stg_container_arrival {
      where = $where_conditions
      sort = [{field: "ata", order: "desc"}]
      limit = $inputs.limit
      offset = $inputs.offset
      return = {type: "list"}
    } as $containers

    response.json {
      status_code = 200
      data = {
        containers: $containers
        total: $containers|count
        limit: $inputs.limit
        offset: $inputs.offset
      }
    }
  }
}
```

**Endpoint 2**: `GET /cfs/containers/{container_number}` - Detail Page

```xs
api "GET /containers/:container_number" {
  inputs {
    text container_number
  }

  stack {
    db.query stg_container_arrival {
      where = $db.stg_container_arrival.container_number == $inputs.container_number
      return = {type: "single"}
    } as $container

    conditional {
      if (!$container) {
        response.json {
          status_code = 404
          error = "Container not found"
        }
      }
    }

    // Get events timeline
    db.query stg_container_event {
      where = $db.stg_container_event.stg_container_arrival_id == $container.id
      sort = [{field: "event_at", order: "desc"}]
      limit = 50
    } as $events

    // Get open tasks
    db.query stg_task {
      where = $db.stg_task.stg_container_arrival_id == $container.id && $db.stg_task.status != "DONE"
      sort = [{field: "priority", order: "desc"}]
    } as $tasks

    response.json {
      status_code = 200
      data = {
        container: $container
        events: $events
        tasks: $tasks
      }
    }
  }
}
```

**Endpoint 3**: `POST /cfs/containers/{container_number}/refresh` - Manual Sync

```xs
api "POST /containers/:container_number/refresh" {
  inputs {
    text container_number
  }

  stack {
    // Fetch from STG API
    api.request {
      url = "https://prodapi.stgusa.com/validation/container/" & $inputs.container_number & "?custCode=5858L"
      method = "GET"
      headers = {"STG-VALIDATION-API-KEY": $env.STG_API_KEY}
    } as $stg_response

    conditional {
      if ($stg_response.status_code != 200) {
        response.json {
          status_code = $stg_response.status_code
          error = "STG API error"
        }
      }
    }

    // Upsert logic (same as sync task)...
    // Log event
    db.add stg_container_event {
      data = {
        container_number: $inputs.container_number
        event_type: "MANUAL_REFRESH"
        event_at: now
      }
    }

    response.json {
      status_code = 200
      message = "Container refreshed successfully"
    }
  }
}
```

**Endpoint 4**: `GET /cfs/tasks` - Task Queue

```xs
api "GET /tasks" {
  inputs {
    text status?=OPEN
    int priority_min?
  }

  stack {
    var $where { value = ($db.stg_task.status == $inputs.status) }

    conditional {
      if ($inputs.priority_min) {
        var.update $where { value = ($where && $db.stg_task.priority >= $inputs.priority_min) }
      }
    }

    db.query stg_task {
      where = $where
      sort = [{field: "priority", order: "desc"}, {field: "due_at", order: "asc"}]
    } as $tasks

    response.json {
      status_code = 200
      data = {tasks: $tasks}
    }
  }
}
```

**Endpoint 5**: `PATCH /cfs/tasks/{task_id}` - Update Task

```xs
api "PATCH /tasks/:task_id" {
  inputs {
    int task_id
    text status?
    int assigned_to?
    text notes?
    text resolution_note?
  }

  stack {
    var $update_data { value = {updated_at: now} }

    conditional {
      if ($inputs.status) { var.update $update_data.status { value = $inputs.status } }
      if ($inputs.assigned_to) { var.update $update_data.assigned_to { value = $inputs.assigned_to } }
      if ($inputs.notes) { var.update $update_data.notes { value = $inputs.notes } }
      if ($inputs.resolution_note) { var.update $update_data.resolution_note { value = $inputs.resolution_note } }
      if ($inputs.status == "DONE") { var.update $update_data.completed_at { value = now } }
    }

    db.patch stg_task {
      field_name = "id"
      field_value = $inputs.task_id
      data = $update_data
    } as $updated_task

    response.json {
      status_code = 200
      data = $updated_task
    }
  }
}
```

---

### Phase 2: Enhancements (Days 3-4)

#### 2.1 Add Container Detail Enrichment

**New Function**: `functions/stg/get_container_detail.xs`

- Calls `GET /validation/container/{containerNumber}?custCode=5858L`
- Returns full `ContainerDetails` + `cfsLotDetails[]`
- Used by sync task when fields are missing or stale

#### 2.2 Add Notification Dedupe Logic

**New Function**: `functions/notify/send_lfd_alert.xs`

- Input: `container_number`, `alert_level`, `recipient`
- Generate `dedupe_key`: `{container_number}_{alert_level}_{date(now)}`
- Check `stg_notification_log` for existing dedupe_key
- If not sent today → send WhatsApp/Email/Telegram + log to `stg_notification_log`
- If already sent → skip (prevents spam)

#### 2.3 Add "Last 60 Arrivals" Smart Logic

**Upgrade**: `tasks/sync_stg_containers.xs`

After fetching all containers from STG:

```xs
// Sort by arrival date priority
var $sorted_containers {
  value = $containers
    |array_sort:{ field: "ata", order: "desc" }
    |array_filter:{ limit: 60 }
}
```

Or more sophisticated:

```xs
// Use best available arrival date
foreach ($containers as $container) {
  var $arrival_date {
    value = $container.ata || $container.availableAtPier || $container.vesselETA
  }
  var.update $container.sort_key { value = $arrival_date }
}

var $sorted_containers {
  value = $containers|array_sort:{ field: "sort_key", order: "desc" }|array_slice:{ limit: 60 }
}
```

---

### Phase 3: Optional Enhancements (Days 5+)

#### 3.1 Add Shipment-Level Tracking (HBL/AMS/JobLot)

If you want to track **house bills** (HBL) and **job lots** separately from containers:

- Normalize `cfsLotDetails[]` into a separate `stg_shipment` table
- Call `/validation/status/{jobLotNumber}` for each lot
- Track `cargoOnHold`, `customsReleaseFlag`, `freeTimeExpiresDate` at lot level

#### 3.2 Add Watchlist API

**Endpoint**: `POST /cfs/watch`

- Allows ops team to manually add a container by number
- Fetches from STG immediately
- Adds to `stg_container_arrival` + starts tracking

#### 3.3 Add Performance Monitoring

- Log sync duration, containers processed, API errors
- Create dashboard for sync health (success rate, avg sync time)

---

## Implementation Priority Matrix

| Priority | Component | Effort | Impact | Phase |
|----------|-----------|--------|--------|-------|
| 🔴 P0 | Create `stg_container_event` table | Low | High | 1 |
| 🔴 P0 | Create `stg_task` table | Low | High | 1 |
| 🔴 P0 | Create `stg_notification_log` table | Low | Medium | 1 |
| 🔴 P0 | Frontend API: `GET /cfs/containers` | Medium | Critical | 1 |
| 🔴 P0 | Frontend API: `GET /cfs/containers/{number}` | Medium | Critical | 1 |
| 🟡 P1 | Upgrade sync task with event logging | Medium | High | 1 |
| 🟡 P1 | Add task creation automation | Medium | High | 1 |
| 🟡 P1 | Frontend API: `POST /cfs/containers/{number}/refresh` | Low | High | 1 |
| 🟡 P1 | Frontend API: `GET /cfs/tasks` | Low | High | 1 |
| 🟡 P1 | Frontend API: `PATCH /cfs/tasks/{id}` | Low | High | 1 |
| 🟢 P2 | Add "last 60 arrivals" sorting | Low | Medium | 2 |
| 🟢 P2 | Create `get_container_detail` function | Medium | Medium | 2 |
| 🟢 P2 | Add notification dedupe logic | Medium | Medium | 2 |
| 🟢 P2 | Add rate limiting (200ms sleep) | Low | Low | 2 |
| ⚪ P3 | Watchlist API | Low | Low | 3 |
| ⚪ P3 | Shipment-level tracking (HBL) | High | Low | 3 |

---

## Testing Checklist

After Phase 1 implementation:

- [ ] Sync task runs every 4 hours
- [ ] Containers are upserted correctly
- [ ] `stg_container_event` logs status changes
- [ ] `stg_task` records are auto-created for CRITICAL/OVERDUE
- [ ] `GET /cfs/containers` returns filterable list
- [ ] `GET /cfs/containers/{number}` returns detail + events + tasks
- [ ] `POST /cfs/containers/{number}/refresh` manually syncs from STG
- [ ] `GET /cfs/tasks` returns open tasks sorted by priority
- [ ] `PATCH /cfs/tasks/{id}` updates task status

---

## Next Steps

1. **Review this document** with your team
2. **Confirm priorities**: Do you agree with Phase 1 focus?
3. **Workspace confirmation**: Shall I proceed to create the missing tables in Workspace ID 1?
4. **Customer code**: Confirm if `5858L` is correct for Einstein/Amass, or if you need multi-customer support

Once confirmed, I can:
- Generate the 3 new table `.xs` files
- Upgrade the sync task with event logging + task creation
- Create the 5 frontend API endpoints
- Test end-to-end

**Estimated Timeline**:
- **Phase 1**: 1-2 days (critical gaps)
- **Phase 2**: 1-2 days (enhancements)
- **Phase 3**: 2-3 days (optional features)

---

## Summary: What to Do

### Immediate Actions (Today)

1. **Create 3 tables** (`stg_container_event`, `stg_task`, `stg_notification_log`)
2. **Create API group** `cfs_dashboard` with 5 endpoints
3. **Upgrade sync task** to log events + create tasks

### This Week

4. Add "last 60 arrivals" sorting
5. Add notification dedupe function
6. Test dashboard API with frontend

### Optional (Next Week)

7. Add watchlist API
8. Add shipment-level (HBL) tracking
9. Performance monitoring dashboard

---

**Status**: Ready to proceed with Phase 1 implementation once you confirm!

Let me know if you want me to:
- **A)** Generate all the code files now
- **B)** Start with just the 3 tables
- **C)** Discuss/adjust the blueprint first
