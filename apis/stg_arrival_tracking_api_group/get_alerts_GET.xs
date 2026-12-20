// Get all active alerts for dispatch monitoring
// Returns STG alerts filtered by severity, status, and CFS location
query get_alerts verb=GET {
  api_group = "STG Arrival Tracking API Group"

  input {
    // Filter by CFS location code
    text cfs_code? filters=trim
  
    // Filter by severity: INFO, WARNING, CRITICAL, URGENT
    text severity? filters=trim
  
    // Filter by status: ACTIVE, ACKNOWLEDGED, RESOLVED, EXPIRED
    text status?=ACTIVE filters=trim
  
    // Filter by alert type
    text alert_type? filters=trim
  
    // Page number
    int page?=1
  
    // Items per page
    int per_page?=50
  }

  stack {
    // Build where clause
    var $where_clause {
      value = $db.stg_alert.status ==? $input.status
    }
  
    conditional {
      if ($input.cfs_code) {
        var.update $where_clause {
          value = $where_clause && $db.stg_alert.cfs_code ==? $input.cfs_code
        }
      }
    }
  
    conditional {
      if ($input.severity) {
        var.update $where_clause {
          value = $where_clause && $db.stg_alert.severity ==? $input.severity
        }
      }
    }
  
    conditional {
      if ($input.alert_type) {
        var.update $where_clause {
          value = $where_clause && $db.stg_alert.alert_type ==? $input.alert_type
        }
      }
    }
  
    // Query alerts
    db.query stg_alert {
      where = `$where_clause`
      sort = {stg_alert.created_at: "desc"}
      return = {
        type  : "list"
        paging: {
          page    : $input.page
          per_page: $input.per_page
          totals  : true
        }
      }
    } as $alerts
  
    // Get summary stats
    db.query stg_alert {
      where = $db.stg_alert.status == "ACTIVE" && $db.stg_alert.severity == "URGENT"
      return = {type: "count"}
    } as $urgent_count
  
    db.query stg_alert {
      where = $db.stg_alert.status == "ACTIVE" && $db.stg_alert.severity == "CRITICAL"
      return = {type: "count"}
    } as $critical_count
  
    db.query stg_alert {
      where = $db.stg_alert.status == "ACTIVE" && $db.stg_alert.severity == "WARNING"
      return = {type: "count"}
    } as $warning_count
  
    var $response {
      value = {
        alerts : $alerts
        summary: {
          urgent: $urgent_count
          critical: $critical_count
          warning: $warning_count
          total_active: $urgent_count + $critical_count + $warning_count
        }
      }
    }
  }

  response = $response[""]
}