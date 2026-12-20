// GET /cfs/tasks - Task queue listing
api "GET /tasks" {
  metadata {
    description = "Get task queue with filtering for operations dashboard"
  }

  inputs {
    // Filter by task status
    text status?="OPEN"

    // Filter by minimum priority (1-5)
    int priority_min?

    // Filter by task type
    text task_type?

    // Filter by assigned user
    int assigned_to?

    // Filter by container number
    text container_number?

    // Show overdue tasks only
    bool overdue_only?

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
          value = ($db.stg_task.status == $inputs.status)
        }
      }
    }

    // Priority filter
    conditional {
      if ($inputs.priority_min) {
        array.push $where_conditions {
          value = ($db.stg_task.priority >= $inputs.priority_min)
        }
      }
    }

    // Task type filter
    conditional {
      if ($inputs.task_type) {
        array.push $where_conditions {
          value = ($db.stg_task.task_type == $inputs.task_type)
        }
      }
    }

    // Assigned user filter
    conditional {
      if ($inputs.assigned_to) {
        array.push $where_conditions {
          value = ($db.stg_task.assigned_to == $inputs.assigned_to)
        }
      }
    }

    // Container number filter
    conditional {
      if ($inputs.container_number) {
        array.push $where_conditions {
          value = ($db.stg_task.container_number == $inputs.container_number)
        }
      }
    }

    // Overdue filter
    conditional {
      if ($inputs.overdue_only) {
        array.push $where_conditions {
          value = ($db.stg_task.due_at < now && $db.stg_task.status != "DONE")
        }
      }
    }

    // Get total count
    db.query stg_task {
      where  = $where_conditions
      return = {type: "count"}
    } as $total_count

    // Get tasks
    db.query stg_task {
      where  = $where_conditions
      sort   = [
        {field: "priority", order: "desc"}
        {field: "due_at", order: "asc"}
        {field: "created_at", order: "desc"}
      ]
      limit  = $inputs.limit
      offset = $inputs.offset
      return = {type: "list"}
    } as $tasks

    // Count by status for dashboard summary
    db.query stg_task {
      where  = $db.stg_task.status == "OPEN"
      return = {type: "count"}
    } as $open_count

    db.query stg_task {
      where  = $db.stg_task.status == "IN_PROGRESS"
      return = {type: "count"}
    } as $in_progress_count

    db.query stg_task {
      where  = ($db.stg_task.due_at < now && $db.stg_task.status != "DONE")
      return = {type: "count"}
    } as $overdue_count

    db.query stg_task {
      where  = ($db.stg_task.priority >= 4 && $db.stg_task.status != "DONE")
      return = {type: "count"}
    } as $urgent_count

    // Return response
    response.json {
      status_code = 200
      data        = {
        tasks      : $tasks
        total      : $total_count
        limit      : $inputs.limit
        offset     : $inputs.offset
        has_more   : ($inputs.offset + $inputs.limit) < $total_count
        summary    : {
          open        : $open_count
          in_progress : $in_progress_count
          overdue     : $overdue_count
          urgent      : $urgent_count
        }
      }
    }
  }
}
