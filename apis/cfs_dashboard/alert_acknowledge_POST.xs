// POST /cfs/alerts/:alert_id/acknowledge - Acknowledge alert
api "POST /alerts/:alert_id/acknowledge" {
  metadata {
    description = "Acknowledge an alert (mark as seen by operator)"
  }

  inputs {
    int alert_id

    // Optional acknowledgement note
    text acknowledgement_note?

    // User who is acknowledging (optional)
    int user_id?
  }

  stack {
    // Get existing alert
    db.query stg_alert {
      where  = $db.stg_alert.id == $inputs.alert_id
      return = {type: "single"}
    } as $existing_alert

    // Handle not found
    conditional {
      if (!$existing_alert) {
        response.json {
          status_code = 404
          error       = "Alert not found"
          message     = "Alert with ID " & $inputs.alert_id & " not found"
        }
      }
    }

    // Check if already acknowledged
    conditional {
      if ($existing_alert.status == "ACKNOWLEDGED" || $existing_alert.acknowledged_at) {
        response.json {
          status_code = 200
          message     = "Alert already acknowledged"
          data        = $existing_alert
          warning     = "This alert was already acknowledged on " & $existing_alert.acknowledged_at
        }
      }
    }

    // Build update data
    var $update_data {
      value = {
        status             : "ACKNOWLEDGED"
        acknowledged_at    : now
        acknowledgement_note: $inputs.acknowledgement_note
        updated_at         : now
      }
    }

    // Add user_id if provided
    conditional {
      if ($inputs.user_id) {
        var.update $update_data.user_id {
          value = $inputs.user_id
        }
      }
    }

    // Perform update
    db.patch stg_alert {
      field_name  = "id"
      field_value = $inputs.alert_id
      data        = $update_data
    } as $updated_alert

    // Log event to container if container-related alert
    conditional {
      if ($existing_alert.stg_container_arrival_id) {
        db.add stg_container_event {
          data = {
            stg_container_arrival_id: $existing_alert.stg_container_arrival_id
            container_number        : $existing_alert.container_number
            event_type              : "ALERT_TRIGGERED"
            payload                 : {
              alert_id        : $inputs.alert_id
              alert_type      : $existing_alert.alert_type
              severity        : $existing_alert.severity
              status          : "ACKNOWLEDGED"
              acknowledged_at : now
              acknowledged_by : $inputs.user_id
              note            : $inputs.acknowledgement_note
            }
            event_at: now
            user_id : $inputs.user_id
          }
        }
      }
    }

    // Return updated alert
    response.json {
      status_code = 200
      message     = "Alert acknowledged successfully"
      data        = $updated_alert
    }
  }
}
