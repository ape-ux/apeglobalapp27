// Generate alerts for containers based on free time and lifecycle status
function "stg/generate_stg_alerts" {
  description = "Generate alerts for all active containers based on LFD and lifecycle issues"

  input {}

  stack {
    // Get all active containers
    db.query stg_container_arrival {
      where = $db.stg_container_arrival.is_active == true
      return = {type: "list"}
    } as $containers

    var $alerts_created {
      value = 0
      description = "Counter for new alerts"
    }

    var $alerts_resolved {
      value = 0
      description = "Counter for resolved alerts"
    }

    // Process each container
    foreach ($containers) {
      each as $container {
      var $container_alerts {
        value = []
        description = "Alerts for this container"
      }

      // Check warehouse LFD status
      conditional {
        if ($container.lcl_free_time_expires) {
          function.run "stg/calculate_free_time_status" {
            input = {
              lfd_date: $container.lcl_free_time_expires
              reference_date: now
            }
          } as $warehouse_status

          conditional {
            if ($warehouse_status.status == "OVERDUE") {
              var $alert_data {
                value = {
                  stg_container_arrival_id: $container.id
                  container_number: $container.container_number
                  job_number: $container.job_number
                  cfs_code: $container.cfs_code
                  alert_type: "WAREHOUSE_LFD_OVERDUE"
                  severity: "URGENT"
                  status: "ACTIVE"
                  alert_message: "Container " & $container.container_number & " warehouse LFD OVERDUE"
                  alert_details: $warehouse_status.message
                  trigger_date: $container.lcl_free_time_expires
                  days_until_deadline: $warehouse_status.days_remaining
                }
              }

              array.add $container_alerts {
                value = $alert_data
              }
            }

            else_if ($warehouse_status.status == "CRITICAL") {
              var $alert_data {
                value = {
                  stg_container_arrival_id: $container.id
                  container_number: $container.container_number
                  job_number: $container.job_number
                  cfs_code: $container.cfs_code
                  alert_type: "WAREHOUSE_LFD_CRITICAL"
                  severity: "CRITICAL"
                  status: "ACTIVE"
                  alert_message: "Container " & $container.container_number & " warehouse LFD critical"
                  alert_details: $warehouse_status.message
                  trigger_date: $container.lcl_free_time_expires
                  days_until_deadline: $warehouse_status.days_remaining
                }
              }

              array.add $container_alerts {
                value = $alert_data
              }
            }

            else_if ($warehouse_status.status == "WARNING") {
              var $alert_data {
                value = {
                  stg_container_arrival_id: $container.id
                  container_number: $container.container_number
                  job_number: $container.job_number
                  cfs_code: $container.cfs_code
                  alert_type: "WAREHOUSE_LFD_WARNING"
                  severity: "WARNING"
                  status: "ACTIVE"
                  alert_message: "Container " & $container.container_number & " warehouse LFD approaching"
                  alert_details: $warehouse_status.message
                  trigger_date: $container.lcl_free_time_expires
                  days_until_deadline: $warehouse_status.days_remaining
                }
              }

              array.add $container_alerts {
                value = $alert_data
              }
            }
          }
        }
      }

      // Check pier LFD status
      conditional {
        if ($container.pier_lfd) {
          function.run "stg/calculate_free_time_status" {
            input = {
              lfd_date: $container.pier_lfd
              reference_date: now
            }
          } as $pier_status

          conditional {
            if ($pier_status.status == "OVERDUE") {
              var $alert_data {
                value = {
                  stg_container_arrival_id: $container.id
                  container_number: $container.container_number
                  job_number: $container.job_number
                  cfs_code: $container.cfs_code
                  alert_type: "PIER_LFD_OVERDUE"
                  severity: "URGENT"
                  status: "ACTIVE"
                  alert_message: "Container " & $container.container_number & " pier LFD OVERDUE"
                  alert_details: $pier_status.message
                  trigger_date: $container.pier_lfd
                  days_until_deadline: $pier_status.days_remaining
                }
              }

              array.add $container_alerts {
                value = $alert_data
              }
            }

            else_if ($pier_status.status == "CRITICAL") {
              var $alert_data {
                value = {
                  stg_container_arrival_id: $container.id
                  container_number: $container.container_number
                  job_number: $container.job_number
                  cfs_code: $container.cfs_code
                  alert_type: "PIER_LFD_CRITICAL"
                  severity: "CRITICAL"
                  status: "ACTIVE"
                  alert_message: "Container " & $container.container_number & " pier LFD critical"
                  alert_details: $pier_status.message
                  trigger_date: $container.pier_lfd
                  days_until_deadline: $pier_status.days_remaining
                }
              }

              array.add $container_alerts {
                value = $alert_data
              }
            }

            else_if ($pier_status.status == "WARNING") {
              var $alert_data {
                value = {
                  stg_container_arrival_id: $container.id
                  container_number: $container.container_number
                  job_number: $container.job_number
                  cfs_code: $container.cfs_code
                  alert_type: "PIER_LFD_WARNING"
                  severity: "WARNING"
                  status: "ACTIVE"
                  alert_message: "Container " & $container.container_number & " pier LFD approaching"
                  alert_details: $pier_status.message
                  trigger_date: $container.pier_lfd
                  days_until_deadline: $pier_status.days_remaining
                }
              }

              array.add $container_alerts {
                value = $alert_data
              }
            }
          }
        }
      }

      // Check if stuck in lifecycle stage
      conditional {
        if ($container.lifecycle_stage != "DISPATCHED" && $container.days_in_current_stage) {
          var $expected_days {
            value = 5
          }

          conditional {
            if ($container.lifecycle_stage == "ARRIVED_PORT") {
              var.update $expected_days {
                value = 2
              }
            }

            else_if ($container.lifecycle_stage == "DISCHARGED") {
              var.update $expected_days {
                value = 1
              }
            }

            else_if ($container.lifecycle_stage == "AT_PIER") {
              var.update $expected_days {
                value = 3
              }
            }

            else_if ($container.lifecycle_stage == "AT_CFS") {
              var.update $expected_days {
                value = 5
              }
            }

            else_if ($container.lifecycle_stage == "STRIPPED") {
              var.update $expected_days {
                value = 2
              }
            }
          }

          conditional {
            if ($container.days_in_current_stage > $expected_days) {
              var $days_str {
                value = $container.days_in_current_stage|to_string
              }

              var $alert_data {
                value = {
                  stg_container_arrival_id: $container.id
                  container_number: $container.container_number
                  job_number: $container.job_number
                  cfs_code: $container.cfs_code
                  alert_type: "STUCK_IN_STAGE"
                  severity: "WARNING"
                  status: "ACTIVE"
                  alert_message: "Container stuck in " & $container.lifecycle_stage & " for " & $days_str & " days"
                  alert_details: "Expected max: " & ($expected_days|to_string) & " days. Current: " & $days_str & " days"
                }
              }

              array.add $container_alerts {
                value = $alert_data
              }
            }
          }
        }
      }

      // Create or update alerts
      foreach ($container_alerts as $alert) {
        // Check if alert already exists
        db.query stg_alert {
          where = $db.stg_alert.container_number == $container.container_number && $db.stg_alert.alert_type == $alert.alert_type && $db.stg_alert.status == "ACTIVE"
          return = {type: "single"}
        } as $existing_alert

        conditional {
          if ($existing_alert) {
            // Update existing alert
            db.patch stg_alert {
              field_name = "id"
              field_value = $existing_alert.id
              data = {
                alert_message: $alert.alert_message
                alert_details: $alert.alert_details
                days_until_deadline: $alert.days_until_deadline
                updated_at: now
              }
            } as $updated_alert
          }

          else {
            // Create new alert
            var.update $alert.created_at {
              value = now
            }

            db.add stg_alert {
              data = $alert
            } as $new_alert

            math.add $alerts_created {
              value = $alerts_created + 1
            }
          }
        }
      }

      // Resolve alerts that are no longer applicable
      conditional {
        if ($container.lifecycle_stage == "DISPATCHED") {
          db.query stg_alert {
            where = $db.stg_alert.container_number == $container.container_number && $db.stg_alert.status == "ACTIVE"
            return = {type: "list"}
          } as $active_alerts

          foreach ($active_alerts as $alert_to_resolve) {
            db.patch stg_alert {
              field_name = "id"
              field_value = $alert_to_resolve.id
              data = {
                status: "RESOLVED"
                resolved_at: now
                resolution_note: "Container dispatched"
              }
            } as $resolved_alert

            math.add $alerts_resolved {
              value = $alerts_resolved + 1
            }
          }
        }
      }
    }

    var $summary {
      value = {
        containers_processed: $containers|count
        alerts_created: $alerts_created
        alerts_resolved: $alerts_resolved
        timestamp: now
      }
    }
  }

  response = $summary
}
