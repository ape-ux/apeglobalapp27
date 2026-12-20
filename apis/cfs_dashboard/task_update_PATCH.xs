// PATCH /cfs/tasks/:task_id - Update task
api "PATCH /tasks/:task_id" {
  metadata {
    description = "Update task status, assignment, or notes"
  }

  inputs {
    int task_id

    // Optional fields to update
    text status?
    int assigned_to?
    text notes?
    text resolution_note?
    timestamp due_at?
    int priority?
  }

  stack {
    // Get existing task
    db.query stg_task {
      where  = $db.stg_task.id == $inputs.task_id
      return = {type: "single"}
    } as $existing_task

    // Handle not found
    conditional {
      if (!$existing_task) {
        response.json {
          status_code = 404
          error       = "Task not found"
          message     = "Task with ID " & $inputs.task_id & " not found"
        }
      }
    }

    // Build update data
    var $update_data {
      value = {
        updated_at: now
      }
    }

    // Update status
    conditional {
      if ($inputs.status) {
        var.update $update_data.status {
          value = $inputs.status
        }

        // If marking as DONE, set completion timestamp
        conditional {
          if ($inputs.status == "DONE") {
            var.update $update_data.completed_at {
              value = now
            }
          }
        }
      }
    }

    // Update assigned_to
    conditional {
      if ($inputs.assigned_to) {
        var.update $update_data.assigned_to {
          value = $inputs.assigned_to
        }
      }
    }

    // Update notes
    conditional {
      if ($inputs.notes) {
        var.update $update_data.notes {
          value = $inputs.notes
        }
      }
    }

    // Update resolution_note
    conditional {
      if ($inputs.resolution_note) {
        var.update $update_data.resolution_note {
          value = $inputs.resolution_note
        }
      }
    }

    // Update due_at
    conditional {
      if ($inputs.due_at) {
        var.update $update_data.due_at {
          value = $inputs.due_at
        }
      }
    }

    // Update priority
    conditional {
      if ($inputs.priority) {
        var.update $update_data.priority {
          value = $inputs.priority
        }
      }
    }

    // Perform update
    db.patch stg_task {
      field_name  = "id"
      field_value = $inputs.task_id
      data        = $update_data
    } as $updated_task

    // Log event if container-related task was completed
    conditional {
      if ($inputs.status == "DONE" && $existing_task.stg_container_arrival_id) {
        db.add stg_container_event {
          data = {
            stg_container_arrival_id: $existing_task.stg_container_arrival_id
            container_number        : $existing_task.container_number
            event_type              : "TASK_CREATED"
            payload                 : {
              task_id  : $inputs.task_id
              task_type: $existing_task.task_type
              status   : "DONE"
              completed: now
            }
            event_at: now
          }
        }
      }
    }

    // Return updated task
    response.json {
      status_code = 200
      message     = "Task updated successfully"
      data        = $updated_task
    }
  }
}
