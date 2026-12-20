function "admin/update_stg_coordinates" {
  input {
  }

  stack {
    db.query stg_location {
      return = {type: "list"}
    } as $locations
  
    var $updated_count {
      value = 0
    }
  
    var $skipped_count {
      value = 0
    }
  
    var $results {
      value = []
    }
  
    var $skipped {
      value = []
    }
  
    foreach ($locations) {
      each as $loc {
        var $has_zip {
          value = ($loc.zip_code != null && ($loc.zip_code|to_text|strlen) > 0)
        }
      
        conditional {
          if ($has_zip) {
            try_catch {
              try {
                function.run "api/geocode_zipcode" {
                  input = {zipCode: $loc.zip_code|to_text, country: "US"}
                } as $geo
              
                conditional {
                  if ($geo.valid && $geo.latitude != 0) {
                    db.edit stg_location {
                      field_name = "id"
                      field_value = $loc.id
                      data = {latitude: $geo.latitude, longitude: $geo.longitude}
                    } as $edit
                  
                    var.update $updated_count {
                      value = $updated_count + 1
                    }
                  
                    var.update $results {
                      value = $results
                        |push:```
                          {
                            code: $loc.code,
                            zip: $loc.zip_code,
                            lat: $geo.latitude,
                            lng: $geo.longitude,
                            status: "updated"
                          }
                          ```
                    }
                  }
                
                  else {
                    var.update $skipped_count {
                      value = $skipped_count + 1
                    }
                  
                    var.update $skipped {
                      value = $skipped
                        |push:```
                          {
                            code: $loc.code,
                            zip: $loc.zip_code,
                            reason: "geocode_failed"
                          }
                          ```
                    }
                  }
                }
              }
            
              catch {
                var.update $skipped_count {
                  value = $skipped_count + 1
                }
              
                var.update $skipped {
                  value = $skipped
                    |push:```
                      {
                        code: $loc.code,
                        zip: $loc.zip_code,
                        reason: "error: " ~ $error.message
                      }
                      ```
                }
              }
            }
          }
        
          else {
            var.update $skipped_count {
              value = $skipped_count + 1
            }
          
            var.update $skipped {
              value = $skipped
                |push:```
                  {
                    code: $loc.code,
                    zip: "",
                    reason: "empty_zip"
                  }
                  ```
            }
          }
        }
      }
    }
  }

  response = {
    total_locations: $locations|count
    updated        : $updated_count
    skipped        : $skipped_count
    updated_details: $results
    skipped_details: $skipped
  }
}