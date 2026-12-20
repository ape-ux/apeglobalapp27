// Book LTL shipment with TAI Cloud Broker API
// Creates shipment from selected quote rate
function "newton/book_tai_shipment" {
  input {
    json selected_rate
    json pickup_location
    json delivery_location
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
        message: "TAI API key not configured"
      }
    }

    // Validate selected rate
    precondition ($input.selected_rate != null) {
      error_type = "inputerror"
      error = {
        code: "MISSING_RATE",
        message: "Selected rate is required"
      }
    }

    // Convert dimensions to imperial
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

    // Build pickup stop
    var $pickup_name {
      value = $input.pickup_location|get:"name":"CFS Facility"
    }

    var $pickup_address {
      value = $input.pickup_location|get:"address":"TBD"
    }

    var $pickup_city {
      value = $input.pickup_location|get:"city":"Unknown"
    }

    var $pickup_state {
      value = $input.pickup_location|get:"state":"XX"
    }

    var $pickup_zip {
      value = $input.pickup_location|get:"zip":"00000"
    }

    var $pickup_stop {
      value = {
        stopType: "First Pickup",
        shipmentStopId: "0",
        companyName: $pickup_name,
        contactName: "CFS Operations",
        city: $pickup_city,
        state: $pickup_state,
        zipCode: $pickup_zip,
        country: "USA",
        streetAddress: $pickup_address,
        phone: "555-555-5555",
        email: "cfs@freightflow.com"
      }
    }

    // Build delivery stop
    var $delivery_name {
      value = $input.delivery_location|get:"name":"Consignee"
    }

    var $delivery_address {
      value = $input.delivery_location|get:"address":"TBD"
    }

    var $delivery_city {
      value = $input.delivery_location|get:"city":"Unknown"
    }

    var $delivery_state {
      value = $input.delivery_location|get:"state":"XX"
    }

    var $delivery_zip {
      value = $input.delivery_location|get:"zip":"00000"
    }

    var $delivery_stop {
      value = {
        stopType: "Last Drop",
        shipmentStopId: "0",
        companyName: $delivery_name,
        contactName: "Receiving",
        city: $delivery_city,
        state: $delivery_state,
        zipCode: $delivery_zip,
        country: "USA",
        streetAddress: $delivery_address,
        phone: "555-555-5555",
        email: "consignee@example.com"
      }
    }

    // Build stops array
    var $stops_array {
      value = []
    }

    array.push $stops_array {
      value = $pickup_stop
    }

    array.push $stops_array {
      value = $delivery_stop
    }

    // Build commodity
    var $commodity_item {
      value = {
        description: $input.commodity,
        freightClass: 70,
        weightTotal: $weight_lbs,
        piecesTotal: $qty,
        handlingQuantity: $qty,
        packagingType: "Pallet",
        length: $length_in,
        width: $width_in,
        height: $height_in,
        hazardousMaterial: false,
        stackable: true
      }
    }

    var $commodities_array {
      value = []
    }

    array.push $commodities_array {
      value = $commodity_item
    }

    // Extract carrier info from selected rate
    var $carrier_scac {
      value = $input.selected_rate|get:"carrierSCAC":"UNKNOWN"
    }

    var $service_level {
      value = $input.selected_rate|get:"serviceLevel":"Standard"
    }

    var $tariff_desc {
      value = $input.selected_rate|get:"tariffDescription":""
    }

    // Build auth header
    var $auth_header {
      value = "x-api-key: "
    }

    text.append $auth_header {
      value = $auth_key
    }

    // Book shipment
    var $shipment_id {
      value = null
    }

    var $bol_url {
      value = null
    }

    var $status {
      value = "failed"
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
          url = "https://atl.taicloud.net/PublicApi/Shipping/v2/Shipments"
          method = "POST"
          params = {
            AuthenticationKey: $auth_key,
            customerReferenceNumber: $input.customer_ref,
            shipmentType: "LTL",
            serviceLevel: $service_level,
            carrierSCAC: $carrier_scac,
            rateShipment: true,
            isCommitted: false,
            weightUnits: "lbs",
            dimensionUnits: "in",
            stops: $stops_array,
            commodities: $commodities_array,
            accessorialCodes: [],
            tariffDescription: $tariff_desc
          }
          headers = []
            |push:"Content-Type: application/json"
            |push:"Accept: application/json"
            |push:$auth_header
          timeout = 45
        } as $booking_response

        var.update $http_status {
          value = $booking_response.response.status
        }

        // Process response
        conditional {
          if ($http_status == 200 || $http_status == 201) {
            var $result {
              value = $booking_response.response.result
            }

            conditional {
              if ($result != null) {
                // Try different property names TAI might use
                var.update $shipment_id {
                  value = $result|get:"shipmentID":null
                }

                conditional {
                  if ($shipment_id == null) {
                    var.update $shipment_id {
                      value = $result|get:"ShipmentId":null
                    }
                  }
                }

                conditional {
                  if ($shipment_id == null) {
                    var.update $shipment_id {
                      value = $result|get:"shipmentId":null
                    }
                  }
                }

                var.update $bol_url {
                  value = $result|get:"billOfLadingURL":null
                }

                conditional {
                  if ($shipment_id != null) {
                    var.update $status {
                      value = "booked"
                    }
                  }
                  else {
                    var.update $status {
                      value = "quote_only"
                    }

                    var.update $error {
                      value = "Booking succeeded but no shipment ID returned"
                    }
                  }
                }
              }
              else {
                var.update $error {
                  value = "TAI returned null result"
                }
              }
            }
          }
          else {
            var.update $error {
              value = "Booking failed with HTTP status error"
            }
          }
        }
      }

      catch {
        var.update $error {
          value = "TAI booking API request failed"
        }
      }
    }

    // Build success flag
    var $success {
      value = ($status == "booked")
    }
  }

  response = {
    success: $success,
    status: $status,
    error: $error,
    http_status: $http_status,
    tai_shipment_id: $shipment_id,
    bol_url: $bol_url,
    carrier: {
      scac: $carrier_scac,
      service: $service_level
    }
  }
}
