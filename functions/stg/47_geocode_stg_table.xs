// Geocode a specific STG table and update lat/long in database
// Supports: stg_location, stg_partner_locations, stg_facility_fees
function "stg/geocode_stg_table" {
  input {
    text table_name
    bool only_missing?=true
  }

  stack {
    precondition ($input.table_name == "stg_location" || $input.table_name == "stg_partner_locations" || $input.table_name == "stg_facility_fees") {
      error_type = "inputerror"
      error = "Invalid table_name. Must be: stg_location, stg_partner_locations, or stg_facility_fees"
    }
  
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
        var $has_coords {
          value = ($location.latitude != null && $location.longitude != null)
        }
      
        var $has_zip {
          value = ($location.zip_code != null && $location.zip_code != "")
        }
      
        conditional {
          if ($input.only_missing && $has_coords) {
            math.add $skipped_count {
              value = 1
            }
          }
        
          else {
            conditional {
              if ($has_zip) {
                api.request {
                  url = "https://maps.googleapis.com/maps/api/geocode/json"
                  method = "GET"
                  params = {
                    address: $location.zip_code ~ ", USA"
                    key    : $env.GOOGLE_MAPS_API_KEY
                  }
                } as $geocode_response
              
                var $geo_status {
                  value = $geocode_response.response.result.status|first_notnull:"ERROR"
                }
              
                var $geo_results {
                  value = $geocode_response.response.result.results|first_notnull:[]
                }
              
                var $geo_results_count {
                  value = $geo_results|count
                }
              
                conditional {
                  if ($geo_status == "OK" && $geo_results_count > 0) {
                    var $lat {
                      value = $geo_results[0].geometry.location.lat
                    }
                  
                    var $lng {
                      value = $geo_results[0].geometry.location.lng
                    }
                  
                    db.edit stg_location {
                      field_name = "id"
                      field_value = $location.id
                      data = {latitude: $lat, longitude: $lng}
                    } as $update_result
                  
                    math.add $updated_count {
                      value = 1
                    }
                  
                    var $result_item {
                      value = {
                        id       : $location.id
                        code     : $location.code
                        port     : $location.port
                        zip_code : $location.zip_code
                        latitude : $lat
                        longitude: $lng
                        status   : "updated"
                      }
                    }
                  
                    array.push $results {
                      value = $result_item
                    }
                  }
                
                  else {
                    math.add $failed_count {
                      value = 1
                    }
                  
                    var $result_item {
                      value = {
                        id      : $location.id
                        code    : $location.code
                        zip_code: $location.zip_code
                        status  : "failed"
                        error   : $geo_status
                      }
                    }
                  
                    array.push $results {
                      value = $result_item
                    }
                  }
                }
              }
            
              else {
                math.add $failed_count {
                  value = 1
                }
              
                var $result_item {
                  value = {
                    id    : $location.id
                    code  : $location.code
                    status: "failed"
                    error : "No zip_code available"
                  }
                }
              
                array.push $results {
                  value = $result_item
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
    table          : $input.table_name
    total_locations: $all_locations|count
    updated        : $updated_count
    failed         : $failed_count
    skipped        : $skipped_count
    details        : $results
  }
}