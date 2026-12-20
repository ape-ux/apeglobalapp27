// Geocode all STG locations and update lat/long in database
// Loops through all stg_location records, geocodes by zip_code, and updates coordinates
function "stg/geocode_all_stg_locations" {
  input {
    bool only_missing?=true
  }

  stack {
    db.query stg_location {
      return = {type: "list"}
    } as $all_locations
  
    var $updated_count {
      value = 0
    }
  
    var $failed_count {
      value = 0
    }
  
    var $skipped_count {
      value = 0
    }
  
    var $results {
      value = []
    }
  
    foreach ($all_locations) {
      each as $location {
        conditional {
          if ($input.only_missing && $location.latitude != null && $location.longitude != null) {
            var.update $skipped_count {
              value = $skipped_count + 1
            }
          }
        
          else {
            conditional {
              if ($location.zip_code != null && $location.zip_code != "") {
                api.request {
                  url = "https://maps.googleapis.com/maps/api/geocode/json"
                  method = "GET"
                  params = {
                    address: $location.zip_code ~ ", USA"
                    key    : $env.GOOGLE_MAPS_API_KEY
                  }
                } as $geocode_response
              
                var $geo_status {
                  value = $geocode_response.status ?? "ERROR"
                }
              
                var $geo_results_count {
                  value = ($geocode_response.results ?? [])|count
                }
              
                conditional {
                  if ($geo_status == "OK" && $geo_results_count > 0) {
                    var $lat {
                      value = $geocode_response.results[0].geometry.location.lat
                    }
                  
                    var $lng {
                      value = $geocode_response.results[0].geometry.location.lng
                    }
                  
                    db.edit stg_location {
                      field_name = "id"
                      field_value = $location.id
                      data = {latitude: $lat, longitude: $lng, updated_at: "now"}
                    } as $update_result
                  
                    var.update $updated_count {
                      value = $updated_count + 1
                    }
                  
                    var.update $results {
                      value = $results
                        |push:```
                          {
                            id: $location.id,
                            code: $location.code,
                            port: $location.port,
                            zip_code: $location.zip_code,
                            latitude: $lat,
                            longitude: $lng,
                            status: "updated"
                          }
                          ```
                    }
                  }
                
                  else {
                    var.update $failed_count {
                      value = $failed_count + 1
                    }
                  
                    var.update $results {
                      value = $results
                        |push:```
                          {
                            id: $location.id,
                            code: $location.code,
                            zip_code: $location.zip_code,
                            status: "failed",
                            error: $geo_status
                          }
                          ```
                    }
                  }
                }
              }
            
              else {
                var.update $failed_count {
                  value = $failed_count + 1
                }
              
                var.update $results {
                  value = $results
                    |push:```
                      {
                        id: $location.id,
                        code: $location.code,
                        status: "failed",
                        error: "No zip_code available"
                      }
                      ```
                }
              }
            }
          }
        }
      }
    }
  }

  response = {
    success        : true
    total_locations: $all_locations|count
    updated        : $updated_count
    failed         : $failed_count
    skipped        : $skipped_count
    details        : $results
  }
}