// Get freight rate quotes from Echo Global Logistics API
function "echo/echo_get_rates" {
  input {
    text origin_zip filters=trim
    text origin_city? filters=trim
    text origin_state? filters=trim
    text origin_country?=US filters=trim
    text destination_zip filters=trim
    text destination_city? filters=trim
    text destination_state? filters=trim
    text destination_country?=US filters=trim
    text pickup_date filters=trim
    json commodities
    text quote_type?=LTL
    json accessorials?
  }

  stack {
    var $echo_username {
      value = $env.ECHO_USERNAME
    }
  
    var $echo_api_key {
      value = $env.ECHO_API_KEY
    }
  
    var $credentials {
      value = $echo_username ~ ":" ~ $echo_api_key
    }
  
    var $auth_header {
      value = "Basic " ~ ($credentials|base64_encode)
    }
  
    var $date_parts {
      value = $input.pickup_date|split:"-"
    }
  
    var $formatted_pickup_date {
      value = $date_parts[1] ~ "/" ~ $date_parts[2] ~ "/" ~ $date_parts[0]
    }
  
    var $echo_items {
      value = []
    }
  
    var $total_pallets {
      value = 0
    }
  
    foreach ($input.commodities) {
      each as $item {
        var $package_type {
          value = ($item.packageType|is_null) ? "PALLETS" : $item.packageType
        }
      
        var $is_hazmat {
          value = ($item.isHazmat|is_null) ? false : $item.isHazmat
        }
      
        var $item_weight {
          value = ($item.weight|is_null) ? 0 : $item.weight
        }
      
        var $item_pieces {
          value = ($item.pieces|is_null) ? 1 : $item.pieces
        }
      
        var $echo_item {
          value = {
            Description  : $item.description
            Class        : $item.freightClass
            Weight       : $item_weight
            WeightUnit   : "LBS"
            Length       : ($item.length|is_null) ? 48 : $item.length
            Width        : ($item.width|is_null) ? 40 : $item.width
            Height       : ($item.height|is_null) ? 48 : $item.height
            DimensionUnit: "IN"
            PackagingType: $package_type
            Quantity     : $item_pieces
            IsHazmat     : $is_hazmat
            NMFCCode     : $item.nmfcCode
          }
        }
      
        array.push $echo_items {
          value = $echo_item
        }
      
        math.add $total_pallets {
          value = $item_pieces
        }
      }
    }
  
    conditional {
      if ($total_pallets < 1) {
        var.update $total_pallets {
          value = 1
        }
      }
    
      elseif ($total_pallets > 12) {
        var.update $total_pallets {
          value = 12
        }
      }
    }
  
    var $request_body {
      value = {
        OriginCountryCode      : $input.origin_country
        OriginPostalCode       : $input.origin_zip
        OriginCity             : ($input.origin_city|is_null) ? "" : $input.origin_city
        OriginStateCode        : ($input.origin_state|is_null) ? "" : $input.origin_state
        OriginLocationType     : "BUSINESS"
        DestinationCountryCode : $input.destination_country
        DestinationPostalCode  : $input.destination_zip
        DestinationCity        : ($input.destination_city|is_null) ? "" : $input.destination_city
        DestinationStateCode   : ($input.destination_state|is_null) ? "" : $input.destination_state
        DestinationLocationType: "BUSINESS"
        PickupDate             : $formatted_pickup_date
        PalletQuantity         : $total_pallets
        UnitOfWeight           : "LB"
        Items                  : $echo_items
      }
    }
  
    conditional {
      if ($input.accessorials != null) {
        var.update $request_body {
          value = $request_body
            |set:"Accessorials":$input.accessorials
        }
      }
    }
  
    api.request {
      url = "https://restapi.echo.com/v2/rates"
      method = "POST"
      params = $request_body
      headers = []
        |push:"Authorization: " ~ $auth_header
        |push:"Content-Type: application/json"
        |push:"Accept: application/json"
      timeout = 60
    } as $echo_response
  
    var $has_error {
      value = ($echo_response.ResponseStatus|is_null) ? false : true
    }
  
    conditional {
      if ($has_error) {
        var $error_message {
          value = $echo_response.ResponseStatus.Message
        }
      
        throw {
          name = "EchoApiError"
          value = $error_message
        }
      }
    }
  
    var $has_errors_array {
      value = ($echo_response.Errors|is_null) ? false : true
    }
  
    conditional {
      if ($has_errors_array) {
        var $first_error_message {
          value = ($echo_response.Errors[0].Message|is_null) ? "Unknown Echo error" : $echo_response.Errors[0].Message
        }
      
        throw {
          name = "EchoApiError"
          value = $first_error_message
        }
      }
    }
  
    var $transformed_quotes {
      value = []
    }
  
    var $normalized_quotes {
      value = []
    }
  
    var $quote_index {
      value = 0
    }
  
    var $quotes_array {
      value = []
    }
  
    conditional {
      if ($echo_response.Rates != null) {
        var.update $quotes_array {
          value = $echo_response.Rates
        }
      }
    
      elseif ($echo_response.RatesSummary != null) {
        var.update $quotes_array {
          value = $echo_response.RatesSummary
        }
      }
    
      elseif ($echo_response.Quotes != null) {
        var.update $quotes_array {
          value = $echo_response.Quotes
        }
      }
    }
  
    foreach ($quotes_array) {
      each as $quote {
        var $service_level {
          value = ($quote.PointType == "Direct") ? "Direct" : "Indirect"
        }
      
        conditional {
          if ($quote.CarrierGuarantee == "G12PM") {
            var.update $service_level {
              value = $service_level ~ " - Guaranteed by 12PM"
            }
          }
        
          elseif ($quote.CarrierGuarantee == "G5PM") {
            var.update $service_level {
              value = $service_level ~ " - Guaranteed by 5PM"
            }
          }
        
          else {
            var.update $service_level {
              value = $service_level ~ " - Standard"
            }
          }
        }
      
        var $transit_days {
          value = ($quote.CarrierTransitDays|is_null) ? 0 : $quote.CarrierTransitDays
        }
      
        var $pickup_timestamp {
          value = $input.pickup_date|to_timestamp
        }
      
        var $delivery_ms {
          value = ($transit_days|add:1)|multiply:86400000
        }
      
        var $est_delivery_ts {
          value = $pickup_timestamp|add_ms_to_timestamp:$delivery_ms
        }
      
        var $est_delivery {
          value = $est_delivery_ts|format_timestamp:"Y-m-d"
        }
      
        var $fuel_charge {
          value = ($quote.FuelCharge|is_null) ? 0 : $quote.FuelCharge
        }
      
        var $fuel_surcharge {
          value = ($quote.FuelSurcharge|is_null) ? 0 : $quote.FuelSurcharge
        }
      
        var $fuel_total {
          value = $fuel_charge|add:$fuel_surcharge
        }
      
        var $is_guaranteed {
          value = ($quote.CarrierGuarantee != "GN")
        }
      
        var $carrier_scac {
          value = ($quote.CarrierSCAC|is_null) ? "" : $quote.CarrierSCAC
        }
      
        var $current_time {
          value = "now"|to_ms
        }
      
        var $quote_id {
          value = "ECHO-" ~ ($carrier_scac == "" ? $quote_index : $carrier_scac) ~ "-" ~ $current_time
        }
      
        var $transformed_quote {
          value = {
            quoteId              : $quote_id
            carrierName          : $quote.CarrierName
            carrierScac          : $carrier_scac
            serviceLevel         : $service_level
            transitDays          : $transit_days
            estimatedDeliveryDate: $est_delivery
            totalCharge          : $quote.TotalCharge
            currency             : "USD"
            lineHaul             : $quote.BaseCharge
            fuelSurcharge        : $fuel_total
            accessorials         : $quote.AccessorialCharge
            discount             : $quote.Discount
            guaranteed           : $is_guaranteed
            expirationDate       : $quote.ExpirationDate
          }
        }
      
        array.push $transformed_quotes {
          value = $transformed_quote
        }
      
        array.push $normalized_quotes {
          value = {
            carrier    : $quote.CarrierName
            scac       : $carrier_scac
            rate       : $quote.TotalCharge
            transitDays: $transit_days
            source     : "ECHO"
            guaranteed : $is_guaranteed
            echoRateId : $quote.RateId
            scoreInputs: {
              rate        : $quote.TotalCharge
              transitDays : $transit_days
              guaranteed  : $is_guaranteed
            }
          }
        }
      
        math.add $quote_index {
          value = 1
        }
      }
    }
  
    var $quote_count {
      value = $transformed_quotes|count
    }
  }

  response = {
    success   : true
    quotes    : $transformed_quotes   // Echo-shaped quotes
    normalized: $normalized_quotes    // carrier-agnostic for /freight/quote
    quoteCount: $quote_count
    request   : $request_body
  }
}