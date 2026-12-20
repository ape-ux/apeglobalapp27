// Get tracking events for a shipment from Echo Global Logistics
function "echo/echo_get_tracking" {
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
      url = "https://restapi.echo.com/v2/shipments/" ~ $input.echo_load_id ~ "/tracking"
      method = "GET"
      headers = []
        |push:"Authorization: " ~ $auth_header
        |push:"Accept: application/json"
      timeout = 30
    } as $echo_response
  
    var $events {
      value = []
    }
  
    foreach ($echo_response.Events) {
      each as $event {
        var $transformed_event {
          value = {
            date: $event.EventDate,
            time: $event.EventTime,
            type: $event.EventType,
            description: $event.EventDescription,
            location: {
              city: $event.Location.City,
              state: $event.Location.State,
              country: $event.Location.Country
            },
            signedBy: ($event.SignedBy|default:null)
          }
        }
      
        array.push $events {
          value = $transformed_event
        }
      }
    }
  
    var $result {
      value = {
        echoLoadId: $echo_response.EchoLoadID,
        proNumber: $echo_response.ProNumber,
        bolNumber: $echo_response.BOLNumber,
        status: $echo_response.Status,
        carrierName: $echo_response.CarrierName,
        carrierScac: $echo_response.CarrierSCAC,
        origin: {
          city: $echo_response.OriginCity,
          state: $echo_response.OriginState
        },
        destination: {
          city: $echo_response.DestinationCity,
          state: $echo_response.DestinationState
        },
        pickupDate: ($echo_response.PickupDate|default:null),
        deliveryDate: ($echo_response.DeliveryDate|default:null),
        estimatedDeliveryDate: ($echo_response.EstimatedDeliveryDate|default:null),
        events: $events,
        latestEvent: ($events|first|default:null)
      }
    }
  }

  response = $result
}