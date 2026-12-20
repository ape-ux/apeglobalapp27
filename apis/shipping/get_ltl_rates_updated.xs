// Purpose: Get LTL rates from TAI and/or Echo via Supabase Edge Functions
// Returns quotes from selected providers with cheapest option highlighted
// Now includes geocoding for origin and destination ZIP codes
// Input: weight in LBS, dimensions in INCHES
query get_ltl_rates verb=POST {
  api_group = "Shipping API Group - Rate Quoting, Booking, and Tracking"

  input {
    text providers? filters=trim
    text origin_zip filters=trim
    text origin_city? filters=trim
    text origin_state? filters=trim
    text destination_zip filters=trim
    text destination_city? filters=trim
    text destination_state? filters=trim
    decimal weight_lbs
    text freight_class?="70" filters=trim
    int pieces?=1
    text description?="General Freight" filters=trim
    decimal length_in?=48
    decimal width_in?=40
    decimal height_in?=48
    text pickup_date? filters=trim
  }

  stack {
    // Input validation
    precondition ($input.origin_zip != null && ($input.origin_zip|strlen) >= 5) {
      error_type = "inputerror"
      error = {code: "INVALID_ORIGIN_ZIP", message: "Origin ZIP code must be at least 5 characters"}
    }

    precondition ($input.destination_zip != null && ($input.destination_zip|strlen) >= 5) {
      error_type = "inputerror"
      error = {code: "INVALID_DESTINATION_ZIP", message: "Destination ZIP code must be at least 5 characters"}
    }

    precondition ($input.weight_lbs > 0) {
      error_type = "inputerror"
      error = {code: "INVALID_WEIGHT", message: "Weight must be greater than 0"}
    }

    // Convert LBS to KG for TAI (TAI expects metric)
    var $weight_kg {
      value = ($input.weight_lbs / 2.20462)|round:2
    }

    // Convert inches to cm for TAI (TAI expects metric)
    var $length_cm {
      value = ($input.length_in * 2.54)|round:2
    }

    var $width_cm {
      value = ($input.width_in * 2.54)|round:2
    }

    var $height_cm {
      value = ($input.height_in * 2.54)|round:2
    }

    // Calculate tomorrow's date for default pickup using date_adjust
    var $tomorrow {
      value = $now|date_adjust:{value: 1, unit: "days"}
    }

    var $default_pickup_date {
      value = $tomorrow|date_format:{format: "m/d/Y"}
    }

    var $pickup_date_to_use {
      value = $default_pickup_date
    }

    conditional {
      if ($input.pickup_date != null && ($input.pickup_date|strlen) > 0) {
        var.update $pickup_date_to_use {
          value = $input.pickup_date
        }
      }
    }

    // Geocode origin ZIP code
    function.run "newton/geocode_and_validate" {
      input = {
        zip_code: $input.origin_zip
        city    : $input.origin_city
        state   : $input.origin_state
      }
    } as $origin_geo

    // Geocode destination ZIP code
    function.run "newton/geocode_and_validate" {
      input = {
        zip_code: $input.destination_zip
        city    : $input.destination_city
        state   : $input.destination_state
      }
    } as $destination_geo

    // Use geocoded values
    var $origin_city_final {
      value = $origin_geo.city
    }

    var $origin_state_final {
      value = $origin_geo.state
    }

    var $destination_city_final {
      value = $destination_geo.city
    }

    var $destination_state_final {
      value = $destination_geo.state
    }

    // Determine which providers to use
    var $use_tai {
      value = true
    }

    var $use_echo {
      value = true
    }

    conditional {
      if ($input.providers != null && ($input.providers|strlen) > 0) {
        var $providers_lower {
          value = $input.providers|to_lower
        }

        text.contains $providers_lower {
          value = "tai"
        } as $has_tai

        text.contains $providers_lower {
          value = "echo"
        } as $has_echo

        var.update $use_tai {
          value = $has_tai
        }

        var.update $use_echo {
          value = $has_echo
        }
      }
    }

    var $tai_result {
      value = null
    }

    var $echo_result {
      value = null
    }

    var $all_quotes {
      value = []
    }

    // Call TAI if selected - uses METRIC units (kg, cm)
    conditional {
      if ($use_tai) {
        function.run "newton/get_tai_trucking_quotes" {
          input = {
            origin_zip     : $input.origin_zip
            destination_zip: $input.destination_zip
            weight_kg      : $weight_kg
            quantity       : $input.pieces
            length_cm      : $length_cm
            width_cm       : $width_cm
            height_cm      : $height_cm
            commodity      : $input.description
            customer_ref   : "FREIGHTFLOW"
          }
        } as $tai_response

        var.update $tai_result {
          value = $tai_response
        }

        var $tai_succeeded {
          value = $tai_response.success
        }

        conditional {
          if ($tai_succeeded) {
            // Extract from selected_rate object
            var $tai_selected {
              value = $tai_response.selected_rate
            }

            var $tai_rate {
              value = $tai_selected|get:"priceTotal":null
            }

            var $tai_carrier {
              value = $tai_selected|get:"carrierName":null
            }

            var $tai_transit {
              value = $tai_selected|get:"transitDays":null
            }

            var $tai_quote_entry {
              value = {
                provider    : "TAI"
                rate        : $tai_rate
                carrier     : $tai_carrier
                transit_days: $tai_transit
                quote_number: $tai_selected|get:"apiQuoteNumber":null
              }
            }

            array.push $all_quotes {
              value = $tai_quote_entry
            }
          }
        }
      }
    }

    // Call Echo if selected - uses IMPERIAL units (lbs, inches)
    conditional {
      if ($use_echo) {
        // Convert freight_class to integer
        var $freight_class_int {
          value = $input.freight_class|to_int
        }

        conditional {
          if ($freight_class_int == null || $freight_class_int == 0) {
            var.update $freight_class_int {
              value = 70
            }
          }
        }

        api.call "echo/get-rates" verb=POST {
          api_group = "Shipping API Group - Rate Quoting, Booking, and Tracking"
          input = {
            origin_zip       : $input.origin_zip
            origin_city      : $origin_city_final
            origin_state     : $origin_state_final
            destination_zip  : $input.destination_zip
            destination_city : $destination_city_final
            destination_state: $destination_state_final
            weight_lbs       : $input.weight_lbs
            freight_class    : $freight_class_int
            pieces           : $input.pieces
            length           : $input.length_in
            width            : $input.width_in
            height           : $input.height_in
          }
        } as $echo_response

        var.update $echo_result {
          value = $echo_response
        }

        var $echo_succeeded {
          value = $echo_response.success
        }

        conditional {
          if ($echo_succeeded) {
            var $echo_cheapest_rate {
              value = $echo_response.cheapest_rate
            }

            var $echo_cheapest_carrier {
              value = $echo_response.cheapest_carrier
            }

            var $echo_transit_days {
              value = $echo_response.transit_days
            }

            var $echo_quote_entry {
              value = {
                provider    : "Echo"
                rate        : $echo_cheapest_rate
                carrier     : $echo_cheapest_carrier
                transit_days: $echo_transit_days
              }
            }

            array.push $all_quotes {
              value = $echo_quote_entry
            }
          }
        }
      }
    }

    // Find cheapest overall quote
    var $cheapest_overall {
      value = null
    }

    var $quotes_count {
      value = $all_quotes|count
    }

    conditional {
      if ($quotes_count > 0) {
        var $cheapest_rate {
          value = 999999999
        }

        foreach ($all_quotes) {
          each as $q {
            var $q_rate {
              value = $q.rate
            }

            conditional {
              if ($q_rate != null) {
                conditional {
                  if ($q_rate < $cheapest_rate) {
                    var.update $cheapest_rate {
                      value = $q_rate
                    }

                    var.update $cheapest_overall {
                      value = $q
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    // Determine overall success
    var $tai_success {
      value = false
    }

    var $echo_success {
      value = false
    }

    conditional {
      if ($tai_result != null) {
        var.update $tai_success {
          value = $tai_result.success
        }
      }
    }

    conditional {
      if ($echo_result != null) {
        var.update $echo_success {
          value = $echo_result.success
        }
      }
    }

    var $overall_success {
      value = false
    }

    conditional {
      if ($tai_success) {
        var.update $overall_success {
          value = true
        }
      }
    }

    conditional {
      if ($echo_success) {
        var.update $overall_success {
          value = true
        }
      }
    }

    // Build response with geocoded location data
    var $response_data {
      value = {
        success         : $overall_success
        request         : {
          origin_zip       : $input.origin_zip
          origin_city      : $origin_city_final
          origin_state     : $origin_state_final
          origin_lat       : $origin_geo.latitude
          origin_lng       : $origin_geo.longitude
          destination_zip  : $input.destination_zip
          destination_city : $destination_city_final
          destination_state: $destination_state_final
          destination_lat  : $destination_geo.latitude
          destination_lng  : $destination_geo.longitude
          weight_lbs       : $input.weight_lbs
          weight_kg        : $weight_kg
          freight_class    : $input.freight_class
          pieces           : $input.pieces
          dimensions_in    : {
            length: $input.length_in
            width : $input.width_in
            height: $input.height_in
          }
          dimensions_cm    : {
            length: $length_cm
            width : $width_cm
            height: $height_cm
          }
          pickup_date      : $pickup_date_to_use
        }
        providers       : {tai: $tai_result, echo: $echo_result}
        cheapest_overall: $cheapest_overall
        comparison      : $all_quotes
      }
    }
  }

  response = $response_data
}
