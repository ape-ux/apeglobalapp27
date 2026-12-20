// GET /cfs/containers/:container_number - Container detail page
api "GET /containers/:container_number" {
  metadata {
    description = "Get detailed container information with events timeline and open tasks"
  }

  inputs {
    text container_number
  }

  stack {
    // Get container record
    db.query stg_container_arrival {
      where  = $db.stg_container_arrival.container_number == $inputs.container_number
      return = {type: "single"}
    } as $container

    // Handle not found
    conditional {
      if (!$container) {
        response.json {
          status_code = 404
          error       = "Container not found"
          message     = "Container " & $inputs.container_number & " not found in tracking system"
        }
      }
    }

    // Get events timeline
    db.query stg_container_event {
      where  = $db.stg_container_event.stg_container_arrival_id == $container.id
      sort   = [{field: "event_at", order: "desc"}]
      limit  = 100
      return = {type: "list"}
    } as $events

    // Get open tasks
    db.query stg_task {
      where = (
        $db.stg_task.stg_container_arrival_id == $container.id &&
        ($db.stg_task.status == "OPEN" || $db.stg_task.status == "IN_PROGRESS")
      )
      sort   = [{field: "priority", order: "desc"}, {field: "due_at", order: "asc"}]
      return = {type: "list"}
    } as $open_tasks

    // Get all tasks (for history)
    db.query stg_task {
      where  = $db.stg_task.stg_container_arrival_id == $container.id
      sort   = [{field: "created_at", order: "desc"}]
      limit  = 50
      return = {type: "list"}
    } as $all_tasks

    // Get active alerts
    db.query stg_alert {
      where = (
        $db.stg_alert.stg_container_arrival_id == $container.id &&
        ($db.stg_alert.status == "ACTIVE" || $db.stg_alert.status == "ACKNOWLEDGED")
      )
      sort   = [{field: "severity", order: "desc"}, {field: "created_at", order: "desc"}]
      return = {type: "list"}
    } as $active_alerts

    // Get recent notifications
    db.query stg_notification_log {
      where  = $db.stg_notification_log.stg_container_arrival_id == $container.id
      sort   = [{field: "sent_at", order: "desc"}]
      limit  = 20
      return = {type: "list"}
    } as $notifications

    // Get location details if available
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

    // Calculate summary stats
    var $total_tasks {
      value = $all_tasks|count
    }

    var $completed_tasks {
      value = $all_tasks|array_filter:{status: "DONE"}|count
    }

    var $open_task_count {
      value = $open_tasks|count
    }

    // Return comprehensive response
    response.json {
      status_code = 200
      data        = {
        container       : $container
        location        : $location_details
        events          : $events
        open_tasks      : $open_tasks
        task_history    : $all_tasks
        active_alerts   : $active_alerts
        notifications   : $notifications
        summary         : {
          total_tasks    : $total_tasks
          completed_tasks: $completed_tasks
          open_tasks     : $open_task_count
          alert_count    : $active_alerts|count
        }
      }
    }
  }
}
