// GET /cfs/stats - Dashboard statistics and summary
api "GET /stats" {
  metadata {
    description = "Get dashboard statistics for homepage overview"
  }

  inputs {
    // Optional CFS code filter
    text cfs_code?
  }

  stack {
    // Build base where condition
    var $base_where {
      value = $db.stg_container_arrival.is_active == true
    }

    conditional {
      if ($inputs.cfs_code) {
        var.update $base_where {
          value = $base_where && ($db.stg_container_arrival.cfs_code == $inputs.cfs_code)
        }
      }
    }

    // Total active containers
    db.query stg_container_arrival {
      where  = $base_where
      return = {type: "count"}
    } as $total_containers

    // Containers by alert status
    db.query stg_container_arrival {
      where  = $base_where && ($db.stg_container_arrival.alert_status == "OK")
      return = {type: "count"}
    } as $status_ok

    db.query stg_container_arrival {
      where  = $base_where && ($db.stg_container_arrival.alert_status == "WARNING")
      return = {type: "count"}
    } as $status_warning

    db.query stg_container_arrival {
      where  = $base_where && ($db.stg_container_arrival.alert_status == "CRITICAL")
      return = {type: "count"}
    } as $status_critical

    db.query stg_container_arrival {
      where  = $base_where && ($db.stg_container_arrival.alert_status == "OVERDUE")
      return = {type: "count"}
    } as $status_overdue

    // Containers by lifecycle stage
    db.query stg_container_arrival {
      where  = $base_where && ($db.stg_container_arrival.lifecycle_stage == "EN_ROUTE")
      return = {type: "count"}
    } as $lifecycle_en_route

    db.query stg_container_arrival {
      where  = $base_where && ($db.stg_container_arrival.lifecycle_stage == "ARRIVED_PORT")
      return = {type: "count"}
    } as $lifecycle_arrived

    db.query stg_container_arrival {
      where  = $base_where && ($db.stg_container_arrival.lifecycle_stage == "AT_PIER")
      return = {type: "count"}
    } as $lifecycle_at_pier

    db.query stg_container_arrival {
      where  = $base_where && ($db.stg_container_arrival.lifecycle_stage == "AT_CFS")
      return = {type: "count"}
    } as $lifecycle_at_cfs

    db.query stg_container_arrival {
      where  = $base_where && ($db.stg_container_arrival.lifecycle_stage == "AVAILABLE_PICKUP")
      return = {type: "count"}
    } as $lifecycle_available

    db.query stg_container_arrival {
      where  = $base_where && ($db.stg_container_arrival.lifecycle_stage == "DISPATCHED")
      return = {type: "count"}
    } as $lifecycle_dispatched

    // Open tasks count
    db.query stg_task {
      where  = $db.stg_task.status == "OPEN"
      return = {type: "count"}
    } as $open_tasks

    // Urgent tasks count (priority >= 4)
    db.query stg_task {
      where  = ($db.stg_task.status == "OPEN" && $db.stg_task.priority >= 4)
      return = {type: "count"}
    } as $urgent_tasks

    // Overdue tasks count
    db.query stg_task {
      where  = ($db.stg_task.due_at < now && $db.stg_task.status != "DONE")
      return = {type: "count"}
    } as $overdue_tasks

    // Active alerts count
    db.query stg_alert {
      where  = $db.stg_alert.status == "ACTIVE"
      return = {type: "count"}
    } as $active_alerts

    // Critical alerts count
    db.query stg_alert {
      where  = ($db.stg_alert.status == "ACTIVE" && $db.stg_alert.severity == "CRITICAL")
      return = {type: "count"}
    } as $critical_alerts

    // Get last sync info
    db.query sync_status {
      where  = $db.sync_status.sync_type == "stg_containers_v2"
      return = {type: "single"}
      sort   = [{field: "last_sync", order: "desc"}]
    } as $last_sync_status

    // Get recent container arrivals (last 24 hours)
    var $yesterday {
      value = now|timestamp_subtract_days:1
    }

    db.query stg_container_arrival {
      where  = ($db.stg_container_arrival.created_at >= $yesterday)
      return = {type: "count"}
    } as $new_arrivals_24h

    // Get containers with LFD < 3 days
    db.query stg_container_arrival {
      where  = ($base_where && $db.stg_container_arrival.days_until_pier_lfd < 3 && $db.stg_container_arrival.days_until_pier_lfd >= 0)
      return = {type: "count"}
    } as $expiring_soon

    // Return comprehensive stats
    response.json {
      status_code = 200
      data        = {
        overview: {
          total_containers      : $total_containers
          new_arrivals_24h      : $new_arrivals_24h
          expiring_soon         : $expiring_soon
          open_tasks            : $open_tasks
          urgent_tasks          : $urgent_tasks
          active_alerts         : $active_alerts
        }
        by_status            : {
          ok      : $status_ok
          warning : $status_warning
          critical: $status_critical
          overdue : $status_overdue
        }
        by_lifecycle         : {
          en_route         : $lifecycle_en_route
          arrived_port     : $lifecycle_arrived
          at_pier          : $lifecycle_at_pier
          at_cfs           : $lifecycle_at_cfs
          available_pickup : $lifecycle_available
          dispatched       : $lifecycle_dispatched
        }
        tasks                : {
          open    : $open_tasks
          urgent  : $urgent_tasks
          overdue : $overdue_tasks
        }
        alerts               : {
          active  : $active_alerts
          critical: $critical_alerts
        }
        last_sync            : {
          timestamp       : $last_sync_status.last_sync
          records_synced  : $last_sync_status.records_synced
          tasks_created   : $last_sync_status.tasks_created
          events_logged   : $last_sync_status.events_logged
          status          : $last_sync_status.status
          duration_seconds: $last_sync_status.duration_seconds
        }
        generated_at         : now
      }
    }
  }
}
