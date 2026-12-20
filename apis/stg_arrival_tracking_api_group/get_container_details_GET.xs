// Get detailed information for a specific container
query "get_container_details" verb=GET {
  description = "Returns detailed container information including milestones and alerts"

  input {
    text container_number filters=trim {
      description = "Container number to look up"
    }
  }

  stack {
    // Get container record
    db.query stg_container_arrival {
      where = $db.stg_container_arrival.container_number == $input.container_number
      return = {type: "single"}
    } as $container

    conditional {
      if ($container) {
        // Get associated alerts
        db.query stg_alert {
          where = $db.stg_alert.container_number == $input.container_number
          sort = {stg_alert.created_at: "desc"}
          return = {type: "list"}
        } as $alerts

        // Get milestone events
        db.query stg_milestone_event {
          where = $db.stg_milestone_event.container_number == $input.container_number
          sort = {stg_milestone_event.milestone_datetime: "desc"}
          return = {type: "list"}
        } as $milestones

        // Get STG location details
        conditional {
          if ($container.stg_location_id) {
            db.get stg_location {
              field_name = "id"
              field_value = $container.stg_location_id
            } as $stg_location
          }

          else {
            var $stg_location {
              value = null
            }
          }
        }

        // Calculate updated free time status
        conditional {
          if ($container.lcl_free_time_expires) {
            function.run "stg/calculate_free_time_status" {
              input = {
                lfd_date: $container.lcl_free_time_expires
                reference_date: now
              }
            } as $warehouse_lfd_status
          }

          else {
            var $warehouse_lfd_status {
              value = null
            }
          }
        }

        conditional {
          if ($container.pier_lfd) {
            function.run "stg/calculate_free_time_status" {
              input = {
                lfd_date: $container.pier_lfd
                reference_date: now
              }
            } as $pier_lfd_status
          }

          else {
            var $pier_lfd_status {
              value = null
            }
          }
        }

        var $response {
          value = {
            container: $container
            stg_location: $stg_location
            warehouse_lfd_status: $warehouse_lfd_status
            pier_lfd_status: $pier_lfd_status
            alerts: $alerts
            milestones: $milestones
            retrieved_at: now
          }
        }
      }

      else {
        throw {
          type = 404
          message = "Container not found: " & $input.container_number
        }
      }
    }
  }

  response = $response
}
