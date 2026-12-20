// Get LTL trucking quotes from TAI Cloud Broker API
// Fetches rates and selects 3rd cheapest for optimal price/quality balance
function "newton/get_tai_trucking_quotes" {
  input {
    text origin_zip filters=trim
    text destination_zip filters=trim
    int quantity?=1
    decimal weight_kg?=500
    decimal length_cm?=120
    decimal width_cm?=100
    decimal height_cm?=120
    text commodity?="General Cargo" filters=trim
    text customer_ref?="NEWTON" filters=trim
  }

  stack {
    var $auth_key {
      value = $env.TAI_CLOUD_BROKER_KEY
    }

    // Validate API key
    precondition ($auth_key != null && ($auth_key|strlen) > 0) {
      error_type = "standard"
      error = {
        code: "MISSING_API_KEY",
        message: "TAI API key not configured in environment"
      }
    }

    // Validate inputs
    precondition ($input.origin_zip != null && ($input.origin_zip|strlen) >= 5) {
      error_type = "inputerror"
      error = {
        code: "MISSING_ORIGIN_ZIP",
        message: "Origin ZIP is required (min 5 digits)"
      }
    }

    precondition ($input.destination_zip != null && ($input.destination_zip|strlen) >= 5) {
      error_type = "inputerror"
      error = {
        code: "MISSING_DEST_ZIP",
        message: "Destination ZIP is required (min 5 digits)"
      }
    }

    // Convert to imperial with validation and minimums
    var $weight_lbs {
      value = ($input.weight_kg * 2.20462)|round:0
    }

    conditional {
      if ($weight_lbs < 100) {
        var.update $weight_lbs {
          value = 500
        }
      }
    }

    var $length_in {
      value = ($input.length_cm / 2.54)|round:0
    }

    conditional {
      if ($length_in < 12) {
        var.update $length_in {
          value = 48
        }
      }
    }

    var $width_in {
      value = ($input.width_cm / 2.54)|round:0
    }

    conditional {
      if ($width_in < 12) {
        var.update $width_in {
          value = 40
        }
      }
    }

    var $height_in {
      value = ($input.height_cm / 2.54)|round:0
    }

    conditional {
      if ($height_in < 12) {
        var.update $height_in {
          value = 48
        }
      }
    }

    var $qty {
      value = $input.quantity
    }

    conditional {
      if ($qty == null || $qty < 1) {
        var.update $qty {
          value = 1
        }
      }
    }

    var $commodity_desc {
      value = $input.commodity
    }

    conditional {
      if ($commodity_desc == null || ($commodity_desc|strlen) == 0) {
        var.update $commodity_desc {
          value = "General Cargo"
        }
      }
    }

    // Build commodity object
    var $commodity_item {
      value = {
        HandlingQuantity: $qty,
        PackagingType: 120,
        Length: $length_in,
        Width: $width_in,
        Height: $height_in,
        WeightTotal: $weight_lbs,
        PiecesTotal: $qty,
        FreightClass: 70,
        Description: $commodity_desc,
        HazardousMaterial: false
      }
    }

    var $commodities_array {
      value = []
    }

    array.push $commodities_array {
      value = $commodity_item
    }

    // Build request params
    var $request_params {
      value = {
        AuthenticationKey: $auth_key,
        OriginZipCode: $input.origin_zip,
        OriginCountry: "USA",
        DestinationZipCode: $input.destination_zip,
        DestinationCountry: "USA",
        Commodities: $commodities_array,
        WeightUnits: "lbs",
        DimensionUnits: "in",
        AccessorialCodes: ["LFTP"],
        CustomerReferenceNumber: $input.customer_ref
      }
    }

    // Get rates from TAI
    var $all_rates {
      value = []
    }

    var $selected {
      value = null
    }

    var $error {
      value = null
    }

    var $http_status {
      value = 0
    }

    try_catch {
      try {
        api.request {
          url = "https://www.taicloud.net/publicapi/shipping/getRateQuote"
          method = "PUT"
          params = $request_params
          headers = []
            |push:"Content-Type: application/json"
            |push:"Accept: application/json"
          timeout = 90
        } as $tai_response

        var.update $http_status {
          value = $tai_response.response.status
        }

        // Process rates
        conditional {
          if ($http_status == 200 || $http_status == 201) {
            var $raw_rates {
              value = $tai_response.response.result
            }

            conditional {
              if ($raw_rates != null && ($raw_rates|count) > 0) {
                // Sort by price ascending
                var $sorted {
                  value = $raw_rates|sort:"priceTotal":"asc"
                }

                // Take top 15 rates
                var $top_rates {
                  value = $sorted|slice:0:15
                }

                // Filter valid rates (have quote number)
                foreach ($top_rates) {
                  each as $rate {
                    var $quote_num {
                      value = $rate|get:"apiQuoteNumber":null
                    }

                    conditional {
                      if ($quote_num != null && ($quote_num|strlen) > 0) {
                        array.push $all_rates {
                          value = $rate
                        }
                      }
                    }
                  }
                }

                // Select 3rd cheapest or best available
                var $count {
                  value = $all_rates|count
                }

                conditional {
                  if ($count >= 3) {
                    // Get 3rd item (index 2)
                    var.update $selected {
                      value = $all_rates|get:2:null
                    }
                  }
                  elseif ($count >= 1) {
                    // Get first item
                    var.update $selected {
                      value = $all_rates|get:0:null
                    }
                  }
                  else {
                    var.update $error {
                      value = "No valid quotes returned from TAI"
                    }
                  }
                }
              }
              else {
                var.update $error {
                  value = "TAI returned empty result"
                }
              }
            }
          }
          else {
            var.update $error {
              value = "TAI API error"
            }
          }
        }
      }

      catch {
        var.update $error {
          value = "TAI API request failed"
        }
      }
    }

    // Build success flag
    var $success {
      value = ($selected != null)
    }
  }

  response = {
    success: $success,
    error: $error,
    http_status: $http_status,
    rates_count: $all_rates|count,
    selected_rate: $selected,
    all_rates: $all_rates,
    debug: {
      origin_zip: $input.origin_zip,
      dest_zip: $input.destination_zip,
      weight_lbs: $weight_lbs,
      dimensions_in: {
        length: $length_in,
        width: $width_in,
        height: $height_in
      }
    }
  }
}
