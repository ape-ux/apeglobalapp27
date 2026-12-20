# Xano Deployment Guide - STG CFS Tracking System
**Date**: 2026-01-17
**API Group**: #75 "Dashboard Freight Flow"
**Workspace**: Freight Flow Ai (ID: 1)

---

## Overview

This guide provides the XanoScript code for creating 5 new API endpoints and 3 helper functions in your Xano workspace. All tables (`stg_container_event`, `stg_task`, `stg_notification_log`) have already been created.

---

## Part 1: Create 3 STG Helper Functions

Navigate to **Functions** → **stg** folder in Xano UI

### Function 1: `stg/get_container_detail`

Create new function named `get_container_detail` in the `stg` folder:

```xs
function "stg/get_container_detail" {
  description = "Get detailed container information from STG API"

  input {
    text container_number
    text customer_code?="5858L"
  }

  stack {
    api.request {
      url     = "https://prodapi.stgusa.com/validation/container/" ~ $input.container_number ~ "?custCode=" ~ $input.customer_code
      method  = "GET"
      headers = []|push:"STG-VALIDATION-API-KEY: " ~ $env.STG_VALIDATION_KEY|push:"Accept: application/json"
    } as $stg_response

    conditional {
      if ($stg_response.status_code != 200) {
        var $result {
          value = {
            success: false
            error  : "STG API returned status " ~ ($stg_response.status_code|to_text)
            data   : null
          }
        }
      }

      else {
        var $result {
          value = {
            success: true
            error  : null
            data   : $stg_response.body
          }
        }
      }
    }
  }

  response = $result
}
```

---

### Function 2: `stg/list_containers_from_stg`

Create new function named `list_containers_from_stg` in the `stg` folder:

```xs
function "stg/list_containers_from_stg" {
  description = "Fetch container list from STG API - wrapper for /allcontainerswcfs or /allcontainers endpoints"

  input {
    text customer_code?="5858L"
    text cfs_code?
  }

  stack {
    var $endpoint_url {
      value = "https://prodapi.stgusa.com/validation/"
    }

    conditional {
      if ($input.cfs_code) {
        var.update $endpoint_url {
          value = $endpoint_url ~ "allcontainerswcfs/" ~ $input.customer_code ~ "/" ~ $input.cfs_code
        }
      }

      else {
        var.update $endpoint_url {
          value = $endpoint_url ~ "allcontainers/" ~ $input.customer_code
        }
      }
    }

    api.request {
      url     = $endpoint_url
      method  = "GET"
      headers = []|push:"STG-VALIDATION-API-KEY: " ~ $env.STG_VALIDATION_KEY|push:"Accept: application/json"
    } as $stg_response

    conditional {
      if ($stg_response.status_code != 200) {
        var $result {
          value = {
            success: false
            error  : "STG API returned status " ~ ($stg_response.status_code|to_text)
            data   : []
          }
        }
      }

      else {
        var $result {
          value = {
            success: true
            error  : null
            data   : $stg_response.body
          }
        }
      }
    }
  }

  response = $result
}
```

---

### Function 3: `stg/upsert_task_from_container`

Create new function named `upsert_task_from_container` in the `stg` folder:

```xs
function "stg/upsert_task_from_container" {
  description = "Auto-create or update tasks based on container status - called by sync task after container upsert"

  input {
    int container_id
    text container_number
    text alert_status
    text lifecycle_stage
    json cfs_lot_details?
    int days_until_lfd?
  }

  stack {
    var $tasks_created {
      value = 0
    }

    conditional {
      if ($input.alert_status == "OVERDUE") {
        db.query stg_task {
          where = $db.stg_task.stg_container_arrival_id == $input.container_id && $db.stg_task.task_type == "URGENT_RECOVERY" && $db.stg_task.status != "DONE"
          return = {type: "single"}
        } as $existing_recovery_task

        conditional {
          if ($existing_recovery_task == null) {
            db.add stg_task {
              data = {
                created_at              : now
                stg_container_arrival_id: $input.container_id
                container_number        : $input.container_number
                task_type               : "URGENT_RECOVERY"
                priority                : 5
                status                  : "OPEN"
                title                   : "URGENT: Recover overdue container " ~ $input.container_number
                description             : "LFD has expired. Container requires immediate recovery action."
                due_at                  : now
              }
            }

            math.add $tasks_created {
              value = 1
            }
          }
        }
      }
    }

    conditional {
      if ($input.lifecycle_stage == "AT_CFS" && $input.days_until_lfd <= 3 && $input.days_until_lfd >= 0) {
        db.query stg_task {
          where = $db.stg_task.stg_container_arrival_id == $input.container_id && $db.stg_task.task_type == "SCHEDULE_PICKUP" && $db.stg_task.status != "DONE"
          return = {type: "single"}
        } as $existing_pickup_task

        conditional {
          if ($existing_pickup_task == null) {
            db.add stg_task {
              data = {
                created_at              : now
                stg_container_arrival_id: $input.container_id
                container_number        : $input.container_number
                task_type               : "SCHEDULE_PICKUP"
                priority                : 4
                status                  : "OPEN"
                title                   : "Schedule pickup for " ~ $input.container_number
                description             : "Container at CFS with " ~ ($input.days_until_lfd|to_text) ~ " days until LFD expires."
                due_at                  : now
              }
            }

            math.add $tasks_created {
              value = 1
            }
          }
        }
      }
    }

    conditional {
      if ($input.lifecycle_stage == "AT_PIER" && $input.alert_status == "WARNING") {
        db.query stg_task {
          where = $db.stg_task.stg_container_arrival_id == $input.container_id && $db.stg_task.task_type == "MOVE_TO_CFS" && $db.stg_task.status != "DONE"
          return = {type: "single"}
        } as $existing_move_task

        conditional {
          if ($existing_move_task == null) {
            db.add stg_task {
              data = {
                created_at              : now
                stg_container_arrival_id: $input.container_id
                container_number        : $input.container_number
                task_type               : "MOVE_TO_CFS"
                priority                : 3
                status                  : "OPEN"
                title                   : "Move " ~ $input.container_number ~ " to CFS"
                description             : "Container at pier approaching LFD. Consider moving to CFS warehouse."
                due_at                  : now
              }
            }

            math.add $tasks_created {
              value = 1
            }
          }
        }
      }
    }
  }

  response = {
    tasks_created: $tasks_created
  }
}
```

---

## Part 2: Create 5 Dashboard API Endpoints

Navigate to **APIs** → **Dashboard Freight Flow** (Group #75) in Xano UI

### Endpoint 1: GET `/cfs/containers`

Create new GET endpoint with path `/cfs/containers`:

```xs
query "cfs/containers" verb=GET {
  description = "List containers with filtering for dashboard display"

  input {
    text status?
    text cfs_code?
    text lifecycle_stage?
    text q?
    int limit?=60
    int offset?=0
    text sort_by?="ata"
    text sort_order?="desc"
  }

  stack {
    db.query stg_container_arrival {
      where = $db.stg_container_arrival.is_active == true && $db.stg_container_arrival.alert_status ==? $input.status && $db.stg_container_arrival.cfs_code ==? $input.cfs_code && $db.stg_container_arrival.lifecycle_stage ==? $input.lifecycle_stage && ($db.stg_container_arrival.container_number includes? $input.q || $db.stg_container_arrival.master_bill_number includes? $input.q || $db.stg_container_arrival.customer_reference includes? $input.q || $db.stg_container_arrival.job_number includes? $input.q)
      sort = {stg_container_arrival[$input.sort_by]: $input.sort_order}
      return = {type: "list", paging: {page: (($input.offset / $input.limit) + 1), per_page: $input.limit, totals: true}}
    } as $result
  }

  response = $result

  history = 100
}
```

---

### Endpoint 2: GET `/cfs/containers/:container_number`

Create new GET endpoint with path `/cfs/containers/:container_number`:

```xs
query "cfs/containers/:container_number" verb=GET {
  description = "Get detailed container information with events timeline and open tasks"

  input {
    text container_number
  }

  stack {
    db.query stg_container_arrival {
      where  = $db.stg_container_arrival.container_number == $input.container_number
      return = {type: "single"}
    } as $container

    conditional {
      if ($container == null) {
        util.set_status_code {
          value = 404
        }

        var $error_response {
          value = {
            error  : "Container not found"
            message: "Container " ~ $input.container_number ~ " not found in tracking system"
          }
        }
      }

      else {
        db.query stg_container_event {
          where  = $db.stg_container_event.stg_container_arrival_id == $container.id
          sort   = {stg_container_event.event_at: "desc"}
          return = {type: "list", paging: {page: 1, per_page: 100, totals: false}}
        } as $events

        db.query stg_task {
          where = $db.stg_task.stg_container_arrival_id == $container.id && ($db.stg_task.status == "OPEN" || $db.stg_task.status == "IN_PROGRESS")
          sort  = {stg_task.priority: "desc", stg_task.due_at: "asc"}
          return = {type: "list"}
        } as $open_tasks

        db.query stg_task {
          where  = $db.stg_task.stg_container_arrival_id == $container.id
          sort   = {stg_task.created_at: "desc"}
          return = {type: "list", paging: {page: 1, per_page: 50, totals: false}}
        } as $all_tasks

        db.query stg_alert {
          where = $db.stg_alert.stg_container_arrival_id == $container.id && ($db.stg_alert.status == "ACTIVE" || $db.stg_alert.status == "ACKNOWLEDGED")
          sort  = {stg_alert.severity: "desc", stg_alert.created_at: "desc"}
          return = {type: "list"}
        } as $active_alerts

        var $location_details {
          value = null
        }

        conditional {
          if ($container.stg_location_id) {
            db.query stg_location {
              where  = $db.stg_location.id == $container.stg_location_id
              return = {type: "single"}
            } as $location_details
          }
        }

        var $success_response {
          value = {
            container   : $container
            location    : $location_details
            events      : $events
            open_tasks  : $open_tasks
            task_history: $all_tasks
            active_alerts: $active_alerts
            summary     : {
              total_tasks    : ($all_tasks|count)
              open_tasks     : ($open_tasks|count)
              alert_count    : ($active_alerts|count)
            }
          }
        }
      }
    }
  }

  response = ($error_response != null) ? $error_response : $success_response

  history = 100
}
```

---

### Endpoint 3: POST `/cfs/containers/:container_number/refresh`

Create new POST endpoint with path `/cfs/containers/:container_number/refresh`:

```xs
query "cfs/containers/:container_number/refresh" verb=POST {
  description = "Manually refresh container data from STG API"

  input {
    text container_number
    text customer_code?="5858L"
  }

  stack {
    function.run "stg/get_container_detail" {
      input = {
        container_number: $input.container_number
        customer_code   : $input.customer_code
      }
    } as $stg_result

    conditional {
      if ($stg_result.success == false) {
        util.set_status_code {
          value = 500
        }

        var $error_response {
          value = {
            error  : "STG API error"
            message: $stg_result.error
          }
        }
      }

      else {
        var $container_data {
          value = $stg_result.data
        }

        db.query stg_container_arrival {
          where  = $db.stg_container_arrival.container_number == $input.container_number
          return = {type: "single"}
        } as $existing_container

        var $lifecycle_stage {
          value = "EN_ROUTE"
        }

        conditional {
          if ($container_data.dispatchedDate) {
            var.update $lifecycle_stage {
              value = "DISPATCHED"
            }
          }

          elseif ($container_data.stripDate) {
            var.update $lifecycle_stage {
              value = "STRIPPED"
            }
          }

          elseif ($container_data.availableAtSTG || $container_data.dateIn) {
            var.update $lifecycle_stage {
              value = "AT_CFS"
            }
          }

          elseif ($container_data.availableAtPier) {
            var.update $lifecycle_stage {
              value = "AT_PIER"
            }
          }

          elseif ($container_data.dischargDate) {
            var.update $lifecycle_stage {
              value = "DISCHARGED"
            }
          }

          elseif ($container_data.ata) {
            var.update $lifecycle_stage {
              value = "ARRIVED_PORT"
            }
          }
        }

        function.run "stg/calculate_free_time_status" {
          input = {
            pier_lfd              : $container_data.pierLFD
            lcl_free_time_expires : $container_data.lclfreeTimeExpires
            outgated_date         : $container_data.outgatedDate
          }
        } as $lfd_status_result

        var $upsert_data {
          value = {
            container_number       : $container_data.containerNumber
            master_bill_number     : $container_data.masterBillNumber
            job_number             : $container_data.jobNumber
            stg_customer_code      : $input.customer_code
            cfs_code               : $container_data.cfsCode
            vessel_name            : $container_data.vesselName
            lifecycle_stage        : $lifecycle_stage
            days_until_pier_lfd    : $lfd_status_result.days_to_pier_lfd
            days_until_warehouse_lfd: $lfd_status_result.days_to_warehouse_lfd
            alert_status           : $lfd_status_result.lfd_status
            pier_lfd_exceeded      : $lfd_status_result.pier_lfd_exceeded
            warehouse_lfd_exceeded : $lfd_status_result.warehouse_lfd_exceeded
            location               : $container_data.location
            customer_reference     : $container_data.customerReference
            cfs_lot_details        : $container_data.cfsLotDetails
            raw_stg_response       : $container_data
            last_stg_sync          : now
            updated_at             : now
            is_active              : true
          }
        }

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

            conditional {
              if ($existing_container.alert_status != $lfd_status_result.lfd_status) {
                db.add stg_container_event {
                  data = {
                    stg_container_arrival_id: $container_id
                    container_number        : $input.container_number
                    event_type              : "LFD_STATUS_CHANGED"
                    payload                 : {
                      old: $existing_container.alert_status
                      new: $lfd_status_result.lfd_status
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

        db.add stg_container_event {
          data = {
            stg_container_arrival_id: $container_id
            container_number        : $input.container_number
            event_type              : "MANUAL_REFRESH"
            payload                 : {refreshed_at: now}
            event_at                : now
          }
        }

        var $success_response {
          value = {
            message         : "Container refreshed successfully"
            container_number: $input.container_number
            lifecycle_stage : $lifecycle_stage
            alert_status    : $lfd_status_result.lfd_status
            last_sync       : now
          }
        }
      }
    }
  }

  response = ($error_response != null) ? $error_response : $success_response

  history = 100
}
```

---

### Endpoint 4: GET `/cfs/tasks`

Create new GET endpoint with path `/cfs/tasks`:

```xs
query "cfs/tasks" verb=GET {
  description = "Get task queue with filtering for operations dashboard"

  input {
    text status?="OPEN"
    int priority_min?
    text task_type?
    int assigned_to?
    text container_number?
    bool overdue_only?
    int limit?=100
    int offset?=0
  }

  stack {
    db.query stg_task {
      where = $db.stg_task.status ==? $input.status && $db.stg_task.priority >=? $input.priority_min && $db.stg_task.task_type ==? $input.task_type && $db.stg_task.assigned_to ==? $input.assigned_to && $db.stg_task.container_number ==? $input.container_number
      sort  = {stg_task.priority: "desc", stg_task.due_at: "asc", stg_task.created_at: "desc"}
      return = {type: "list", paging: {page: (($input.offset / $input.limit) + 1), per_page: $input.limit, totals: true}}
    } as $tasks

    db.query stg_task {
      where  = $db.stg_task.status == "OPEN"
      return = {type: "count"}
    } as $open_count

    db.query stg_task {
      where  = $db.stg_task.status == "IN_PROGRESS"
      return = {type: "count"}
    } as $in_progress_count

    db.query stg_task {
      where  = $db.stg_task.due_at < now && $db.stg_task.status != "DONE"
      return = {type: "count"}
    } as $overdue_count

    db.query stg_task {
      where  = $db.stg_task.priority >= 4 && $db.stg_task.status != "DONE"
      return = {type: "count"}
    } as $urgent_count

    var $result {
      value = {
        items  : $tasks.items
        curPage: $tasks.curPage
        itemsTotal: $tasks.itemsTotal
        summary: {
          open        : $open_count
          in_progress : $in_progress_count
          overdue     : $overdue_count
          urgent      : $urgent_count
        }
      }
    }
  }

  response = $result

  history = 100
}
```

---

### Endpoint 5: PATCH `/cfs/tasks/:task_id`

Create new PATCH endpoint with path `/cfs/tasks/:task_id`:

```xs
query "cfs/tasks/:task_id" verb=PATCH {
  description = "Update task status, assignment, or notes"

  input {
    int task_id
    text status?
    int assigned_to?
    text notes?
    text resolution_note?
    timestamp due_at?
    int priority?
  }

  stack {
    db.query stg_task {
      where  = $db.stg_task.id == $input.task_id
      return = {type: "single"}
    } as $existing_task

    conditional {
      if ($existing_task == null) {
        util.set_status_code {
          value = 404
        }

        var $error_response {
          value = {
            error  : "Task not found"
            message: "Task with ID " ~ ($input.task_id|to_text) ~ " not found"
          }
        }
      }

      else {
        var $update_data {
          value = {
            updated_at: now
          }
        }

        conditional {
          if ($input.status) {
            var.update $update_data {
              value = $update_data|set:"status":$input.status
            }

            conditional {
              if ($input.status == "DONE") {
                var.update $update_data {
                  value = $update_data|set:"completed_at":now
                }
              }
            }
          }
        }

        conditional {
          if ($input.assigned_to) {
            var.update $update_data {
              value = $update_data|set:"assigned_to":$input.assigned_to
            }
          }
        }

        conditional {
          if ($input.notes) {
            var.update $update_data {
              value = $update_data|set:"notes":$input.notes
            }
          }
        }

        conditional {
          if ($input.resolution_note) {
            var.update $update_data {
              value = $update_data|set:"resolution_note":$input.resolution_note
            }
          }
        }

        conditional {
          if ($input.due_at) {
            var.update $update_data {
              value = $update_data|set:"due_at":$input.due_at
            }
          }
        }

        conditional {
          if ($input.priority) {
            var.update $update_data {
              value = $update_data|set:"priority":$input.priority
            }
          }
        }

        db.patch stg_task {
          field_name  = "id"
          field_value = $input.task_id
          data        = $update_data
        } as $updated_task

        conditional {
          if ($input.status == "DONE" && $existing_task.stg_container_arrival_id) {
            db.add stg_container_event {
              data = {
                stg_container_arrival_id: $existing_task.stg_container_arrival_id
                container_number        : $existing_task.container_number
                event_type              : "TASK_COMPLETED"
                payload                 : {
                  task_id  : $input.task_id
                  task_type: $existing_task.task_type
                  status   : "DONE"
                  completed: now
                }
                event_at: now
              }
            }
          }
        }

        var $success_response {
          value = {
            message: "Task updated successfully"
            data   : $updated_task
          }
        }
      }
    }
  }

  response = ($error_response != null) ? $error_response : $success_response

  history = 100
}
```

---

## Deployment Checklist

- [ ] Create 3 helper functions in `functions/stg/` folder
  - [ ] `get_container_detail`
  - [ ] `list_containers_from_stg`
  - [ ] `upsert_task_from_container`

- [ ] Create 5 API endpoints in API Group #75 "Dashboard Freight Flow"
  - [ ] GET `/cfs/containers`
  - [ ] GET `/cfs/containers/:container_number`
  - [ ] POST `/cfs/containers/:container_number/refresh`
  - [ ] GET `/cfs/tasks`
  - [ ] PATCH `/cfs/tasks/:task_id`

- [ ] Test each endpoint using Xano's API test interface

- [ ] Verify STG_VALIDATION_KEY environment variable exists

---

## Testing Guide

### Test GET `/cfs/containers`

```
GET /cfs/containers?status=WARNING&limit=10
```

Expected: List of containers with WARNING status

### Test GET `/cfs/containers/:container_number`

```
GET /cfs/containers/ABCD1234567
```

Expected: Full container details with events and tasks

### Test POST `/cfs/containers/:container_number/refresh`

```
POST /cfs/containers/:container_number/refresh
Body: { "customer_code": "5858L" }
```

Expected: Fresh container data from STG API

### Test GET `/cfs/tasks`

```
GET /cfs/tasks?status=OPEN&priority_min=4
```

Expected: High-priority open tasks

### Test PATCH `/cfs/tasks/:task_id`

```
PATCH /cfs/tasks/123
Body: { "status": "DONE", "resolution_note": "Pickup scheduled" }
```

Expected: Task marked as complete

---

## Notes

1. All tables referenced (`stg_container_arrival`, `stg_container_event`, `stg_task`, `stg_alert`, `stg_location`) must exist before creating endpoints
2. Required environment variables: `STG_VALIDATION_KEY`
3. Required existing function: `stg/calculate_free_time_status`
4. These endpoints provide the clean frontend API layer for the CFS dashboard
5. Event logging automatically tracks all container status changes
6. Task auto-creation handled by `upsert_task_from_container` function

---

## Next Steps After Deployment

1. Update `sync_stg_containers` task to use these new helper functions
2. Build React frontend components that consume these APIs
3. Set up webhook notifications for task assignments
4. Create daily digest email showing overdue/urgent tasks
