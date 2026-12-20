// GET /cfs/alerts - Alerts dashboard listing
api "GET /alerts" {
  metadata {
    description = "Get active alerts with filtering for operations dashboard"
  }

  inputs {
    // Filter by alert status
    text status?="ACTIVE"

    // Filter by severity
    text severity?

    // Filter by alert type
    text alert_type?

    // Filter by CFS code
    text cfs_code?

    // Filter by container number
    text container_number?

    // Show only unacknowledged
    bool unacknowledged_only?

    // Pagination
    int limit?=100
    int offset?=0
  }

  stack {
    // Build where conditions
    var $where_conditions {
      value = []
    }

    // Status filter
    conditional {
      if ($inputs.status) {
        array.push $where_conditions {
          value = ($db.stg_alert.status == $inputs.status)
        }
      }
    }

    // Severity filter
    conditional {
      if ($inputs.severity) {
        array.push $where_conditions {
          value = ($db.stg_alert.severity == $inputs.severity)
        }
      }
    }

    // Alert type filter
    conditional {
      if ($inputs.alert_type) {
        array.push $where_conditions {
          value = ($db.stg_alert.alert_type == $inputs.alert_type)
        }
      }
    }

    // CFS code filter
    conditional {
      if ($inputs.cfs_code) {
        array.push $where_conditions {
          value = ($db.stg_alert.cfs_code == $inputs.cfs_code)
        }
      }
    }

    // Container number filter
    conditional {
      if ($inputs.container_number) {
        array.push $where_conditions {
          value = ($db.stg_alert.container_number == $inputs.container_number)
        }
      }
    }

    // Unacknowledged filter
    conditional {
      if ($inputs.unacknowledged_only) {
        array.push $where_conditions {
          value = ($db.stg_alert.acknowledged_at == null)
        }
      }
    }

    // Get total count
    db.query stg_alert {
      where  = $where_conditions
      return = {type: "count"}
    } as $total_count

    // Get alerts
    db.query stg_alert {
      where  = $where_conditions
      sort   = [
        {field: "severity", order: "desc"}
        {field: "created_at", order: "desc"}
      ]
      limit  = $inputs.limit
      offset = $inputs.offset
      return = {type: "list"}
    } as $alerts

    // Get summary counts
    db.query stg_alert {
      where  = $db.stg_alert.status == "ACTIVE"
      return = {type: "count"}
    } as $active_count

    db.query stg_alert {
      where  = $db.stg_alert.severity == "CRITICAL"
      return = {type: "count"}
    } as $critical_count

    db.query stg_alert {
      where  = $db.stg_alert.severity == "URGENT"
      return = {type: "count"}
    } as $urgent_count

    db.query stg_alert {
      where  = ($db.stg_alert.status == "ACTIVE" && $db.stg_alert.acknowledged_at == null)
      return = {type: "count"}
    } as $unacknowledged_count

    // Return response
    response.json {
      status_code = 200
      data        = {
        alerts  : $alerts
        total   : $total_count
        limit   : $inputs.limit
        offset  : $inputs.offset
        has_more: ($inputs.offset + $inputs.limit) < $total_count
        summary : {
          active       : $active_count
          critical     : $critical_count
          urgent       : $urgent_count
          unacknowledged: $unacknowledged_count
        }
      }
    }
  }
}
