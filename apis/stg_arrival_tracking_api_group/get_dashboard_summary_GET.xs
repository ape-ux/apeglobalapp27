// Get dashboard summary statistics for dispatch tool
query "get_dashboard_summary" verb=GET {
  description = "Returns summary statistics for STG container tracking dashboard"

  input {
    text cfs_code? filters=trim {
      description = "Optional CFS location filter"
    }
  }

  stack {
    // Build base where clause
    var $where_base {
      value = $db.stg_container_arrival.is_active == true
    }

    conditional {
      if ($input.cfs_code) {
        var.update $where_base {
          value = $where_base && $db.stg_container_arrival.cfs_code == $input.cfs_code
        }
      }
    }

    // Total active containers
    db.query stg_container_arrival {
      where = $where_base
      return = {type: "count"}
    } as $total_containers

    // Containers by lifecycle stage
    db.query stg_container_arrival {
      where = $where_base && $db.stg_container_arrival.lifecycle_stage == "AT_CFS"
      return = {type: "count"}
    } as $at_cfs_count

    db.query stg_container_arrival {
      where = $where_base && $db.stg_container_arrival.lifecycle_stage == "STRIPPED"
      return = {type: "count"}
    } as $stripped_count

    db.query stg_container_arrival {
      where = $where_base && $db.stg_container_arrival.lifecycle_stage == "AVAILABLE_PICKUP"
      return = {type: "count"}
    } as $available_pickup_count

    db.query stg_container_arrival {
      where = $where_base && $db.stg_container_arrival.lifecycle_stage == "DISPATCHED"
      return = {type: "count"}
    } as $dispatched_count

    // Containers by alert status
    db.query stg_container_arrival {
      where = $where_base && $db.stg_container_arrival.alert_status == "OVERDUE"
      return = {type: "count"}
    } as $overdue_count

    db.query stg_container_arrival {
      where = $where_base && $db.stg_container_arrival.alert_status == "CRITICAL"
      return = {type: "count"}
    } as $critical_count

    db.query stg_container_arrival {
      where = $where_base && $db.stg_container_arrival.alert_status == "WARNING"
      return = {type: "count"}
    } as $warning_count

    db.query stg_container_arrival {
      where = $where_base && $db.stg_container_arrival.alert_status == "OK"
      return = {type: "count"}
    } as $ok_count

    // Containers expiring soon (next 3 days)
    db.query stg_container_arrival {
      where = $where_base && $db.stg_container_arrival.days_until_warehouse_lfd <= 3 && $db.stg_container_arrival.days_until_warehouse_lfd >= 0
      return = {type: "count"}
    } as $expiring_soon_count

    // Active alerts by severity
    db.query stg_alert {
      where = $db.stg_alert.status == "ACTIVE" && $db.stg_alert.severity == "URGENT"
      return = {type: "count"}
    } as $urgent_alerts

    db.query stg_alert {
      where = $db.stg_alert.status == "ACTIVE" && $db.stg_alert.severity == "CRITICAL"
      return = {type: "count"}
    } as $critical_alerts

    db.query stg_alert {
      where = $db.stg_alert.status == "ACTIVE" && $db.stg_alert.severity == "WARNING"
      return = {type: "count"}
    } as $warning_alerts

    // Get CFS breakdown if no filter
    conditional {
      if ($input.cfs_code == null || $input.cfs_code == "") {
        db.query stg_location {
          where = $db.stg_location.is_active == true
          return = {type: "list"}
        } as $cfs_locations

        var $cfs_breakdown {
          value = []
          description = "Container counts by CFS"
        }

        foreach ($cfs_locations as $location) {
          db.query stg_container_arrival {
            where = $db.stg_container_arrival.is_active == true && $db.stg_container_arrival.cfs_code == $location.code
            return = {type: "count"}
          } as $cfs_container_count

          db.query stg_container_arrival {
            where = $db.stg_container_arrival.is_active == true && $db.stg_container_arrival.cfs_code == $location.code && $db.stg_container_arrival.alert_status == "OVERDUE"
            return = {type: "count"}
          } as $cfs_overdue_count

          var $cfs_stat {
            value = {
              cfs_code: $location.code
              cfs_name: $location.name
              total_containers: $cfs_container_count
              overdue: $cfs_overdue_count
            }
          }

          array.add $cfs_breakdown {
            value = $cfs_stat
          }
        }
      }

      else {
        var $cfs_breakdown {
          value = null
        }
      }
    }

    // Recent arrivals (last 7 days)
    var $seven_days_ago {
      value = (now|timestamp_add_days:-7)|timestamp
    }

    db.query stg_container_arrival {
      where = $where_base && $db.stg_container_arrival.ata >= $seven_days_ago
      return = {type: "count"}
    } as $recent_arrivals_count

    // Build response
    var $summary {
      value = {
        overview: {
          total_active_containers: $total_containers
          recent_arrivals_7_days: $recent_arrivals_count
          expiring_in_3_days: $expiring_soon_count
        }
        by_lifecycle_stage: {
          at_cfs: $at_cfs_count
          stripped: $stripped_count
          available_for_pickup: $available_pickup_count
          dispatched: $dispatched_count
        }
        by_alert_status: {
          overdue: $overdue_count
          critical: $critical_count
          warning: $warning_count
          ok: $ok_count
        }
        active_alerts: {
          urgent: $urgent_alerts
          critical: $critical_alerts
          warning: $warning_alerts
          total: $urgent_alerts + $critical_alerts + $warning_alerts
        }
        cfs_breakdown: $cfs_breakdown
        generated_at: now
      }
    }
  }

  response = $summary
}
