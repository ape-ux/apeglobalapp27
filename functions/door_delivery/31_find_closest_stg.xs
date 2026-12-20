// Find closest STG location to delivery address using util.geo_distance
// Finds the closest Storage (STG) facility to a given delivery location using latitude/longitude coordinates
function "door_delivery/find_closest_stg" {
  input {
    decimal delivery_lat
    decimal delivery_lng
  }

  stack {
    db.query stg_location {
      return = {type: "list"}
    } as $stg_locations
  
    precondition (($stg_locations|count) > 0) {
      error_type = "notfound"
      error = "No active STG locations found in database"
    }
  
    var $closest_location {
      value = null
    }
  
    var $min_distance {
      value = 999999999
    }
  
    foreach ($stg_locations) {
      each as $location {
        conditional {
          if ($location.latitude != null && $location.longitude != null && $location.is_active) {
            util.geo_distance {
              latitude_1 = $input.delivery_lat
              longitude_1 = $input.delivery_lng
              latitude_2 = $location.latitude
              longitude_2 = $location.longitude
            } as $distance_km
          
            var $distance {
              value = $distance_km * 0.621371
            }
          
            conditional {
              if ($distance < $min_distance) {
                var.update $min_distance {
                  value = $distance
                }
              
                var.update $closest_location {
                  value = $location
                }
              }
            }
          }
        }
      }
    }
  
    precondition ($closest_location != null) {
      error_type = "notfound"
      error = "Could not find any STG locations with valid coordinates"
    }
  }

  response = {
    location      : ```
      {
        id: $closest_location.id
        code: $closest_location.code
        name: $closest_location.name
        address: $closest_location.address
        city: $closest_location.city
        state: $closest_location.state
        zip_code: $closest_location.zip_code
        latitude: $closest_location.latitude
        longitude: $closest_location.longitude
        port_affiliation: $closest_location.port_affiliation
        free_time_days: $closest_location.free_time_days
        daily_storage_rate: $closest_location.daily_storage_rate
      }
      ```
    distance_miles: $min_distance|round:2
  }
}