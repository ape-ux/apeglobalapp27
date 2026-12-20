// Validate address and get coordinates using Google Maps Geocoding API
function validate_address {
  input {
    text street?
    text city?
    text state?
    text zip
    text country?=US
  }

  stack {
    var $address_string {
      value = $input.street ~ ", " ~ $input.city ~ ", " ~ $input.state ~ " " ~ $input.zip ~ " " ~ $input.country
    }
  
    api.request {
      url = "https://maps.googleapis.com/maps/api/geocode/json"
      method = "GET"
      params = {}
        |set:"address":$address_string
        |set:"key":$env.GOOGLE_MAPS_KEY
    } as $google_response
  
    conditional {
      if ($google_response.response.result.status == "OK" && ($google_response.response.result.results|count) > 0) {
        var $result {
          value = $google_response.response.result.results[0]
        }
      
        var $validated_data {
          value = {
            formatted_address: $result.formatted_address
            lat              : $result.geometry.location.lat
            lng              : $result.geometry.location.lng
            place_id         : $result.place_id
            is_valid         : true
          }
        }
      
        return {
          value = $validated_data
        }
      }
    }
  
    return {
      value = {is_valid: false, error: "Address not found"}
    }
  }

  response = null
}