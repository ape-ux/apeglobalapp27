// Calculates and updates the Last Free Day (LFD) for HBL/Lot based on STG location rules.
function "container_track/calculate_lfd" {
  input {
    int container_id
  }

  stack {
    db.get container_track {
      field_name = "id"
      field_value = $input.container_id
    } as $container
  
    precondition ($container != null) {
      error_type = "notfound"
      error = "Container not found"
    }
  
    group {
      stack {
        conditional {
          if ($container.cfs_location != null) {
            db.query stg_location {
              where = $db.stg_location.code == $container.cfs_location
              return = {type: "single"}
            } as $stg_location
          
            conditional {
              if ($stg_location != null && $container.available_at_stg != null) {
                var $free_days {
                  value = $stg_location.free_time_days
                }
              
                var $availability_date {
                  value = $container.available_at_stg|to_timestamp
                }
              
                var $lfd_date {
                  value = ($availability_date|add_secs_to_timestamp:($free_days * 86400))|format_timestamp:"Y-m-d"
                }
              
                db.edit container_track {
                  field_name = "id"
                  field_value = $container.id
                  data = {lfd_hbl_lot_date: $lfd_date}
                } as $container
              }
            }
          }
        }
      }
    }
  }

  response = $container
}