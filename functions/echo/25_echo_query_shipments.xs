// Query/search shipments from Echo Global Logistics
function "echo/echo_query_shipments" {
  input {
    json echo_load_ids?
    json bol_numbers?
    json pro_numbers?
    json customer_references?
    date start_date?
    date end_date?
    text date_type?=Created
    json statuses?
    int max_results?=100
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
  
    var $query {
      value = {
        EchoLoadIDs             : $input.echo_load_ids
        BOLNumbers              : $input.bol_numbers
        ProNumbers              : $input.pro_numbers
        CustomerReferenceNumbers: $input.customer_references
        Status                  : $input.statuses
        MaxResults              : $input.max_results
      }
    }
  
    conditional {
      if ($input.start_date != null && $input.end_date != null) {
        var.update $query {
          value = $query
            |set:"DateRange":```
              {
                StartDate: $input.start_date,
                EndDate: $input.end_date,
                DateType: $input.date_type
              }
              ```
        }
      }
    }
  
    api.request {
      url = "https://restapi.echo.com/v2/query/shipmentdetail"
      method = "POST"
      params = $query
      headers = []
        |push:"Authorization: " ~ $auth_header
        |push:"Content-Type: application/json"
        |push:"Accept: application/json"
      timeout = 60
    } as $echo_response
  }

  response = {shipments: $echo_response, count: $echo_response|count}
}