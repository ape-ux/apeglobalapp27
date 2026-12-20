// Zip Code Validation + Geocoding
function "api/geocode_zipcode" {
  input {
    text zipCode filters=trim
    text country?=US filters=trim
  }

  stack {
    var $components {
      value = "country:" ~ $input.country
    }
  
    var $status {
      value = "ERROR"
    }
  
    var $has_results {
      value = false
    }
  
    var $city {
      value = ""
    }
  
    var $state {
      value = ""
    }
  
    var $postal_code {
      value = ""
    }
  
    var $country_code {
      value = ""
    }
  
    var $lat {
      value = 0
    }
  
    var $lng {
      value = 0
    }
  
    var $raw_response {
      value = null
    }
  
    try_catch {
      try {
        api.request {
          url = "https://maps.googleapis.com/maps/api/geocode/json"
          method = "GET"
          params = {}
            |set:"address":$input.zipCode
            |set:"components":$components
            |set:"key":$env.GOOGLE_MAPS_KEY
          headers = []|push:"Accept: application/json"
        } as $api1
      
        var.update $raw_response {
          value = $api1.response.result
        }
      
        conditional {
          if ($api1.response.result != null) {
            var.update $status {
              value = $api1.response.result|get:"status":"ERROR"
            }
          
            var $results_array {
              value = $api1.response.result|get:"results":[]
            }
          
            var.update $has_results {
              value = ($results_array|count) > 0
            }
          
            conditional {
              if ($status == "OK" && $has_results) {
                var $first_result {
                  value = $results_array[0]
                }
              
                var $geometry {
                  value = $first_result|get:"geometry":{}
                }
              
                var $location {
                  value = $geometry|get:"location":{}
                }
              
                var.update $lat {
                  value = $location|get:"lat":0
                }
              
                var.update $lng {
                  value = $location|get:"lng":0
                }
              
                var $components_arr {
                  value = $first_result|get:"address_components":[]
                }
              
                foreach ($components_arr) {
                  each as $comp {
                    var $types {
                      value = $comp|get:"types":[]
                    }
                  
                    var $type0 {
                      value = $types[0]
                    }
                  
                    var $long_name {
                      value = $comp|get:"long_name":""
                    }
                  
                    var $short_name {
                      value = $comp|get:"short_name":""
                    }
                  
                    conditional {
                      if ($type0 == "locality") {
                        var.update $city {
                          value = $long_name
                        }
                      }
                    }
                  
                    conditional {
                      if ($type0 == "administrative_area_level_1") {
                        var.update $state {
                          value = $short_name
                        }
                      }
                    }
                  
                    conditional {
                      if ($type0 == "postal_code") {
                        var.update $postal_code {
                          value = $long_name
                        }
                      }
                    }
                  
                    conditional {
                      if ($type0 == "country") {
                        var.update $country_code {
                          value = $short_name
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    
      catch {
        var.update $status {
          value = "API_ERROR"
        }
      }
    }
  
    var $is_valid {
      value = ($status == "OK" && $postal_code != "")
    }
  }

  response = {
    valid     : $is_valid
    status    : $status
    inputZip  : $input.zipCode
    postalCode: $postal_code
    city      : $city
    state     : $state
    country   : $country_code
    latitude  : $lat
    longitude : $lng
    raw       : $raw_response
  }

  tags = ["location", "zipcode", "country", "geocode"]
  cache = {
    ttl       : 3600
    input     : true
    auth      : true
    datasource: true
    ip        : false
    headers   : []
    env       : []
  }
}