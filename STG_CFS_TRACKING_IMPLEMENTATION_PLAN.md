# STG CFS Tracking + LFD Monitor - Implementation Plan

## Executive Summary

Comprehensive CFS tracking system for STG USA network with:
- **Auto-sync every 4 hours** from STG Validation API
- **Focus on last 60 arriving containers**
- **Tasks + triggers** (alerts, follow-ups, ops queue)
- **Clean frontend endpoints** (dashboard + detail pages)
- **Clean backend sync engine** (STG API → DB → Alerts)

**Customer Code**: 5858L (Einstein/Amass)
**STG API Base**: `https://prodapi.stgusa.com/validation`
**API Key**: Stored in `$env.STG_VALIDATION_KEY`

---

## Current State Analysis

### ✅ What You Already Have (Good Foundation!)

#### Tables
1. **`stg_container_arrival`** (ID: 151) - Maps to blueprint's `stg_container`
   - ✅ All required fields present
   - ✅ Unique index on `container_number`
   - ✅ `alert_status` enum: OK, WARNING, CRITICAL, OVERDUE
   - ✅ `lifecycle_stage` enum tracking
   - ✅ `last_stg_sync`, `is_active` fields
   - ⚠️ **Needs**: `next_check_at`, `archived` fields

2. **`stg_milestone_event`** (ID: 152) - Maps to blueprint's `stg_container_event`
   - ✅ Event logging with timestamps
   - ✅ Links to container_arrival
   - ✅ Good for audit trail

3. **`stg_alert`** (ID: 150) - Alerts/notifications system
   - ✅ Comprehensive alert tracking
   - ✅ Email tracking, acknowledgment workflow
   - ✅ Maps to blueprint's notification needs

4. **`stg_location`** (ID: 26) - CFS facility data
   - ✅ Complete location details
   - ✅ `daily_storage_rate`, `free_time_days`
   - ✅ Geo coordinates for mapping

#### Functions (Existing)
- ✅ `stg/sync_containers` - Container sync logic
- ✅ `stg/monitor_lfd_and_create_alerts` - LFD monitoring
- ✅ `stg/sync_all` - Orchestrator
- ✅ `stg/extract_hbls_from_container` - HBL extraction
- ✅ `stg/calculate_lfd_status` - Status calculator

#### Tasks (Existing)
- ✅ Task #2: `stg_lfd_monitor_einstein` (every 4 hours)
- ✅ Task #3: `sync_stg_containers_12hr` (every 12 hours)
- ✅ Task #4: `get_stg_containers` (daily query)

### ❌ What's Missing (To Implement)

#### Tables
1. **`stg_task`** - Operations queue (NEW)
2. **`stg_notification_log`** - Dedupe tracking (NEW)
3. **Add fields to `stg_container_arrival`**:
   - `next_check_at` (datetime) - for priority follow-ups
   - `archived` (bool) - for cleanup

#### Functions (Missing per Blueprint)
1. `stg/list_containers` - Wrapper for STG list APIs
2. `stg/get_container_detail` - Wrapper for container detail
3. `lfd/compute_status` - Standalone LFD calculator
4. `stg/sync_last_60_arrivals` - **Main sync engine** (replaces current sync)
5. `tasks/upsert_from_container` - Task generator
6. `notify/send_lfd_alert` - Notification with dedupe

#### Frontend APIs (Missing)
1. `GET /cfs/containers` - Dashboard list
2. `GET /cfs/containers/{container_number}` - Detail page
3. `GET /cfs/tasks` - Operations queue
4. `PATCH /cfs/tasks/{task_id}` - Task updates
5. `POST /cfs/containers/{container_number}/refresh` - Manual sync
6. `POST /cfs/watch` - Add container to tracking

---

## Implementation Roadmap

### Phase 1: Database Schema Updates (Day 1)

#### 1.1 Add Missing Fields to `stg_container_arrival`
```sql
ALTER TABLE stg_container_arrival ADD COLUMN:
- next_check_at (timestamp, nullable, index)
- archived (bool, default: false)
```

#### 1.2 Create `stg_task` Table
```sql
CREATE TABLE stg_task (
  id INT PRIMARY KEY AUTO_INCREMENT,
  stg_container_arrival_id INT REFERENCES stg_container_arrival(id),
  container_number TEXT (indexed),
  task_type ENUM (
    'CALL_CFS', 'PAY_CHARGES', 'SCHEDULE_PICKUP',
    'DOCS_MISSING', 'CUSTOMS_HOLD', 'FREIGHT_HOLD',
    'URGENT_RECOVERY', 'BOOK_TRUCKER', 'RESOLVE_HOLD'
  ),
  priority INT (1-5),
  status ENUM ('OPEN', 'IN_PROGRESS', 'DONE', 'CANCELLED'),
  due_at TIMESTAMP,
  assigned_to INT NULLABLE REFERENCES user(id),
  notes TEXT,
  created_at TIMESTAMP DEFAULT now,
  updated_at TIMESTAMP,
  metadata JSON
)
INDEXES:
- container_number (btree)
- status (btree)
- priority (btree desc)
- due_at (btree)
- created_at (btree desc)
```

#### 1.3 Create `stg_notification_log` Table
```sql
CREATE TABLE stg_notification_log (
  id INT PRIMARY KEY AUTO_INCREMENT,
  dedupe_key TEXT UNIQUE (indexed), -- containerNumber + lfd_status + date
  stg_container_arrival_id INT REFERENCES stg_container_arrival(id),
  container_number TEXT,
  notification_type ENUM ('EMAIL', 'WHATSAPP', 'TELEGRAM', 'SMS'),
  lfd_status TEXT,
  sent_at TIMESTAMP DEFAULT now,
  recipient TEXT,
  metadata JSON
)
INDEXES:
- dedupe_key (unique btree)
- container_number (btree)
- sent_at (btree desc)
```

---

### Phase 2: Core Sync Engine Functions (Day 2-3)

#### 2.1 `stg/list_containers`
**Purpose**: Fetch container list from STG API

```xanoscript
function "stg/list_containers" {
  input {
    text customer_code
    text cfs_code?
  }

  stack {
    var $endpoint {
      value = "/allcontainers/" ~ $input.customer_code
    }

    conditional {
      if ($input.cfs_code != null && $input.cfs_code != "") {
        var.update $endpoint {
          value = "/allcontainerswcfs/" ~ $input.customer_code ~ "/" ~ $input.cfs_code
        }
      }
    }

    api.request {
      url = "https://prodapi.stgusa.com/validation" ~ $endpoint
      method = "GET"
      headers = []
        |push:"STG-VALIDATION-API-KEY: " ~ $env.STG_VALIDATION_KEY
      timeout = 60
    } as $response

    var $containers {
      value = $response.response.result|first_notnull:[]
    }
  }

  response = {
    success: true,
    count: $containers|count,
    containers: $containers
  }
}
```

#### 2.2 `lfd/compute_status`
**Purpose**: Calculate LFD status with clear rules

```xanoscript
function "lfd/compute_status" {
  input {
    text pier_lfd
    text outgated_date?
  }

  stack {
    var $lfd_status {
      value = "WARNING"
    }

    var $days_to_lfd {
      value = null
    }

    // Rule 1: If outgated, it's CLOSED
    conditional {
      if ($input.outgated_date != null && $input.outgated_date != "") {
        var.update $lfd_status {
          value = "CLOSED"
        }
      }

      // Rule 2: If no LFD date, WARNING
      elseif ($input.pier_lfd == null || $input.pier_lfd == "") {
        var.update $lfd_status {
          value = "WARNING"
        }
        var.update $days_to_lfd {
          value = 999
        }
      }

      // Rule 3: Calculate days difference
      else {
        api.lambda {
          code = """
            const now = new Date();
            const lfd = new Date($input.pier_lfd);
            const diffMs = lfd.getTime() - now.getTime();
            const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

            let status = 'OK';
            if (days < 0) status = 'OVERDUE';
            else if (days === 0) status = 'CRITICAL';
            else if (days <= 2) status = 'WARNING';
            else status = 'OK';

            return { days_to_lfd: days, lfd_status: status };
          """
        } as $computed

        var.update $days_to_lfd {
          value = $computed.days_to_lfd
        }
        var.update $lfd_status {
          value = $computed.lfd_status
        }
      }
    }
  }

  response = {
    days_to_lfd: $days_to_lfd,
    lfd_status: $lfd_status
  }
}
```

#### 2.3 `stg/sync_last_60_arrivals` - **THE MAIN ENGINE**
This is your workhorse function (detailed XanoScript in next section)

---

### Phase 3: Task & Notification Functions (Day 4)

#### 3.1 `tasks/upsert_from_container`
**Purpose**: Create operational tasks based on container status

```xanoscript
function "tasks/upsert_from_container" {
  input {
    int stg_container_arrival_id
    text container_number
    text lfd_status
    int days_to_lfd
    text status
  }

  stack {
    // Rule 1: OVERDUE → URGENT_RECOVERY
    conditional {
      if ($input.lfd_status == "OVERDUE") {
        db.add_or_edit stg_task {
          field_name = "stg_container_arrival_id"
          field_value = $input.stg_container_arrival_id
          data = {
            stg_container_arrival_id: $input.stg_container_arrival_id,
            container_number: $input.container_number,
            task_type: "URGENT_RECOVERY",
            priority: 5,
            status: "OPEN",
            due_at: "now",
            notes: "LFD OVERDUE - Immediate action required",
            created_at: "now"
          }
        }
      }

      // Rule 2: CRITICAL → SCHEDULE_PICKUP
      elseif ($input.lfd_status == "CRITICAL") {
        db.add_or_edit stg_task {
          field_name = "stg_container_arrival_id"
          field_value = $input.stg_container_arrival_id
          data = {
            stg_container_arrival_id: $input.stg_container_arrival_id,
            container_number: $input.container_number,
            task_type: "SCHEDULE_PICKUP",
            priority: 4,
            status: "OPEN",
            due_at: "now",
            notes: "LFD Critical - Schedule pickup today",
            created_at: "now"
          }
        }
      }
    }
  }

  response = {
    success: true
  }
}
```

#### 3.2 `notify/send_lfd_alert`
**Purpose**: Send alerts with dedupe logic

```xanoscript
function "notify/send_lfd_alert" {
  input {
    int stg_container_arrival_id
    text container_number
    text lfd_status
    text recipient_email
  }

  stack {
    // Build dedupe key: containerNumber + lfd_status + today
    var $today {
      value = "now"|format_timestamp:"YYYY-MM-DD":"UTC"
    }

    var $dedupe_key {
      value = $input.container_number ~ "-" ~ $input.lfd_status ~ "-" ~ $today
    }

    // Check if already sent today
    db.query stg_notification_log {
      where = $db.stg_notification_log.dedupe_key == $dedupe_key
      return = {type: "single"}
    } as $existing

    var $sent {
      value = false
    }

    conditional {
      if ($existing == null) {
        // Send email via SendGrid
        api.request {
          url = "https://api.sendgrid.com/v3/mail/send"
          method = "POST"
          params = {
            personalizations: [{
              to: [{email: $input.recipient_email}],
              subject: "[STG LFD ALERT] " ~ $input.lfd_status ~ " - " ~ $input.container_number
            }],
            from: {email: "alerts@freightflow.pro", name: "FreightFlow LFD Monitor"},
            content: [{
              type: "text/plain",
              value: "Container " ~ $input.container_number ~ " is " ~ $input.lfd_status
            }]
          }
          headers = []
            |push:"Content-Type: application/json"
            |push:"Authorization: Bearer " ~ $env.SENDGRID_API_KEY
        } as $email_response

        // Log notification
        db.add stg_notification_log {
          data = {
            dedupe_key: $dedupe_key,
            stg_container_arrival_id: $input.stg_container_arrival_id,
            container_number: $input.container_number,
            notification_type: "EMAIL",
            lfd_status: $input.lfd_status,
            sent_at: "now",
            recipient: $input.recipient_email
          }
        }

        var.update $sent {
          value = true
        }
      }
    }
  }

  response = {
    sent: $sent,
    dedupe_key: $dedupe_key
  }
}
```

---

### Phase 4: Frontend API Endpoints (Day 5)

Create a new API Group: **"CFS Tracking API"**

#### 4.1 `GET /cfs/containers` - Dashboard List
```xanoscript
query containers_list verb=GET {
  api_group = "CFS Tracking API"

  input {
    text status?  // OK, WARNING, CRITICAL, OVERDUE, CLOSED
    text location?
    text cfs_code?
    text q?  // search: container number, master bill, customer ref
    int limit?=60
    int offset?=0
  }

  stack {
    var $where {
      value = $db.stg_container_arrival.is_active == true
    }

    conditional {
      if ($input.status != null && $input.status != "") {
        var.update $where {
          value = $where && ($db.stg_container_arrival.alert_status == $input.status)
        }
      }
    }

    conditional {
      if ($input.cfs_code != null && $input.cfs_code != "") {
        var.update $where {
          value = $where && ($db.stg_container_arrival.cfs_code == $input.cfs_code)
        }
      }
    }

    conditional {
      if ($input.q != null && $input.q != "") {
        var.update $where {
          value = $where && (
            $db.stg_container_arrival.container_number|contains:$input.q ||
            $db.stg_container_arrival.master_bill_number|contains:$input.q ||
            $db.stg_container_arrival.customer_reference|contains:$input.q
          )
        }
      }
    }

    db.query stg_container_arrival {
      where = $where
      sort = [{field: "days_until_warehouse_lfd", dir: "asc"}]
      return = {
        type: "list",
        paging: {page: ($input.offset / $input.limit) + 1, per_page: $input.limit}
      }
    } as $results
  }

  response = {
    success: true,
    total: $results.itemsTotal,
    containers: $results.items
  }
}
```

#### 4.2 `GET /cfs/containers/{container_number}` - Detail Page
```xanoscript
query container_detail verb=GET {
  api_group = "CFS Tracking API"

  input {
    text container_number
  }

  stack {
    db.get stg_container_arrival {
      field_name = "container_number"
      field_value = $input.container_number
    } as $container

    precondition ($container != null) {
      error_type = "notfound"
      error = "Container not found"
    }

    // Get events
    db.query stg_milestone_event {
      where = $db.stg_milestone_event.container_number == $input.container_number
      sort = [{field: "milestone_datetime", dir: "desc"}]
      return = {type: "list"}
    } as $events

    // Get open tasks
    db.query stg_task {
      where = $db.stg_task.container_number == $input.container_number &&
              $db.stg_task.status == "OPEN"
      sort = [{field: "priority", dir: "desc"}]
      return = {type: "list"}
    } as $tasks
  }

  response = {
    container: $container,
    events: $events,
    tasks: $tasks
  }
}
```

#### 4.3 `POST /cfs/containers/{container_number}/refresh` - Manual Sync
```xanoscript
query container_refresh verb=POST {
  api_group = "CFS Tracking API"

  input {
    text container_number
  }

  stack {
    // Fetch latest from STG
    api.request {
      url = "https://prodapi.stgusa.com/validation/container/" ~ $input.container_number
      method = "GET"
      params = {custCode: $env.STG_CUSTOMER_CODE}
      headers = []
        |push:"STG-VALIDATION-API-KEY: " ~ $env.STG_VALIDATION_KEY
    } as $stg_response

    var $container_data {
      value = $stg_response.response.result
    }

    // Update record
    // [Add update logic here - similar to sync_containers function]

    // Recompute LFD
    function.run "lfd/compute_status" {
      input = {
        pier_lfd: $container_data.pierLFD,
        outgated_date: $container_data.outgatedDate
      }
    } as $lfd_result
  }

  response = {
    success: true,
    container: $container_data,
    lfd_status: $lfd_result.lfd_status
  }
}
```

---

### Phase 5: Update Scheduled Tasks (Day 6)

#### Update Task #2 to use new sync engine
```xanoscript
task stg_lfd_monitor_einstein {
  stack {
    // Call new sync engine
    function.run "stg/sync_last_60_arrivals" {
      input = {
        customer_code: $env.STG_CUSTOMER_CODE,
        limit: 60
      }
    } as $sync_result

    // Log results
    db.add agent_message {
      data = {
        agent_type: "einstein",
        agent_name: "STG LFD Monitor",
        role: "system",
        content: "Sync completed",
        metadata: $sync_result,
        status: "completed",
        created_at: "now"
      }
    }
  }

  schedule = [{starts_on: 2026-01-17 18:00:00+0000, freq: 14400}]
}
```

---

## Next Steps

1. **Provide your CFS codes** (if you track multiple locations)
2. **I'll generate complete XanoScript** for `stg/sync_last_60_arrivals`
3. **I'll create the table XanoScript** for `stg_task` and `stg_notification_log`
4. **Test the sync engine** with your 5858L customer code
5. **Deploy frontend APIs** for dashboard

Would you like me to proceed with implementing these functions?
