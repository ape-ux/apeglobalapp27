// Mark an alert as acknowledged by dispatch
query "acknowledge_alert" verb=POST {
  description = "Acknowledge an alert and add optional note"

  input {
    int alert_id {
      description = "Alert ID to acknowledge"
    }

    text note? filters=trim {
      description = "Optional acknowledgement note"
    }

    int user_id? {
      table = "user"
      description = "User ID acknowledging the alert"
    }
  }

  stack {
    // Get alert
    db.get stg_alert {
      field_name = "id"
      field_value = $input.alert_id
    } as $alert

    conditional {
      if ($alert) {
        // Update alert status
        db.patch stg_alert {
          field_name = "id"
          field_value = $input.alert_id
          data = {
            status: "ACKNOWLEDGED"
            acknowledged_at: now
            acknowledgement_note: $input.note
            user_id: $input.user_id
            updated_at: now
          }
        } as $updated_alert

        var $response {
          value = {
            success: true
            alert: $updated_alert
            message: "Alert acknowledged successfully"
          }
        }
      }

      else {
        throw {
          type = 404
          message = "Alert not found"
        }
      }
    }
  }

  response = $response
}
