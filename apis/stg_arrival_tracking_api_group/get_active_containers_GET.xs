// Get all active containers with filtering and pagination for dispatch tool
query "get_active_containers" verb=GET {
  description = "Returns active STG containers with filtering by CFS, alert status, and lifecycle stage"

  input {
    text cfs_code? filters=trim {
      description = "Filter by CFS location code (e.g., ALB, ATL)"
    }

    text alert_status? filters=trim {
      description = "Filter by alert status: OK, WARNING, CRITICAL, OVERDUE"
    }

    text lifecycle_stage? filters=trim {
      description = "Filter by lifecycle stage"
    }

    int page?=1 {
      description = "Page number for pagination"
    }

    int per_page?=50 {
      description = "Items per page (max 100)"
    }

    text sort_by?="created_at" filters=trim {
      description = "Field to sort by: created_at, alert_status, days_until_warehouse_lfd"
    }

    text sort_order?="desc" filters=trim {
      description = "Sort order: asc or desc"
    }
  }

  stack {
    // Build query conditions
    var $where_clause {
      value = $db.stg_container_arrival.is_active == true
    }

    conditional {
      if ($input.cfs_code) {
        var.update $where_clause {
          value = $where_clause && $db.stg_container_arrival.cfs_code ==? $input.cfs_code
        }
      }
    }

    conditional {
      if ($input.alert_status) {
        var.update $where_clause {
          value = $where_clause && $db.stg_container_arrival.alert_status ==? $input.alert_status
        }
      }
    }

    conditional {
      if ($input.lifecycle_stage) {
        var.update $where_clause {
          value = $where_clause && $db.stg_container_arrival.lifecycle_stage ==? $input.lifecycle_stage
        }
      }
    }

    // Determine sort field
    var $sort_field {
      value = "stg_container_arrival.created_at"
    }

    conditional {
      if ($input.sort_by == "alert_status") {
        var.update $sort_field {
          value = "stg_container_arrival.alert_status"
        }
      }

      else_if ($input.sort_by == "days_until_warehouse_lfd") {
        var.update $sort_field {
          value = "stg_container_arrival.days_until_warehouse_lfd"
        }
      }

      else_if ($input.sort_by == "ata") {
        var.update $sort_field {
          value = "stg_container_arrival.ata"
        }
      }
    }

    // Ensure per_page doesn't exceed 100
    var $per_page_limited {
      value = $input.per_page
    }

    conditional {
      if ($input.per_page > 100) {
        var.update $per_page_limited {
          value = 100
        }
      }
    }

    // Query containers
    db.query stg_container_arrival {
      where = $where_clause
      sort = {$sort_field: $input.sort_order}
      return = {
        type: "list"
        paging: {
          page: $input.page
          per_page: $per_page_limited
          totals: true
        }
      }
    } as $containers
  }

  response = $containers
}
