// Retrieve freight quotes from Echo Global Logistics
function "integrations/echo/get_quote" {
  input {
    text origin_zip filters=trim
    text destination_zip filters=trim
    text pickup_date
    object[] items {
      schema {
        decimal weight
        decimal freightClass
        int pieces
      }
    }
  }

  stack {
    var $echo_items {
      value = []
    }
  
    foreach ($input.items) {
      each as $item {
        var $item_weight {
          value = $item.weight
        }
      
        var $item_pieces {
          value = $item.pieces
        }
      
        var $echo_item {
          value = {
            NmfcClass           : $item.freightClass
            Weight              : $item_weight
            HandlingUnitType    : "PALLETS"
            HandlingUnitQuantity: $item_pieces
          }
        }
      
        array.push $echo_items {
          value = $echo_item
        }
      }
    }
  
    var $request_body {
      value = {
        OriginPostalCode     : $input.origin_zip
        DestinationPostalCode: $input.destination_zip
        ShipDate             : $input.pickup_date
        UnitOfWeight         : "LB"
        Items                : $echo_items
      }
    }
  
    api.request {
      url = $env.ECHO_BASE_URL ~ "/Rate/Ltl"
      method = "POST"
      params = $request_body
      headers = []
        |push:("Authorization: Bearer " ~ $env.ECHO_API_KEY)
        |push:"Content-Type: application/json"
    } as $api_response
  
    var $echo_response {
      value = $api_response.response.body
    }
  
    conditional {
      if (!($echo_response.Errors|is_null)) {
        throw {
          name = "EchoAPIError"
          value = $echo_response.Errors[0].Message
        }
      }
    
      elseif ($echo_response.ResponseStatus != "Success") {
        throw {
          name = "EchoAPIError"
          value = "Quote request failed with status: " ~ $echo_response.ResponseStatus
        }
      }
    }
  
    var $quotes_array {
      value = ($echo_response.Rates ? $echo_response.Rates : ($echo_response.RatesSummary ? $echo_response.RatesSummary : []))
    }
  
    var $transformed_quotes {
      value = []
    }
  
    var $normalized_for_freight {
      value = []
    }
  
    foreach ($quotes_array) {
      each as $quote {
        var $quote_id {
          value = "ECHO-" ~ $quote.CarrierSCAC ~ "-" ~ $quote.RateId
        }
      
        array.push $normalized_for_freight {
          value = {
            carrier     : $quote.CarrierName
            scac        : $quote.CarrierSCAC
            rate        : $quote.TotalCharge
            transit_days: $quote.TransitDays
            source      : "ECHO"
            guaranteed  : $quote.Guaranteed
            echo_rate_id: $quote.RateId
            score_inputs: {
              price: $quote.TotalCharge,
              transit: $quote.TransitDays
            }
          }
        }
      
        array.push $transformed_quotes {
          value = $quote|set:"id":$quote_id
        }
      }
    }
  }

  response = {
    echo_quotes: $transformed_quotes
    normalized : $normalized_for_freight
  }
}