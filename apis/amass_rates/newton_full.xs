// Newton Full Workflow v5.0 - Main Orchestrator
// Processes inbound freight quote emails end-to-end
query newton_full verb=POST {
  description = "Process email quote request through complete Newton workflow - parse, geocode, quote, book, notify"
  api_group = "amass_rates"

  input {
    text email_body filters=trim {
      description = "Raw email body content to parse"
    }
    text email_from? filters=trim {
      description = "Sender email address"
    }
    text email_subject? filters=trim {
      description = "Email subject line"
    }
    text delivery_zip? filters=trim {
      description = "Override delivery ZIP code (optional)"
    }
    int tenant_id?=2 {
      description = "Tenant ID for multi-tenant support"
    }
    text customer_ref?="NEWTON" filters=trim {
      description = "Customer reference for TAI booking"
    }
  }

  stack {
    // ═══════════════════════════════════════════════════════════
    // EXECUTION SETUP
    // ═══════════════════════════════════════════════════════════
    security.random_number {
      min = 100000
      max = 999999
    } as $suffix

    var $timestamp_str {
      value = now|format_timestamp:"YmdHis":"UTC"
    }

    var $execution_id {
      value = "EXEC-%s-%d"|sprintf:$timestamp_str:$suffix
    }

    var $execution_log {
      value = []
    }

    // ═══════════════════════════════════════════════════════════
    // STEP 1: PARSE EMAIL
    // ═══════════════════════════════════════════════════════════
    var $step1_log {
      value = {
        step: 1,
        action: "parse_email_start",
        timestamp: now
      }
    }

    array.push $execution_log {
      value = $step1_log
    }

    function.run "newton/parse_email_with_fallback" {
      input = {
        email_body: $input.email_body,
        email_from: $input.email_from,
        email_subject: $input.email_subject
      }
    } as $parsed

    precondition ($parsed.success == true) {
      error_type = "inputerror"
      error = {
        code: "PARSE_FAILED",
        message: $parsed.error,
        step: 1,
        execution_id: $execution_id
      }
    }

    var $step1_complete {
      value = {
        step: 1,
        action: "parse_email_complete",
        timestamp: now,
        parse_method: $parsed.parse_method
      }
    }

    array.push $execution_log {
      value = $step1_complete
    }

    // Override delivery ZIP if provided
    var $final_zip {
      value = $input.delivery_zip
    }

    conditional {
      if ($final_zip == null || ($final_zip|strlen) == 0) {
        var.update $final_zip {
          value = $parsed.data|get:"delivery_zip":null
        }
      }
    }

    // Validate we have a ZIP
    precondition ($final_zip != null && ($final_zip|strlen) >= 5) {
      error_type = "inputerror"
      error = {
        code: "NO_ZIP_FOUND",
        message: "No delivery ZIP code found in email or input",
        step: 1,
        execution_id: $execution_id
      }
    }

    // ═══════════════════════════════════════════════════════════
    // STEP 2: GEOCODE
    // ═══════════════════════════════════════════════════════════
    var $step2_log {
      value = {
        step: 2,
        action: "geocode_start",
        timestamp: now,
        zip: $final_zip
      }
    }

    array.push $execution_log {
      value = $step2_log
    }

    var $parsed_city {
      value = $parsed.data|get:"delivery_city":null
    }

    var $parsed_state {
      value = $parsed.data|get:"delivery_state":null
    }

    function.run "newton/geocode_and_validate" {
      input = {
        zip_code: $final_zip,
        city: $parsed_city,
        state: $parsed_state
      }
    } as $geo

    precondition ($geo.success == true) {
      error_type = "notfound"
      error = {
        code: "GEOCODE_FAILED",
        message: "Failed to geocode delivery ZIP",
        step: 2,
        execution_id: $execution_id
      }
    }

    var $step2_complete {
      value = {
        step: 2,
        action: "geocode_complete",
        timestamp: now,
        city: $geo.city,
        state: $geo.state
      }
    }

    array.push $execution_log {
      value = $step2_complete
    }

    // ═══════════════════════════════════════════════════════════
    // STEP 3: FIND CFS
    // ═══════════════════════════════════════════════════════════
    var $step3_log {
      value = {
        step: 3,
        action: "find_cfs_start",
        timestamp: now
      }
    }

    array.push $execution_log {
      value = $step3_log
    }

    function.run "newton/find_nearest_cfs" {
      input = {
        latitude: $geo.latitude,
        longitude: $geo.longitude
      }
    } as $cfs_result

    precondition ($cfs_result.success == true) {
      error_type = "notfound"
      error = {
        code: "CFS_NOT_FOUND",
        message: "No CFS facility found",
        step: 3,
        execution_id: $execution_id
      }
    }

    var $step3_complete {
      value = {
        step: 3,
        action: "find_cfs_complete",
        timestamp: now,
        cfs_code: $cfs_result.cfs|get:"code":null,
        distance_miles: $cfs_result.distance_miles
      }
    }

    array.push $execution_log {
      value = $step3_complete
    }

    // ═══════════════════════════════════════════════════════════
    // STEP 4: CALCULATE INLAND COSTS
    // ═══════════════════════════════════════════════════════════
    var $step4_log {
      value = {
        step: 4,
        action: "calculate_inland_start",
        timestamp: now
      }
    }

    array.push $execution_log {
      value = $step4_log
    }

    var $cbm {
      value = $parsed.data|get:"cbm":1
    }

    var $weight_kg {
      value = $parsed.data|get:"weight_kg":500
    }

    var $cfs_id {
      value = $cfs_result.cfs|get:"id":null
    }

    var $cfs_gateway {
      value = $cfs_result.cfs|get:"gateway":"LAX"
    }

    function.run "newton/calculate_door_delivery_quote" {
      input = {
        gateway: $cfs_gateway,
        destination_zip: $final_zip,
        destination_city: $geo.city,
        destination_state: $geo.state,
        cbm: $cbm,
        weight_kg: $weight_kg,
        stg_facility_id: $cfs_id,
        distance_from_cfs_miles: $cfs_result.distance_miles,
        estimated_storage_days: 3
      }
    } as $inland

    precondition ($inland.success == true) {
      error_type = "processingerror"
      error = {
        code: "INLAND_CALC_FAILED",
        message: "Failed to calculate inland costs",
        step: 4,
        execution_id: $execution_id
      }
    }

    var $step4_complete {
      value = {
        step: 4,
        action: "calculate_inland_complete",
        timestamp: now,
        inland_total: $inland.totals|get:"inland":0
      }
    }

    array.push $execution_log {
      value = $step4_complete
    }

    // ═══════════════════════════════════════════════════════════
    // STEP 5: GET TRUCKING QUOTES
    // ═══════════════════════════════════════════════════════════
    var $step5_log {
      value = {
        step: 5,
        action: "tai_quotes_start",
        timestamp: now
      }
    }

    array.push $execution_log {
      value = $step5_log
    }

    var $quantity {
      value = $parsed.data|get:"quantity":1
    }

    var $length_cm {
      value = $parsed.data|get:"length_cm":100
    }

    var $width_cm {
      value = $parsed.data|get:"width_cm":100
    }

    var $height_cm {
      value = $parsed.data|get:"height_cm":100
    }

    var $commodity {
      value = $parsed.data|get:"commodity":"General Cargo"
    }

    var $cfs_zip {
      value = $cfs_result.cfs|get:"zip_code":"00000"
    }

    function.run "newton/get_tai_trucking_quotes" {
      input = {
        origin_zip: $cfs_zip,
        destination_zip: $final_zip,
        quantity: $quantity,
        weight_kg: $weight_kg,
        length_cm: $length_cm,
        width_cm: $width_cm,
        height_cm: $height_cm,
        commodity: $commodity,
        customer_ref: $input.customer_ref
      }
    } as $trucking

    precondition ($trucking.success == true) {
      error_type = "notfound"
      error = {
        code: "NO_TRUCKING_RATES",
        message: $trucking.error,
        step: 5,
        execution_id: $execution_id
      }
    }

    var $selected_carrier_name {
      value = $trucking.selected_rate|get:"carrierName":"Unknown"
    }

    var $step5_complete {
      value = {
        step: 5,
        action: "tai_quotes_complete",
        timestamp: now,
        rates_count: $trucking.rates_count,
        selected_carrier: $selected_carrier_name
      }
    }

    array.push $execution_log {
      value = $step5_complete
    }

    // ═══════════════════════════════════════════════════════════
    // STEP 6: CALCULATE TOTALS
    // ═══════════════════════════════════════════════════════════
    var $inland_total {
      value = $inland.totals|get:"inland":0
    }

    var $trucking_price {
      value = $trucking.selected_rate|get:"priceTotal":0
    }

    var $grand_total {
      value = $inland_total + $trucking_price
    }

    var $step6_log {
      value = {
        step: 6,
        action: "totals_calculated",
        timestamp: now,
        grand_total: $grand_total
      }
    }

    array.push $execution_log {
      value = $step6_log
    }

    // ═══════════════════════════════════════════════════════════
    // STEP 7: BOOK SHIPMENT
    // ═══════════════════════════════════════════════════════════
    var $step7_log {
      value = {
        step: 7,
        action: "book_shipment_start",
        timestamp: now
      }
    }

    array.push $execution_log {
      value = $step7_log
    }

    // Prepare delivery location
    var $delivery_address {
      value = $parsed.data|get:"delivery_address":"TBD"
    }

    conditional {
      if ($delivery_address == null || ($delivery_address|strlen) == 0) {
        var.update $delivery_address {
          value = "TBD"
        }
      }
    }

    var $consignee_name {
      value = $parsed.data|get:"consignee_name":"Consignee"
    }

    conditional {
      if ($consignee_name == null || ($consignee_name|strlen) == 0) {
        var.update $consignee_name {
          value = "Consignee"
        }
      }
    }

    var $pickup_location {
      value = {
        name: $cfs_result.cfs|get:"name":"CFS",
        address: $cfs_result.cfs|get:"address":"TBD",
        city: $cfs_result.cfs|get:"city":"Unknown",
        state: $cfs_result.cfs|get:"state":"XX",
        zip: $cfs_zip
      }
    }

    var $delivery_location_obj {
      value = {
        name: $consignee_name,
        address: $delivery_address,
        city: $geo.city,
        state: $geo.state,
        zip: $final_zip
      }
    }

    function.run "newton/book_tai_shipment" {
      input = {
        selected_rate: $trucking.selected_rate,
        pickup_location: $pickup_location,
        delivery_location: $delivery_location_obj,
        quantity: $quantity,
        weight_kg: $weight_kg,
        length_cm: $length_cm,
        width_cm: $width_cm,
        height_cm: $height_cm,
        commodity: $commodity,
        customer_ref: $input.customer_ref
      }
    } as $booking

    var $step7_complete {
      value = {
        step: 7,
        action: "book_shipment_complete",
        timestamp: now,
        status: $booking.status,
        tai_shipment_id: $booking.tai_shipment_id
      }
    }

    array.push $execution_log {
      value = $step7_complete
    }

    // ═══════════════════════════════════════════════════════════
    // STEP 8: STORE QUOTE
    // ═══════════════════════════════════════════════════════════
    var $step8_log {
      value = {
        step: 8,
        action: "store_quote_start",
        timestamp: now
      }
    }

    array.push $execution_log {
      value = $step8_log
    }

    var $ipi_total {
      value = $inland.totals|get:"ipi":0
    }

    var $terminal_total {
      value = $inland.totals|get:"terminal":0
    }

    var $is_local_pickup {
      value = $inland.is_local_pickup
    }

    function.run "newton/store_quote_record" {
      input = {
        email_from: $input.email_from,
        email_subject: $input.email_subject,
        email_body: $input.email_body,
        parsed_data: $parsed.data,
        cfs: $cfs_result.cfs,
        delivery_location: {
          city: $geo.city,
          state: $geo.state,
          zip: $final_zip
        },
        pricing: {
          ipi: $ipi_total,
          terminal: $terminal_total,
          trucking: $trucking_price,
          grand_total: $grand_total,
          is_local_pickup: $is_local_pickup
        },
        booking: {
          status: $booking.status,
          tai_shipment_id: $booking.tai_shipment_id,
          bol_url: $booking.bol_url,
          selected_rate: $trucking.selected_rate
        },
        commodity: $commodity,
        quantity: $quantity,
        tenant_id: $input.tenant_id
      }
    } as $stored

    var $step8_complete {
      value = {
        step: 8,
        action: "store_quote_complete",
        timestamp: now,
        quote_id: $stored.quote_id,
        email_id: $stored.email_id
      }
    }

    array.push $execution_log {
      value = $step8_complete
    }

    // ═══════════════════════════════════════════════════════════
    // STEP 9: SEND EMAIL
    // ═══════════════════════════════════════════════════════════
    var $step9_log {
      value = {
        step: 9,
        action: "send_email_start",
        timestamp: now
      }
    }

    array.push $execution_log {
      value = $step9_log
    }

    function.run "newton/send_quote_email" {
      input = {
        email_id: $stored.email_id,
        quote_id: $stored.quote_id,
        booking: {
          status: $booking.status,
          tai_shipment_id: $booking.tai_shipment_id,
          bol_url: $booking.bol_url,
          selected_rate: $trucking.selected_rate
        },
        cfs: $cfs_result.cfs,
        delivery: {
          city: $geo.city,
          state: $geo.state,
          zip: $final_zip
        },
        pricing: {
          ipi: $ipi_total,
          terminal: $terminal_total,
          trucking: $trucking_price,
          grand_total: $grand_total,
          is_local_pickup: $is_local_pickup
        },
        parsed_data: $parsed.data,
        parse_method: $parsed.parse_method,
        original_from: $input.email_from,
        original_subject: $input.email_subject,
        original_body: $input.email_body
      }
    } as $email

    var $step9_complete {
      value = {
        step: 9,
        action: "send_email_complete",
        timestamp: now,
        sent: $email.success
      }
    }

    array.push $execution_log {
      value = $step9_complete
    }

    // ═══════════════════════════════════════════════════════════
    // FINAL RESPONSE
    // ═══════════════════════════════════════════════════════════
    var $step10_log {
      value = {
        step: 10,
        action: "execution_complete",
        timestamp: now
      }
    }

    array.push $execution_log {
      value = $step10_log
    }

    // Build success flag
    var $workflow_success {
      value = ($booking.status == "booked")
    }

    // Extract carrier info for response
    var $carrier_name {
      value = $trucking.selected_rate|get:"carrierName":"Unknown"
    }

    var $carrier_scac {
      value = $trucking.selected_rate|get:"carrierSCAC":"XXX"
    }

    var $carrier_service {
      value = $trucking.selected_rate|get:"serviceLevel":"Standard"
    }

    var $cfs_code {
      value = $cfs_result.cfs|get:"code":"XXX"
    }

    var $cfs_name {
      value = $cfs_result.cfs|get:"name":"CFS"
    }

    var $cfs_city {
      value = $cfs_result.cfs|get:"city":"Unknown"
    }

    var $cfs_state {
      value = $cfs_result.cfs|get:"state":"XX"
    }
  }

  response = {
    success: $workflow_success,
    version: "v5.0-modular",
    execution_id: $execution_id,
    email_id: $stored.email_id,
    quote_id: $stored.quote_id,
    parse_method: $parsed.parse_method,
    booking: {
      status: $booking.status,
      tai_shipment_id: $booking.tai_shipment_id,
      bol_url: $booking.bol_url,
      carrier: {
        name: $carrier_name,
        scac: $carrier_scac,
        service: $carrier_service
      }
    },
    routing: {
      gateway: $cfs_gateway,
      cfs: {
        code: $cfs_code,
        name: $cfs_name,
        city: $cfs_city,
        state: $cfs_state
      },
      delivery: {
        city: $geo.city,
        state: $geo.state,
        zip: $final_zip
      },
      distance_miles: $cfs_result.distance_miles
    },
    pricing: {
      ipi: $ipi_total|round:2,
      terminal: $terminal_total|round:2,
      trucking: $trucking_price|round:2,
      grand_total: $grand_total|round:2,
      is_local_pickup: $is_local_pickup
    },
    email: {
      sent: $email.success,
      subject: $email.subject,
      to: "equotes@amass-amb.com"
    },
    execution_log: $execution_log
  }

  history = "all"
}
