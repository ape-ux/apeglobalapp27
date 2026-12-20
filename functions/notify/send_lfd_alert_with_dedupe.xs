// Send LFD alert notification with deduplication
// Prevents sending duplicate alerts for same container/status on same day
function "notify/send_lfd_alert_with_dedupe" {
  description = "Send email/WhatsApp/Telegram alert with dedupe logic to prevent spam"

  inputs {
    int stg_container_arrival_id
    text container_number
    text alert_level  // INFO, WARNING, CRITICAL, URGENT
    text recipient
    text notification_type?="EMAIL"  // EMAIL, WHATSAPP, TELEGRAM, SMS
    text subject?
    text message_body?
  }

  stack {
    var $sent {
      value = false
    }

    var $notification_id {
      value = null
    }

    var $error_message {
      value = null
    }

    // Build dedupe key: containerNumber_alertLevel_YYYY-MM-DD
    var $today {
      value = now|format_timestamp:"YYYY-MM-DD":"UTC"
    }

    var $dedupe_key {
      value = $inputs.container_number & "_" & $inputs.alert_level & "_" & $today
    }

    // Check if already sent today
    db.query stg_notification_log {
      where  = $db.stg_notification_log.dedupe_key == $dedupe_key
      return = {type: "single"}
    } as $existing_notification

    conditional {
      if ($existing_notification) {
        // Already sent today, skip
        debug.log {
          value = "Skipping notification for " & $inputs.container_number & " - already sent today (dedupe_key: " & $dedupe_key & ")"
        }

        return {
          sent          : false
          skipped       : true
          reason        : "already_sent_today"
          dedupe_key    : $dedupe_key
          existing_notification_id: $existing_notification.id
          sent_at       : $existing_notification.sent_at
        }
      }
      else {
        // Not sent today, proceed with sending

        // Build default subject if not provided
        var $final_subject {
          value = $inputs.subject
        }

        conditional {
          if (!$inputs.subject) {
            var.update $final_subject {
              value = "[STG LFD ALERT] " & $inputs.alert_level & " - Container " & $inputs.container_number
            }
          }
        }

        // Build default message if not provided
        var $final_message {
          value = $inputs.message_body
        }

        conditional {
          if (!$inputs.message_body) {
            var.update $final_message {
              value = "Container " & $inputs.container_number & " has reached " & $inputs.alert_level & " status. Please take immediate action to avoid demurrage charges."
            }
          }
        }

        // Send notification based on type
        var $send_success {
          value = false
        }

        conditional {
          if ($inputs.notification_type == "EMAIL") {
            try_catch {
              try {
                // Send via SendGrid
                api.request {
                  url    = "https://api.sendgrid.com/v3/mail/send"
                  method = "POST"
                  headers = {
                    "Content-Type" : "application/json"
                    "Authorization": "Bearer " & $env.SENDGRID_API_KEY
                  }
                  params = {
                    personalizations: [{
                      to     : [{email: $inputs.recipient}]
                      subject: $final_subject
                    }]
                    from   : {
                      email: "alerts@freightflow.pro"
                      name : "FreightFlow LFD Monitor"
                    }
                    content: [{
                      type : "text/html"
                      value: "<html><body><h2>" & $final_subject & "</h2><p>" & $final_message & "</p><p>Container: <strong>" & $inputs.container_number & "</strong></p><p>Alert Level: <strong>" & $inputs.alert_level & "</strong></p><p>Timestamp: " & now & "</p><hr><p style='color: #888; font-size: 12px;'>FreightFlow Pro - STG CFS Tracking & LFD Monitor</p></body></html>"
                    }]
                  }
                } as $email_response

                conditional {
                  if ($email_response.status_code == 202) {
                    var.update $send_success {
                      value = true
                    }

                    var.update $notification_id {
                      value = $email_response.headers["X-Message-Id"]
                    }

                    debug.log {
                      value = "Email sent successfully to " & $inputs.recipient & " for container " & $inputs.container_number
                    }
                  }
                  else {
                    var.update $error_message {
                      value = "SendGrid returned status " & $email_response.status_code
                    }

                    debug.log {
                      value = "Email send failed: " & $error_message
                    }
                  }
                }
              }

              catch ($error) {
                var.update $error_message {
                  value = $error.message
                }

                debug.log {
                  value = "Email send exception: " & $error_message
                }
              }
            }
          }
          elseif ($inputs.notification_type == "WHATSAPP") {
            // TODO: Implement WhatsApp via Twilio API
            var.update $error_message {
              value = "WhatsApp notifications not yet implemented"
            }
            debug.log {
              value = $error_message
            }
          }
          elseif ($inputs.notification_type == "TELEGRAM") {
            // TODO: Implement Telegram Bot API
            var.update $error_message {
              value = "Telegram notifications not yet implemented"
            }
            debug.log {
              value = $error_message
            }
          }
          elseif ($inputs.notification_type == "SMS") {
            // TODO: Implement SMS via Twilio
            var.update $error_message {
              value = "SMS notifications not yet implemented"
            }
            debug.log {
              value = $error_message
            }
          }
          else {
            var.update $error_message {
              value = "Unknown notification type: " & $inputs.notification_type
            }
          }
        }

        // Log notification to dedupe table
        db.add stg_notification_log {
          data = {
            stg_container_arrival_id: $inputs.stg_container_arrival_id
            container_number        : $inputs.container_number
            notification_type       : $inputs.notification_type
            recipient               : $inputs.recipient
            alert_level             : $inputs.alert_level
            subject                 : $final_subject
            message_body            : $final_message
            sent_successfully       : $send_success
            error_message           : $error_message
            dedupe_key              : $dedupe_key
            sent_at                 : now
            created_at              : now
            external_id             : $notification_id
            metadata                : {
              send_attempt: now
              status_code : $email_response.status_code
            }
          }
        } as $logged_notification

        var.update $sent {
          value = $send_success
        }

        return {
          sent          : $sent
          skipped       : false
          notification_id: $logged_notification.id
          dedupe_key    : $dedupe_key
          external_id   : $notification_id
          error         : $error_message
          recipient     : $inputs.recipient
          notification_type: $inputs.notification_type
        }
      }
    }
  }
}
