# STG API & Environment Variables Review
**Date**: 2026-01-17
**Workspace**: Freight Flow Ai (ID: 1)

---

## Environment Variables Analysis

### Current Setup

| Variable | Value | Used By | Correct Usage |
|----------|-------|---------|---------------|
| `STG_API_BASE` | `https://prodapi.stgusa.com/validation` | 1 API endpoint, 1 task | ⚠️ **PARTIALLY CORRECT** |
| `STG_VALIDATION_KEY` | `[HIDDEN]` | 4 API endpoints, 5 functions, 1 task | ✅ **CORRECT** |
| `STG_CUSTOMER_CODE` | `5858L` | ? | ✅ **CORRECT** (Einstein/Amass) |

---

## STG API Documentation Mapping

### ✅ Correct Endpoints (From Official API Docs)

Based on `https://prodapi.stgusa.com/validation/v2/api-docs`:

| Your Current Code | STG API Endpoint | Status | Notes |
|-------------------|------------------|--------|-------|
| Functions 170-172 | `/container/{containerNumber}?custCode={code}` | ✅ CORRECT | Uses proper endpoint |
| `sync_stg_containers` task | `/allcontainerswcfs/{customerCode}/{cfsCode}` | ✅ CORRECT | Fetches CFS containers |
| `sync_stg_containers` task | `/allcontainers/{customerCode}` | ✅ CORRECT | Fallback for all containers |

### 🔴 INCORRECT Endpoint (API #1257)

| Your Code | What It Calls | Problem |
|-----------|---------------|---------|
| API #1257 `POST /cfs/containers/:container_number/refresh` | `$env.STG_API_BASE ~ "/containers/" ~ $input.container_number ~ "/refresh"` | ❌ **WRONG** - This endpoint doesn't exist in STG API! |

**Correct Implementation**:
Should call: `/container/{containerNumber}?custCode={customerCode}`
Which is: `https://prodapi.stgusa.com/validation/container/{containerNumber}?custCode=5858L`

---

## Blueprint vs. Implementation vs. STG API

### Container Retrieval Pattern

#### Blueprint Says:
```
1. List containers: /allcontainerswcfs/{customerCode}/{cfsCode}
2. Get detail: /container/{containerNumber}?custCode={code}
3. Calculate LFD status
4. Upsert to stg_container_arrival
5. Log event to stg_container_event
6. Auto-create tasks if needed
```

#### Your Functions (170-172) Do:
- ✅ Function #170 (`stg/get_container_detail`): Calls `/container/{containerNumber}` correctly
- ✅ Function #171 (`stg/list_containers_from_stg`): Calls `/allcontainerswcfs/` or `/allcontainers/` correctly
- ✅ Function #172 (`stg/upsert_task_from_container`): Creates tasks based on rules

#### Your Sync Task Does:
- ✅ Calls `/allcontainerswcfs/{customerCode}/{cfsCode}` for each CFS location
- ✅ Upserts to `stg_container_arrival`
- ✅ Calculates LFD status inline
- ❌ Does NOT log events to `stg_container_event` (table was just created)
- ❌ Does NOT call Function #172 to create tasks
- ⚠️ Does NOT limit to last 60 arrivals (pulls ALL containers)

#### Your API #1257 (BROKEN) Does:
- ❌ Calls non-existent `/containers/{containerNumber}/refresh` endpoint
- ❌ Should call Function #170 (`stg/get_container_detail`) instead
- ❌ Should call `stg/calculate_free_time_status` function
- ❌ Should upsert to `stg_container_arrival`
- ❌ Should log event to `stg_container_event`

---

## Correct STG API Endpoint Usage

### From Official Documentation

**Base URL**: `https://prodapi.stgusa.com/validation`

#### Container Endpoints (What You Should Use)

| Endpoint | Method | Parameters | Use Case | Your Function |
|----------|--------|------------|----------|---------------|
| `/container/{containerNumber}` | GET | `custCode` (optional query param) | Get single container detail | ✅ Function #170 |
| `/containerList/{containerNumber}` | GET | None | Get list of containers by number | ❌ Not used |
| `/allcontainers/{customerCode}` | GET | Customer code in path | Get all containers for customer | ✅ Function #171 |
| `/allcontainerswcfs/{customerCode}/{cfsCode}` | GET | Customer + CFS code in path | Get containers at specific CFS | ✅ Function #171 + Sync Task |
| `/mbl/{masterBillNumber}` | GET | `custCode` (optional) | Get by master bill | ❌ Not used |
| `/hbl/{houseBillNumber}` | GET | `custCode` (optional) | Get by house bill | ❌ Not used |

#### Authentication (All Endpoints)

**Required Header**:
```
STG-VALIDATION-API-KEY: {your_key}
```

**Your Implementation**: ✅ CORRECT
```xs
headers = []|push:"STG-VALIDATION-API-KEY: " ~ $env.STG_VALIDATION_KEY
```

---

## API #1257 Fix - Complete Rewrite Required

### Current (WRONG) Code:
```xs
api.request {
  url = $env.STG_API_BASE ~ "/containers/" ~ $input.container_number ~ "/refresh"  // ❌ WRONG ENDPOINT
  method = "GET"
  headers = []|push:"x-api-key: " ~ $env.STG_VALIDATION_KEY  // ⚠️ Wrong header name
}
```

### Corrected Code (What It Should Be):
```xs
query "cfs/containers/container_number/refresh" verb=POST {
  api_group = "Dashboard Freight Flow"

  input {
    text container_number
    text customer_code?="5858L"
  }

  stack {
    // Step 1: Call your function to get container from STG
    function.run "stg/get_container_detail" {
      input = {
        container_number: $input.container_number
        customer_code   : $input.customer_code
      }
    } as $stg_result

    // Step 2: Handle errors
    conditional {
      if ($stg_result.success == false) {
        throw {
          name = "STGAPIError"
          value = $stg_result.error
        }
      }
    }

    // Step 3: Calculate lifecycle stage
    var $container_data {
      value = $stg_result.data
    }

    var $lifecycle_stage {
      value = "EN_ROUTE"
    }

    conditional {
      if ($container_data.dispatchedDate) {
        var.update $lifecycle_stage { value = "DISPATCHED" }
      }
      elseif ($container_data.stripDate) {
        var.update $lifecycle_stage { value = "STRIPPED" }
      }
      elseif ($container_data.availableAtSTG || $container_data.dateIn) {
        var.update $lifecycle_stage { value = "AT_CFS" }
      }
      elseif ($container_data.availableAtPier) {
        var.update $lifecycle_stage { value = "AT_PIER" }
      }
      elseif ($container_data.dischargDate) {
        var.update $lifecycle_stage { value = "DISCHARGED" }
      }
      elseif ($container_data.ata) {
        var.update $lifecycle_stage { value = "ARRIVED_PORT" }
      }
    }

    // Step 4: Calculate LFD status
    function.run "stg/calculate_free_time_status" {
      input = {
        pier_lfd              : $container_data.pierLFD
        lcl_free_time_expires : $container_data.lclfreeTimeExpires
        outgated_date         : $container_data.outgatedDate
      }
    } as $lfd_status

    // Step 5: Check if container exists
    db.query stg_container_arrival {
      where  = $db.stg_container_arrival.container_number == $input.container_number
      return = {type: "single"}
    } as $existing_container

    // Step 6: Prepare upsert data
    var $upsert_data {
      value = {
        container_number       : $container_data.containerNumber
        master_bill_number     : $container_data.masterBillNumber
        job_number             : $container_data.jobNumber
        stg_customer_code      : $input.customer_code
        cfs_code               : $container_data.cfsCode
        vessel_name            : $container_data.vesselName
        lifecycle_stage        : $lifecycle_stage
        days_until_pier_lfd    : $lfd_status.days_to_pier_lfd
        days_until_warehouse_lfd: $lfd_status.days_to_warehouse_lfd
        alert_status           : $lfd_status.lfd_status
        pier_lfd_exceeded      : $lfd_status.pier_lfd_exceeded
        warehouse_lfd_exceeded : $lfd_status.warehouse_lfd_exceeded
        location               : $container_data.location
        customer_reference     : $container_data.customerReference
        raw_stg_response       : $container_data
        last_stg_sync          : now
        updated_at             : now
        is_active              : true
      }
    }

    // Step 7: Upsert
    conditional {
      if ($existing_container) {
        db.patch stg_container_arrival {
          field_name  = "id"
          field_value = $existing_container.id
          data        = $upsert_data
        }

        var $container_id {
          value = $existing_container.id
        }

        // Log status change event if changed
        conditional {
          if ($existing_container.alert_status != $lfd_status.lfd_status) {
            db.add stg_container_event {
              data = {
                stg_container_arrival_id: $container_id
                container_number        : $input.container_number
                event_type              : "LFD_STATUS_CHANGED"
                payload                 : {
                  old: $existing_container.alert_status
                  new: $lfd_status.lfd_status
                }
                event_at: now
              }
            }
          }
        }
      }
      else {
        var.update $upsert_data {
          value = $upsert_data|set:"created_at":now
        }

        db.add stg_container_arrival {
          data = $upsert_data
        } as $new_container

        var $container_id {
          value = $new_container.id
        }
      }
    }

    // Step 8: Log manual refresh event
    db.add stg_container_event {
      data = {
        stg_container_arrival_id: $container_id
        container_number        : $input.container_number
        event_type              : "MANUAL_REFRESH"
        payload                 : {refreshed_at: now}
        event_at                : now
      }
    }

    // Step 9: Create tasks if needed
    function.run "stg/upsert_task_from_container" {
      input = {
        container_id       : $container_id
        container_number   : $input.container_number
        alert_status       : $lfd_status.lfd_status
        lifecycle_stage    : $lifecycle_stage
        days_until_lfd     : $lfd_status.days_to_warehouse_lfd
      }
    } as $task_result

    var $response_data {
      value = {
        message         : "Container refreshed successfully"
        container_number: $input.container_number
        lifecycle_stage : $lifecycle_stage
        alert_status    : $lfd_status.lfd_status
        last_sync       : now
        tasks_created   : $task_result.tasks_created
      }
    }
  }

  response = $response_data
  history = 100
}
```

---

## Environment Variable Usage Summary

### ✅ CORRECT Usage

**`STG_VALIDATION_KEY`** - Authentication header
- Used in: Functions #170, #171, sync task
- Header format: `STG-VALIDATION-API-KEY: {key}`
- Status: ✅ Perfect

**`STG_CUSTOMER_CODE`** - Customer identifier "5858L"
- Should be used as default in all functions
- Can be stored as default parameter value
- Status: ✅ Good

**`STG_API_BASE`** - Base URL
- Value: `https://prodapi.stgusa.com/validation`
- Used in: API #1257 (incorrectly)
- Status: ⚠️ Correct value, but misused in API #1257

### ⚠️ INCORRECT Usage

**API #1257** uses:
```xs
url = $env.STG_API_BASE ~ "/containers/" ~ $input.container_number ~ "/refresh"
```

This creates: `https://prodapi.stgusa.com/validation/containers/ABCD1234/refresh`

**Problem**: This endpoint DOES NOT EXIST in STG API!

**Correct endpoint**:
```xs
url = $env.STG_API_BASE ~ "/container/" ~ $input.container_number ~ "?custCode=" ~ $input.customer_code
```

This creates: `https://prodapi.stgusa.com/validation/container/ABCD1234?custCode=5858L`

---

## Recommendations

### Priority 1: Fix API #1257 (CRITICAL)
- **Current**: Calls non-existent endpoint
- **Fix**: Rewrite to use Function #170, calculate lifecycle, upsert to DB, log events
- **Impact**: Manual refresh feature completely broken

### Priority 2: Fix API #1255 Sort Field (HIGH)
- **Current**: Sort field syntax error
- **Fix**: Change to dynamic field reference
- **Impact**: Sorting doesn't work

### Priority 3: Fix API #1256 Table Reference (MEDIUM)
- **Current**: Queries `stg_milestone_event` (wrong table)
- **Fix**: Query `stg_container_event` instead
- **Impact**: Events timeline shows wrong data

### Priority 4: Upgrade Sync Task (MEDIUM)
- Add event logging to `stg_container_event`
- Add task creation via Function #172
- Limit to last 60 arrivals sorted by ATA

---

## Summary

| Component | STG API Alignment | Blueprint Alignment | Action Required |
|-----------|-------------------|---------------------|-----------------|
| Functions #170-172 | ✅ Perfect | ✅ Perfect | None |
| Sync Task | ✅ Good | ⚠️ 70% | Add event/task logging |
| API #1255 | ✅ Good | ⚠️ Sort broken | Fix sort syntax |
| API #1256 | ✅ Good | ⚠️ Wrong table | Change event table |
| API #1257 | ❌ Completely wrong | ❌ Broken | Complete rewrite |
| API #1258 | ✅ Perfect | ✅ Perfect | None |
| API #1259 | ✅ Perfect | ✅ Perfect | None |

**Overall Assessment**:
- ✅ Your functions are using STG API correctly
- ✅ Environment variables are configured correctly
- ❌ API #1257 needs complete rewrite
- ⚠️ 2 other APIs need minor fixes
