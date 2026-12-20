// Distance Calculation Function
function "api/calculate_distance" {
  input {
    text OriginZipCode filters=trim
    text DestinationZipCode filters=trim
  }

  stack {
    api.request {
      url = "https://maps.googleapis.com/maps/api/distancematrix/json"
      method = "GET"
      params = {}
        |set:"origins":$input.OriginZipCode
        |set:"destinations":$input.DestinationZipCode
        |set:"units":"imperial"
        |set:"key":$env.GOOGLE_MAPS_KEY
      headers = []|push:"Accept: application/json"
    } as $api1
  
    var $status {
      value = $api1.status
    }
  
    var $is_valid {
      value = false
    }
  
    var $distance_meters {
      value = 0
    }
  
    var $distance_miles {
      value = 0
    }
  
    var $distance_text {
      value = ""
    }
  
    var $duration_seconds {
      value = 0
    }
  
    var $duration_minutes {
      value = 0
    }
  
    var $duration_text {
      value = ""
    }
  
    var $has_rows {
      value = ($api1.rows|is_null) ? false : ($api1.rows|count > 0)
    }
  
    conditional {
      if ($status == "OK" && $has_rows) {
        var $first_row {
          value = $api1.rows[0]
        }
      
        var $has_elements {
          value = ($first_row.elements|is_null) ? false : ($first_row.elements|count > 0)
        }
      
        conditional {
          if ($has_elements) {
            var $element {
              value = $first_row.elements[0]
            }
          
            var $element_status {
              value = $element.status
            }
          
            conditional {
              if ($element_status == "OK") {
                var.update $distance_meters {
                  value = $element.distance.value
                }
              
                var.update $distance_text {
                  value = $element.distance.text
                }
              
                var.update $duration_seconds {
                  value = $element.duration.value
                }
              
                var.update $duration_text {
                  value = $element.duration.text
                }
              
                var.update $distance_miles {
                  value = $distance_meters * 0.000621371
                }
              
                var.update $duration_minutes {
                  value = $duration_seconds / 60
                }
              
                var.update $is_valid {
                  value = true
                }
              }
            }
          }
        }
      }
    }
  }

  response = {
    valid          : $is_valid
    status         : $status
    originZip      : $input.OriginZipCode
    destinationZip : $input.DestinationZipCode
    distanceMeters : $distance_meters
    distanceMiles  : $distance_miles
    distanceText   : $distance_text
    durationSeconds: $duration_seconds
    durationMinutes: $duration_minutes
    durationText   : $duration_text
    raw            : $api1  // keep for debugging / logs
  }
}