// Cancel a shipment with Echo Global Logistics
function "echo/echo_cancel_shipment" {
  input {
    text echo_load_id filters=trim
    text bol_number filters=trim
    text shipment_type filters=trim
    text reason? filters=trim
  }

  stack {
    precondition ($input.shipment_type == "LTL" || $input.shipment_type == "TL") {
      error_type = "inputerror"
      error = "Shipment type must be LTL or TL"
    }
  
    var $echo_username {
      value = $env.ECHO_USERNAME
    }
  
    var $echo_api_key {
      value = $env.ECHO_API_KEY
    }
  
    var $auth_header {
      value = "Basic " ~ (($echo_username ~ ":" ~ $echo_api_key)|base64_encode)
    }
  
    var $endpoint {
      value = "https://prod_int.echo.com/Shipments/" ~ $input.shipment_type ~ "/Cancel/Service.svc"
    }
  
    var $request_body {
      value = {
        EchoLoadID        : $input.echo_load_id
        BOLNumber         : $input.bol_number
        CancellationReason: $input.reason
      }
    }
  
    api.request {
      url = $endpoint
      method = "POST"
      params = $request_body
      headers = []
        |push:"Authorization: " ~ $auth_header
        |push:"Content-Type: application/json"
        |push:"Accept: application/json"
      timeout = 30
    } as $echo_response
  
    var $result {
      value = {
        success: $echo_response.Success,
        message: ($echo_response.Message|default:"Shipment cancelled successfully")
      }
    }
  }

  response = $result
}