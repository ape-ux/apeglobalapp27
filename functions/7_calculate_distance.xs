function calculate_distance {
  input {
    text OriginZipCode filters=trim
    text DestinationZipCode filters=trim
  }

  stack {
    api.request {
      url = "https://maps.googleapis.com/maps/api/distancematrix/json"
      method = "GET"
      params = {
        origins     : $input.OriginZipCode
        destinations: $input.DestinationZipCode
        key         : $env.GOOGLE_MAPS_KEY
      }
    
      headers = []|push:"Accept: application/json"
    } as $distance_api_response
  
    var $distance_result {
      value = $distance_api_response.response
    }
  }

  response = $distance_result
}