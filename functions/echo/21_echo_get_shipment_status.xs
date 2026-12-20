// Get shipment status from Echo Global Logistics
function "echo/echo_get_shipment_status" {
  input {
    text echo_load_id filters=trim
  }

  stack {
    var $echo_username {
      value = $env.ECHO_USERNAME
    }
  
    var $echo_api_key {
      value = $env.ECHO_API_KEY
    }
  
    var $auth_header {
      value = "Basic " ~ (($echo_username ~ ":" ~ $echo_api_key)|base64_encode)
    }
  
    api.request {
      url = "https://restapi.echo.com/v2/Shipments/" ~ $input.echo_load_id
      method = "GET"
      headers = []
        |push:"Authorization: " ~ $auth_header
        |push:"Accept: application/json"
      timeout = 30
    } as $echo_response
  
    var $result {
      value = {
        echoLoadId: $echo_response.EchoLoadID,
        status: $echo_response.Status,
        statusDate: $echo_response.StatusDate,
        carrierName: $echo_response.CarrierName,
        carrierScac: $echo_response.CarrierSCAC,
        proNumber: ($echo_response.ProNumber|default:null),
        bolNumber: $echo_response.BOLNumber,
        pickupDate: ($echo_response.PickupDate|default:null),
        deliveryDate: ($echo_response.DeliveryDate|default:null),
        estimatedDeliveryDate: ($echo_response.EstimatedDeliveryDate|default:null),
        lastUpdate: $echo_response.LastUpdate
      }
    }
  
    conditional {
      if ($echo_response.CurrentLocation != null) {
        var.update $result {
          value = $result
            |set:"currentLocation":```
              {
                city: $echo_response.CurrentLocation.City,
                state: $echo_response.CurrentLocation.State,
                country: $echo_response.CurrentLocation.Country
              }
              ```
        }
      }
    }
  }

  response = $result
}