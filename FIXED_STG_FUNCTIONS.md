# Fixed STG Functions - Corrected Response Logic
**Date**: 2026-01-17

---

## Function 1: `stg/get_container_detail` (FIXED)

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
        return {
          success: false
          error  : "STG API returned status " ~ ($stg_response.status_code|to_text)
          data   : null
        }
      }
    }
  }

  response = {
    success: true
    error  : null
    data   : $stg_response.body
  }
}
```

---

## Function 2: `stg/list_containers_from_stg` (FIXED)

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
        return {
          success: false
          error  : "STG API returned status " ~ ($stg_response.status_code|to_text)
          data   : []
        }
      }
    }
  }

  response = {
    success: true
    error  : null
    data   : $stg_response.body
  }
}
```

---

## Function 3: `stg/upsert_task_from_container` (NO CHANGES NEEDED)

This function doesn't have the conditional response issue - it always returns a simple object:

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

## Summary of Changes

### The Problem
The original code tried to use conditional logic to set a `$result` variable and then return it:
```xs
conditional {
  if (error) {
    var $result { value = {...error...} }
  }
  else {
    var $result { value = {...success...} }
  }
}
response = $result  // ❌ $result might not be defined in all code paths
```

### The Solution
Use early `return` for error cases, then have the success case as the default `response`:
```xs
conditional {
  if (error) {
    return {...error...}  // ✅ Exit function immediately
  }
}
response = {...success...}  // ✅ Only reaches here if no error
```

---

## How to Update

1. Open Function #170 (`stg/get_container_detail`) in Xano
2. Replace the entire `stack` and `response` sections with the FIXED version above
3. Open Function #171 (`stg/list_containers_from_stg`) in Xano
4. Replace the entire `stack` and `response` sections with the FIXED version above
5. Function #172 (`stg/upsert_task_from_container`) is already correct - no changes needed

The key change is using `return` inside the conditional for error cases, which exits the function early, and then having the success response as the default at the end.
