function "api/Places" {
  input {
    text location? filters=trim
  }

  stack {
    api.request {
      url = "https://places.googleapis.com/v1/places:searchText"
      method = "POST"
      params = {}
        |set:"textQuery":$input.location
        |set:"languageCode":"en"
      headers = []
        |push:"Content-Type: application/json"
        |push:"X-Goog-Api-Key: " ~ $env.GOOGLE_MAPS_KEY
        |push:"X-Goog-FieldMask: places.location,places.displayName,places.formattedAddress"
    } as $api1
  
    var $has_places {
      value = ($api1.places|is_null) ? false : (($api1.places|count) > 0)
    }
  
    var $lat {
      value = 0
    }
  
    var $lng {
      value = 0
    }
  
    var $name {
      value = ""
    }
  
    var $formatted_address {
      value = ""
    }
  
    conditional {
      if ($has_places) {
        var $place {
          value = $api1.places[0]
        }
      
        var.update $lat {
          value = $place.location.latitude
        }
      
        var.update $lng {
          value = $place.location.longitude
        }
      
        var $display_name_text {
          value = ($place.displayName.text|is_null) ? "" : $place.displayName.text
        }
      
        conditional {
          if ($display_name_text != "") {
            var.update $name {
              value = $display_name_text
            }
          }
        
          else {
            var.update $name {
              value = $place.formattedAddress
            }
          }
        }
      
        var.update $formatted_address {
          value = $place.formattedAddress
        }
      }
    }
  
    var $is_valid {
      value = $has_places
    }
  
    var $location_object {
      value = {
        valid           : $is_valid
        lat             : $lat
        long            : $lng
        name            : $name
        formattedAddress: $formatted_address
        query           : $input.location
        raw             : $api1
      }
    }
  }

  response = $location_object
}