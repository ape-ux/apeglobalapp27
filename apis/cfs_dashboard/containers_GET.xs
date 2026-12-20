// GET /cfs/containers - Dashboard list with filters
api "GET /containers" {
  metadata {
    description = "List containers with filtering for dashboard display"
  }

  inputs {
    // Filter by alert status
    text status?

    // Filter by CFS location code
    text cfs_code?

    // Filter by lifecycle stage
    text lifecycle_stage?

    // Search query (container number, master bill, customer ref, job number)
    text q?

    // Pagination
    int limit?=60
    int offset?=0

    // Sort field
    text sort_by?="ata"

    // Sort order (asc/desc)
    text sort_order?="desc"
  }

  stack {
    // Build dynamic where conditions
    var $where_conditions {
      value = []
      description = "Array of where conditions"
    }

    // Active containers only by default
    array.push $where_conditions {
      value = ($db.stg_container_arrival.is_active == true)
    }

    // Filter by alert status
    conditional {
      if ($inputs.status) {
        array.push $where_conditions {
          value = ($db.stg_container_arrival.alert_status == $inputs.status)
        }
      }
    }

    // Filter by CFS code
    conditional {
      if ($inputs.cfs_code) {
        array.push $where_conditions {
          value = ($db.stg_container_arrival.cfs_code == $inputs.cfs_code)
        }
      }
    }

    // Filter by lifecycle stage
    conditional {
      if ($inputs.lifecycle_stage) {
        array.push $where_conditions {
          value = ($db.stg_container_arrival.lifecycle_stage == $inputs.lifecycle_stage)
        }
      }
    }

    // Search query
    conditional {
      if ($inputs.q) {
        array.push $where_conditions {
          value = (
            ($db.stg_container_arrival.container_number|contains:$inputs.q) ||
            ($db.stg_container_arrival.master_bill_number|contains:$inputs.q) ||
            ($db.stg_container_arrival.customer_reference|contains:$inputs.q) ||
            ($db.stg_container_arrival.job_number|contains:$inputs.q)
          )
        }
      }
    }

    // Build sort order
    var $sort_field {
      value = $inputs.sort_by
    }

    var $sort_direction {
      value = $inputs.sort_order
    }

    // Get total count
    db.query stg_container_arrival {
      where  = $where_conditions
      return = {type: "count"}
    } as $total_count

    // Get containers
    db.query stg_container_arrival {
      where  = $where_conditions
      sort   = [{field: $sort_field, order: $sort_direction}]
      limit  = $inputs.limit
      offset = $inputs.offset
      return = {type: "list"}
      fields = [
        "id"
        "container_number"
        "master_bill_number"
        "job_number"
        "stg_customer_code"
        "cfs_code"
        "vessel_name"
        "vessel_eta"
        "ata"
        "available_at_pier"
        "available_at_cfs"
        "pier_lfd"
        "lcl_free_time_expires"
        "lifecycle_stage"
        "days_until_pier_lfd"
        "days_until_warehouse_lfd"
        "alert_status"
        "pier_lfd_exceeded"
        "warehouse_lfd_exceeded"
        "location"
        "customer_reference"
        "last_stg_sync"
        "created_at"
        "stg_location_id"
      ]
    } as $containers

    // Return response
    response.json {
      status_code = 200
      data        = {
        containers: $containers
        total     : $total_count
        limit     : $inputs.limit
        offset    : $inputs.offset
        has_more  : ($inputs.offset + $inputs.limit) < $total_count
      }
    }
  }
}
