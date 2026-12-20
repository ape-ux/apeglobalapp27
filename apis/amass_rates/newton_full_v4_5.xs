// newton_full: Email → Quote → TAI Book → Send Response Email
// v4.5 - FIXED: Filter syntax in conditionals, timestamp formatting, random number generation
// Complete freight quote workflow: Email parsing → IPI calculation → TAI booking → Email response
query newton_full verb=POST {
  api_group = "Amass Rates"

  input {
    // Email body text with shipment details
    text email_body
  
    // Original sender email
    text? email_from
  
    // Email subject line
    text? email_subject
  
    // Delivery ZIP code override
    text? delivery_zip
  }

  stack {
    // ═══════════════════════════════════════════════════════════
    // LOGGING SETUP
    // ═══════════════════════════════════════════════════════════
    
    security.random_number {
      min = 100000
      max = 999999
    } as $random_suffix
    
    var $execution_id {
      value = "EXEC-" ~ (now|format_timestamp:"YmdHis":"UTC") ~ "-" ~ $random_suffix
    }
    
    var $execution_log {
      value = []
    }
    
    var $log_step {
      value = 0
    }
    
    // Helper: Add log entry
    var.update $execution_log {
      value = $execution_log|push:{
        step: 0,
        timestamp: now,
        action: "execution_start",
        details: {execution_id: $execution_id}
      }
    }
    
    // ═══════════════════════════════════════════════════════════
    // CONFIGURATION
    // ═══════════════════════════════════════════════════════════
  
    var $sender_email {
      value = "equotes@amass-amb.com"
    }
  
    var $sender_name {
      value = "Amass Global - FreightFlow"
    }
  
    var $tai_customer_ref {
      value = "10325638"
    }
  
    var $auth_key {
      value = $env.TAI_CLOUD_BROKER_KEY
    }
  
    // Store original inquiry
    var $original_from {
      value = $input.email_from
    }
  
    var $original_subject {
      value = $input.email_subject
    }
  
    var $original_body {
      value = $input.email_body
    }
  
    // ═══════════════════════════════════════════════════════════
    // STEP 1: PARSE EMAIL
    // ═══════════════════════════════════════════════════════════
    var.update $log_step {
      value = $log_step + 1
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "parse_email",
        details: {email_from: $input.email_from}
      }
    }
  
    api.request {
      url = "https://app.apeglobal.io/api:t1nPOzUD/parse_email_smart"
      method = "POST"
      params = {
        email_body: $input.email_body,
        email_from: $input.email_from
      }
      headers = []|push:"Content-Type: application/json"
      timeout = 60
    } as $parse_api_response
  
    var $parse_response {
      value = $parse_api_response.response.result
    }
  
    precondition ($parse_response != null) {
      error_type = "inputerror"
      error = "Failed to parse email"
    }
  
    var $parsed {
      value = $parse_response.ai_response|json_decode
    }
  
    conditional {
      if ($parsed == null) {
        var.update $parsed {
          value = $parse_response
        }
      }
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "parse_email_complete",
        details: {
          provider: $parse_response.provider,
          commodity: $parsed|get:"commodity"
        }
      }
    }
  
    // Extract parsed values with defaults
    var $final_delivery_zip {
      value = $input.delivery_zip
    }
  
    conditional {
      if ($final_delivery_zip == null || (($final_delivery_zip|strlen) == 0)) {
        var.update $final_delivery_zip {
          value = $parsed|get:"delivery_zip"
        }
      }
    }
  
    var $cbm {
      value = $parsed|get:"cbm"
    }
  
    conditional {
      if ($cbm == null || $cbm == 0) {
        var.update $cbm {
          value = 1
        }
      }
    }
  
    var $weight_kg {
      value = $parsed|get:"weight_kg"
    }
  
    conditional {
      if ($weight_kg == null || $weight_kg == 0) {
        var.update $weight_kg {
          value = 500
        }
      }
    }
  
    var $quantity {
      value = $parsed|get:"quantity"
    }
  
    conditional {
      if ($quantity == null || $quantity == 0) {
        var.update $quantity {
          value = 1
        }
      }
    }
  
    var $commodity {
      value = $parsed|get:"commodity"
    }
  
    conditional {
      if ($commodity == null) {
        var.update $commodity {
          value = "General Cargo"
        }
      }
    }
  
    var $delivery_city {
      value = $parsed|get:"delivery_city"
    }
  
    var $delivery_state {
      value = $parsed|get:"delivery_state"
    }
  
    var $delivery_address {
      value = $parsed|get:"delivery_address"
    }
  
    var $consignee_name {
      value = $parsed|get:"consignee_name"
    }
  
    var $length_cm {
      value = $parsed|get:"length_cm"
    }
  
    conditional {
      if ($length_cm == null || $length_cm == 0) {
        var.update $length_cm {
          value = 100
        }
      }
    }
  
    var $width_cm {
      value = $parsed|get:"width_cm"
    }
  
    conditional {
      if ($width_cm == null || $width_cm == 0) {
        var.update $width_cm {
          value = 100
        }
      }
    }
  
    var $height_cm {
      value = $parsed|get:"height_cm"
    }
  
    conditional {
      if ($height_cm == null || $height_cm == 0) {
        var.update $height_cm {
          value = 100
        }
      }
    }
  
    // ═══════════════════════════════════════════════════════════
    // STEP 2: GEOCODE DELIVERY ZIP
    // ═══════════════════════════════════════════════════════════
    var.update $log_step {
      value = $log_step + 1
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "geocode_start",
        details: {zip: $final_delivery_zip}
      }
    }
  
    function.run "api/geocode_zipcode" {
      input = {zipCode: $final_delivery_zip, country: "US"}
    } as $geo_response
  
    precondition ($geo_response.valid) {
      error_type = "inputerror"
      error = "Could not geocode ZIP: " ~ $final_delivery_zip
    }
  
    var $delivery_lat {
      value = $geo_response.latitude
    }
  
    var $delivery_lng {
      value = $geo_response.longitude
    }
  
    conditional {
      if ($delivery_city == null || (($delivery_city|strlen) == 0)) {
        var.update $delivery_city {
          value = $geo_response.city
        }
      }
    }
  
    conditional {
      if ($delivery_state == null || (($delivery_state|strlen) == 0)) {
        var.update $delivery_state {
          value = $geo_response.state
        }
      }
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "geocode_complete",
        details: {
          city: $delivery_city,
          state: $delivery_state,
          lat: $delivery_lat,
          lng: $delivery_lng
        }
      }
    }
  
    // ═══════════════════════════════════════════════════════════
    // STEP 3: FIND CLOSEST CFS
    // ═══════════════════════════════════════════════════════════
    var.update $log_step {
      value = $log_step + 1
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "find_cfs_start",
        details: {}
      }
    }
  
    function.run "door_delivery/find_closest_stg" {
      input = {delivery_lat: $delivery_lat, delivery_lng: $delivery_lng}
    } as $closest_stg_response
  
    precondition ($closest_stg_response.location != null) {
      error_type = "notfound"
      error = "Could not find CFS"
    }
  
    var $cfs {
      value = $closest_stg_response.location
    }
  
    var $cfs_distance_miles {
      value = $closest_stg_response.distance_miles
    }
  
    var $gateway {
      value = $cfs.port_affiliation
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "find_cfs_complete",
        details: {
          cfs_code: $cfs.code,
          cfs_name: $cfs.name,
          gateway: $gateway,
          distance_miles: $cfs_distance_miles
        }
      }
    }
  
    // ═══════════════════════════════════════════════════════════
    // STEP 4: IPI RATE CALCULATION (v4.5 - FIXED FILTER SYNTAX)
    // ═══════════════════════════════════════════════════════════
    var.update $log_step {
      value = $log_step + 1
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "ipi_calculation_start",
        details: {gateway: $gateway, cfs_city: $cfs.city}
      }
    }
  
    db.query ipi_rates {
      where = $db.ipi_rates.is_active == "true"
      return = {type: "list"}
    } as $all_ipi_rates
  
    var $ipi_rate_value {
      value = 0
    }
  
    var $ipi_minimum {
      value = 0
    }
  
    var $ipi_match_type {
      value = "none"
    }
  
    var $ipi_matched_destination {
      value = ""
    }
    
    // Normalize for matching
    var $gateway_normalized {
      value = ($gateway != null ? (($gateway|to_upper)|trim) : "")
    }
    
    var $cfs_city_normalized {
      value = ($cfs.city != null ? (($cfs.city|to_upper)|trim) : "")
    }
    
    // Store lengths for comparison (avoid filter in conditional)
    var $cfs_city_len {
      value = ($cfs_city_normalized|strlen)
    }
  
    // Priority 1: Gateway + CFS city exact match
    foreach ($all_ipi_rates) {
      each as $rate {
        conditional {
          if ($ipi_match_type == "none") {
            var $rate_gateway_upper {
              value = ($rate.gateway != null ? (($rate.gateway|to_upper)|trim) : "")
            }
            
            var $rate_dest_upper {
              value = ($rate.destination != null ? (($rate.destination|to_upper)|trim) : "")
            }
            
            var $rate_dest_len {
              value = ($rate_dest_upper|strlen)
            }
            
            // Check if gateway matches
            conditional {
              if ($rate_gateway_upper == $gateway_normalized) {
                // Check destination match - using pre-calculated lengths
                conditional {
                  if ($cfs_city_len > 0 && $rate_dest_len > 0) {
                    // Check if either contains the other
                    var $dest_contains_city {
                      value = ($rate_dest_upper|contains:$cfs_city_normalized)
                    }
                    
                    var $city_contains_dest {
                      value = ($cfs_city_normalized|contains:$rate_dest_upper)
                    }
                    
                    conditional {
                      if ($dest_contains_city || $city_contains_dest) {
                        // EXACT MATCH FOUND
                        var.update $ipi_rate_value {
                          value = ($rate.ipi_rate != null ? $rate.ipi_rate : 0)
                        }
                        
                        var.update $ipi_minimum {
                          value = ($rate.minimum != null ? $rate.minimum : 0)
                        }
                        
                        var.update $ipi_match_type {
                          value = "exact"
                        }
                        
                        var.update $ipi_matched_destination {
                          value = $rate.destination
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  
    // Priority 2: Gateway-only fallback
    conditional {
      if ($ipi_match_type == "none") {
        foreach ($all_ipi_rates) {
          each as $rate {
            conditional {
              if ($ipi_match_type == "none") {
                var $rate_gw_upper {
                  value = ($rate.gateway != null ? (($rate.gateway|to_upper)|trim) : "")
                }
                
                conditional {
                  if ($rate_gw_upper == $gateway_normalized) {
                    // GATEWAY-ONLY MATCH
                    var.update $ipi_rate_value {
                      value = ($rate.ipi_rate != null ? $rate.ipi_rate : 0)
                    }
                    
                    var.update $ipi_minimum {
                      value = ($rate.minimum != null ? $rate.minimum : 0)
                    }
                    
                    var.update $ipi_match_type {
                      value = "gateway_only"
                    }
                    
                    var.update $ipi_matched_destination {
                      value = $rate.destination
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  
    // Calculate chargeable weight/measure (W/M)
    var $weight_wm {
      value = ($weight_kg / 363)
    }
    
    var $chargeable_wm {
      value = ($cbm > $weight_wm ? $cbm : $weight_wm)
    }
  
    // Calculate IPI cost
    var $ipi_calculated {
      value = ($chargeable_wm * $ipi_rate_value)
    }
  
    var $ipi_total {
      value = $ipi_calculated
    }
  
    var $ipi_minimum_applied {
      value = false
    }
  
    // CRITICAL FIX: Apply minimum if calculated < minimum
    conditional {
      if ($ipi_minimum > 0 && $ipi_calculated < $ipi_minimum) {
        var.update $ipi_total {
          value = $ipi_minimum
        }
        
        var.update $ipi_minimum_applied {
          value = true
        }
      }
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "ipi_calculation_complete",
        details: {
          match_type: $ipi_match_type,
          rate: $ipi_rate_value,
          chargeable_wm: ($chargeable_wm|round:2),
          calculated: ($ipi_calculated|round:2),
          minimum: $ipi_minimum,
          minimum_applied: $ipi_minimum_applied,
          total: ($ipi_total|round:2)
        }
      }
    }
  
    // ═══════════════════════════════════════════════════════════
    // STEP 5: TERMINAL FEES (v4.5 - FIXED WITH NUMERIC FIELDS)
    // ═══════════════════════════════════════════════════════════
    var.update $log_step {
      value = $log_step + 1
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "terminal_fees_start",
        details: {cfs_code: $cfs.code}
      }
    }
  
    db.query stg_facility_fees {
      return = {type: "list"}
    } as $all_fees
  
    var $terminal_fees_total {
      value = 0
    }
  
    var $terminal_breakdown {
      value = {}
    }
    
    var $terminal_found {
      value = false
    }
    
    var $cfs_code_normalized {
      value = ($cfs.code != null ? (($cfs.code|to_upper)|trim) : "")
    }
  
    foreach ($all_fees) {
      each as $fee {
        var $fee_code_upper {
          value = ($fee.CODE != null ? (($fee.CODE|to_upper)|trim) : "")
        }
        
        conditional {
          if ($fee_code_upper == $cfs_code_normalized) {
            var.update $terminal_found {
              value = true
            }
            
            // Use pre-computed numeric fields (much more reliable!)
            var $min_fee {
              value = ($fee.min_in_out_numeric != null ? $fee.min_in_out_numeric : 0)
            }
            
            var $terminal_handling {
              value = ($fee.terminal_handling_numeric != null ? $fee.terminal_handling_numeric : 0)
            }
            
            var $facility_fee {
              value = ($fee.facility_fee_numeric != null ? $fee.facility_fee_numeric : 0)
            }
            
            var $fsc {
              value = ($fee.fsc_numeric != null ? $fee.fsc_numeric : 0)
            }
            
            var.update $terminal_fees_total {
              value = ($min_fee + $terminal_handling + $facility_fee + $fsc)
            }
            
            var.update $terminal_breakdown {
              value = {
                min_in_out       : ($min_fee|round:2),
                terminal_handling: ($terminal_handling|round:2),
                facility_fee     : ($facility_fee|round:2),
                fsc              : ($fsc|round:2)
              }
            }
          }
        }
      }
    }
    
    // DEFAULT FALLBACK if no fees found
    conditional {
      if ($terminal_found == false || $terminal_fees_total == 0) {
        var.update $terminal_fees_total {
          value = 350
        }
        
        var.update $terminal_breakdown {
          value = {
            min_in_out       : 125,
            terminal_handling: 0,
            facility_fee     : 125,
            fsc              : 100,
            note             : "Default values - no CFS match found"
          }
        }
      }
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "terminal_fees_complete",
        details: {
          found: $terminal_found,
          total: ($terminal_fees_total|round:2),
          breakdown: $terminal_breakdown
        }
      }
    }
  
    // ═══════════════════════════════════════════════════════════
    // STEP 6: TAI TRUCKING QUOTES
    // ═══════════════════════════════════════════════════════════
    var.update $log_step {
      value = $log_step + 1
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "tai_quotes_start",
        details: {}
      }
    }
  
    var $length_in {
      value = (($length_cm / 2.54)|round:0)
    }
  
    conditional {
      if ($length_in < 12) {
        var.update $length_in {
          value = 48
        }
      }
    }
  
    var $width_in {
      value = (($width_cm / 2.54)|round:0)
    }
  
    conditional {
      if ($width_in < 12) {
        var.update $width_in {
          value = 40
        }
      }
    }
  
    var $height_in {
      value = (($height_cm / 2.54)|round:0)
    }
  
    conditional {
      if ($height_in < 12) {
        var.update $height_in {
          value = 48
        }
      }
    }
  
    var $weight_lbs {
      value = (($weight_kg * 2.20462)|round:0)
    }
  
    conditional {
      if ($weight_lbs < 100) {
        var.update $weight_lbs {
          value = 500
        }
      }
    }
  
    api.request {
      url = "https://www.taicloud.net/publicapi/shipping/getRateQuote"
      method = "PUT"
      params = {
        AuthenticationKey      : $auth_key,
        OriginZipCode          : $cfs.zip_code,
        OriginCountry          : "USA",
        DestinationZipCode     : $final_delivery_zip,
        DestinationCountry     : "USA",
        Commodities            : [{
          HandlingQuantity: $quantity,
          PackagingType: 120,
          Length: $length_in,
          Width: $width_in,
          Height: $height_in,
          WeightTotal: $weight_lbs,
          PiecesTotal: $quantity,
          FreightClass: 70,
          Description: $commodity,
          HazardousMaterial: false
        }],
        WeightUnits            : "lbs",
        DimensionUnits         : "in",
        AccessorialCodes       : ["LFTP"],
        CustomerReferenceNumber: $tai_customer_ref
      }
      headers = []
        |push:"Content-Type: application/json"
        |push:"Accept: application/json"
      timeout = 90
    } as $tai_response
  
    var $trucking_rates {
      value = []
    }
  
    var $selected_trucking {
      value = null
    }
  
    var $trucking_total {
      value = 0
    }
  
    conditional {
      if ($tai_response.response.status == 200) {
        var $all_rates {
          value = $tai_response.response.result
            |sort:"priceTotal":"asc"
            |slice:0:15
        }
      
        foreach ($all_rates) {
          each as $rate {
            var $qn {
              value = $rate|get:"apiQuoteNumber"
            }
            
            var $qn_len {
              value = ($qn != null ? ($qn|strlen) : 0)
            }
          
            conditional {
              if ($qn != null && $qn_len > 0) {
                var.update $trucking_rates {
                  value = $trucking_rates|push:$rate
                }
              }
            }
          }
        }
      
        var $bc {
          value = ($trucking_rates|count)
        }
      
        // Select 3rd cheapest if available, else cheapest
        conditional {
          if ($bc >= 3) {
            var.update $selected_trucking {
              value = $trucking_rates[2]
            }
          }
        
          elseif ($bc >= 1) {
            var.update $selected_trucking {
              value = $trucking_rates[0]
            }
          }
        }
      
        conditional {
          if ($selected_trucking != null) {
            var.update $trucking_total {
              value = $selected_trucking.priceTotal
            }
          }
        }
      }
    }
  
    precondition ($selected_trucking != null) {
      error_type = "notfound"
      error = "No bookable trucking rates from TAI"
    }
  
    var $carrier_scac {
      value = $selected_trucking|get:"carrierSCAC"
    }
  
    var $carrier_name {
      value = $selected_trucking|get:"carrierName"
    }
  
    var $carrier_service {
      value = $selected_trucking|get:"serviceLevel"
    }
  
    var $api_quote_number {
      value = $selected_trucking|get:"apiQuoteNumber"
    }
  
    var $tariff_description {
      value = $selected_trucking|get:"tariffDescription"
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "tai_quotes_complete",
        details: {
          rates_count: ($trucking_rates|count),
          selected_carrier: $carrier_name,
          selected_total: ($trucking_total|round:2)
        }
      }
    }
  
    // ═══════════════════════════════════════════════════════════
    // STEP 7: CALCULATE TOTALS
    // ═══════════════════════════════════════════════════════════
    var.update $log_step {
      value = $log_step + 1
    }
  
    var $inland_subtotal {
      value = ($ipi_total + $terminal_fees_total)
    }
  
    var $grand_total {
      value = ($inland_subtotal + $trucking_total)
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "totals_calculated",
        details: {
          ipi: ($ipi_total|round:2),
          terminal: ($terminal_fees_total|round:2),
          trucking: ($trucking_total|round:2),
          grand_total: ($grand_total|round:2)
        }
      }
    }
  
    // ═══════════════════════════════════════════════════════════
    // STEP 8: STORE QUOTE
    // ═══════════════════════════════════════════════════════════
    var.update $log_step {
      value = $log_step + 1
    }
  
    var $zip_prefix {
      value = "000"
    }
    
    var $zip_len {
      value = ($final_delivery_zip != null ? ($final_delivery_zip|strlen) : 0)
    }
  
    conditional {
      if ($final_delivery_zip != null && $zip_len >= 3) {
        var.update $zip_prefix {
          value = ($final_delivery_zip|slice:0:3)
        }
      }
    }
  
    db.add email_quote {
      data = {
        email_from          : $input.email_from,
        email_subject       : $input.email_subject,
        email_body          : $input.email_body,
        tenant_id           : 2,
        commodity           : $commodity,
        quantity            : $quantity,
        cbm                 : $cbm,
        weight_kg           : $weight_kg,
        weight_lbs          : $weight_lbs,
        delivery_city       : $delivery_city,
        delivery_state      : $delivery_state,
        delivery_zip        : $final_delivery_zip,
        cfs_code            : $cfs.code,
        cfs_name            : $cfs.name,
        gateway             : $gateway,
        carrier_scac        : $carrier_scac,
        carrier_name        : $carrier_name,
        carrier_quote_number: $api_quote_number,
        ipi_total           : $ipi_total,
        terminal_fees_total : $terminal_fees_total,
        trucking_total      : $trucking_total,
        grand_total         : $grand_total,
        currency            : "USD",
        status              : "pending",
        quoted_at           : "now"
      }
    } as $email_quote_record
  
    var $email_id {
      value = "EQ-" ~ $email_quote_record.id ~ "-" ~ $zip_prefix
    }
  
    db.edit email_quote {
      field_name = "id"
      field_value = $email_quote_record.id
      data = {email_id: $email_id}
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "quote_stored",
        details: {
          quote_id: $email_quote_record.id,
          email_id: $email_id
        }
      }
    }
  
    // ═══════════════════════════════════════════════════════════
    // STEP 9: BOOK WITH TAI
    // ═══════════════════════════════════════════════════════════
    var.update $log_step {
      value = $log_step + 1
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "tai_booking_start",
        details: {}
      }
    }
  
    var $pickup_stop {
      value = {
        stopType      : "First Pickup",
        shipmentStopId: "0",
        companyName   : $cfs.name,
        contactName   : "CFS Operations",
        city          : $cfs.city,
        state         : $cfs.state,
        zipCode       : $cfs.zip_code,
        country       : "USA",
        streetAddress : $cfs.address,
        phone         : "555-555-5555",
        email         : "cfs@freightflow.com"
      }
    }
  
    var $delivery_stop_name {
      value = "Consignee"
    }
  
    conditional {
      if ($consignee_name != null) {
        var.update $delivery_stop_name {
          value = $consignee_name
        }
      }
    }
  
    var $delivery_stop_address {
      value = "TBD"
    }
  
    conditional {
      if ($delivery_address != null) {
        var.update $delivery_stop_address {
          value = $delivery_address
        }
      }
    }
  
    var $delivery_stop {
      value = {
        stopType      : "Last Drop",
        shipmentStopId: "0",
        companyName   : $delivery_stop_name,
        contactName   : "Receiving",
        city          : $delivery_city,
        state         : $delivery_state,
        zipCode       : $final_delivery_zip,
        country       : "USA",
        streetAddress : $delivery_stop_address,
        phone         : "555-555-5555",
        email         : "consignee@example.com"
      }
    }
  
    api.request {
      url = "https://atl.taicloud.net/PublicApi/Shipping/v2/Shipments"
      method = "POST"
      params = {
        AuthenticationKey      : $auth_key,
        customerReferenceNumber: $tai_customer_ref,
        shipmentType           : "LTL",
        serviceLevel           : $carrier_service,
        carrierSCAC            : $carrier_scac,
        rateShipment           : true,
        isCommitted            : false,
        weightUnits            : "lbs",
        dimensionUnits         : "in",
        stops                  : [$pickup_stop, $delivery_stop],
        commodities            : [{
          description: $commodity,
          freightClass: 70,
          weightTotal: $weight_lbs,
          piecesTotal: $quantity,
          handlingQuantity: $quantity,
          packagingType: "Pallet",
          length: $length_in,
          width: $width_in,
          height: $height_in,
          hazardousMaterial: false,
          stackable: true
        }],
        accessorialCodes       : [],
        tariffDescription      : $tariff_description
      }
      headers = []
        |push:"Content-Type: application/json"
        |push:"Accept: application/json"
        |push:"x-api-key: " ~ $auth_key
      timeout = 45
    } as $booking_response
  
    // ═══════════════════════════════════════════════════════════
    // STEP 10: PROCESS BOOKING
    // ═══════════════════════════════════════════════════════════
  
    var $tai_shipment_id {
      value = null
    }
  
    var $tai_bol_url {
      value = null
    }
  
    var $booking_status {
      value = "quote_only"
    }
  
    var $booking_raw {
      value = $booking_response.response.result
    }
  
    var $booking_http {
      value = $booking_response.response|get:"status"
    }
  
    conditional {
      if ($booking_http == 200 || $booking_http == 201) {
        var $br {
          value = $booking_response.response.result
        }
      
        var.update $tai_shipment_id {
          value = $br|get:"shipmentID"
        }
      
        conditional {
          if ($tai_shipment_id == null) {
            var.update $tai_shipment_id {
              value = $br|get:"ShipmentId"
            }
          }
        }
      
        var.update $tai_bol_url {
          value = $br|get:"billOfLadingURL"
        }
      
        var.update $booking_status {
          value = "booked"
        }
      
        db.edit email_quote {
          field_name = "id"
          field_value = $email_quote_record.id
          data = {
            status         : "booked",
            tai_shipment_id: $tai_shipment_id,
            tai_bol_url    : $tai_bol_url,
            booked_at      : "now"
          }
        }
      }
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "tai_booking_complete",
        details: {
          status: $booking_status,
          tai_shipment_id: $tai_shipment_id,
          http_status: $booking_http
        }
      }
    }
  
    // ═══════════════════════════════════════════════════════════
    // STEP 11: BUILD ENHANCED EMAIL HTML
    // ═══════════════════════════════════════════════════════════
    var.update $log_step {
      value = $log_step + 1
    }
  
    var $shipment_display {
      value = "N/A"
    }
  
    conditional {
      if ($tai_shipment_id != null) {
        var.update $shipment_display {
          value = "" ~ $tai_shipment_id
        }
      }
    }
  
    var $bol_display {
      value = "Pending"
    }
  
    conditional {
      if ($tai_bol_url != null) {
        var.update $bol_display {
          value = "Available"
        }
      }
    }
  
    var $status_color {
      value = "#ffc107"
    }
  
    conditional {
      if ($booking_status == "booked") {
        var.update $status_color {
          value = "#28a745"
        }
      }
    }
  
    var $status_text {
      value = "QUOTE ONLY"
    }
  
    conditional {
      if ($booking_status == "booked") {
        var.update $status_text {
          value = "BOOKED"
        }
      }
    }
  
    var $email_subject_out {
      value = "[FreightFlow] " ~ $status_text ~ " #" ~ $shipment_display ~ " - " ~ $cfs.city ~ " to " ~ $delivery_city
    }
  
    // Truncate body for display
    var $body_preview {
      value = $original_body
    }
    
    var $body_len {
      value = ($original_body != null ? ($original_body|strlen) : 0)
    }
  
    conditional {
      if ($original_body != null && $body_len > 500) {
        var.update $body_preview {
          value = ($original_body|slice:0:500) ~ "..."
        }
      }
    }
  
    // Build minimum applied text
    var $min_applied_html {
      value = ""
    }
  
    conditional {
      if ($ipi_minimum_applied) {
        var.update $min_applied_html {
          value = "<div class='ipi-formula'>✓ Minimum Applied: $" ~ ($ipi_minimum|round:2) ~ "</div>"
        }
      }
    }
  
    // Enhanced HTML with IPI details
    var $email_html {
      value = "<!DOCTYPE html><html><head><style>body{font-family:Arial,sans-serif;margin:0;padding:20px;background:#f0f0f0}.c{max-width:650px;margin:0 auto;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1)}.h{background:linear-gradient(135deg,#1a237e,#0d47a1);color:#fff;padding:30px;text-align:center}.h h1{margin:0 0 10px}.badge{display:inline-block;background:" ~ $status_color ~ ";padding:10px 25px;border-radius:25px;font-weight:bold;font-size:14px}.s{padding:25px;border-bottom:1px solid #e0e0e0}.s h2{color:#1a237e;margin:0 0 20px;font-size:16px;border-bottom:2px solid #1a237e;padding-bottom:10px}.r{display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #f0f0f0}.r:last-child{border:none}.l{color:#666}.v{font-weight:600;color:#333}.t{background:#1a237e;color:#fff;padding:25px;text-align:center}.t .amt{font-size:32px;font-weight:bold}.f{background:#f5f5f5;padding:20px;text-align:center;color:#666;font-size:12px}.inquiry{background:#fffbeb;border:1px solid #fbbf24;border-radius:8px;padding:15px;margin:15px 0}.inquiry-from{color:#666;font-size:13px;margin-bottom:5px}.inquiry-subject{color:#333;font-weight:600;margin-bottom:10px}.inquiry-body{color:#444;font-size:13px;white-space:pre-wrap;background:#fff;padding:10px;border-radius:4px;max-height:200px;overflow:auto}.ipi-detail{background:#e3f2fd;padding:10px;margin:10px 0;border-radius:5px;font-size:13px}.ipi-formula{color:#1565c0;font-family:monospace;margin:5px 0}</style></head><body><div class='c'><div class='h'><h1>LTL Shipment Confirmation</h1><div class='badge'>" ~ $status_text ~ "</div></div><div class='s'><h2>BOOKING DETAILS</h2><div class='r'><span class='l'>Quote Reference:</span><span class='v'>" ~ $email_id ~ "</span></div><div class='r'><span class='l'>TAI Shipment ID:</span><span class='v' style='color:#1a237e;font-size:18px'>" ~ $shipment_display ~ "</span></div><div class='r'><span class='l'>BOL Status:</span><span class='v'>" ~ $bol_display ~ "</span></div><div class='r'><span class='l'>Carrier:</span><span class='v'>" ~ $carrier_name ~ " (" ~ $carrier_scac ~ ")</span></div><div class='r'><span class='l'>Quote Number:</span><span class='v'>" ~ $api_quote_number ~ "</span></div></div><div class='s'><h2>ROUTING</h2><div class='r'><span class='l'>Gateway:</span><span class='v'>" ~ $gateway ~ "</span></div><div class='r'><span class='l'>Pickup CFS:</span><span class='v'>" ~ $cfs.name ~ "</span></div><div class='r'><span class='l'>Origin:</span><span class='v'>" ~ $cfs.city ~ ", " ~ $cfs.state ~ " " ~ $cfs.zip_code ~ "</span></div><div class='r'><span class='l'>Destination:</span><span class='v'>" ~ $delivery_city ~ ", " ~ $delivery_state ~ " " ~ $final_delivery_zip ~ "</span></div></div><div class='s'><h2>CARGO</h2><div class='r'><span class='l'>Commodity:</span><span class='v'>" ~ $commodity ~ "</span></div><div class='r'><span class='l'>Quantity:</span><span class='v'>" ~ $quantity ~ " pcs</span></div><div class='r'><span class='l'>Volume:</span><span class='v'>" ~ $cbm ~ " CBM</span></div><div class='r'><span class='l'>Weight:</span><span class='v'>" ~ $weight_kg ~ " KG / " ~ $weight_lbs ~ " LBS</span></div></div><div class='s'><h2>CHARGES BREAKDOWN</h2><div class='ipi-detail'><strong>IPI Inland Charges - $" ~ ($ipi_total|round:2) ~ "</strong><div class='ipi-formula'>Rate: $" ~ ($ipi_rate_value|round:2) ~ " per W/M</div><div class='ipi-formula'>Chargeable W/M: " ~ ($chargeable_wm|round:2) ~ "</div><div class='ipi-formula'>Match Type: " ~ $ipi_match_type ~ " (" ~ $ipi_matched_destination ~ ")</div>" ~ $min_applied_html ~ "</div><div class='r'><span class='l'>Terminal Fees:</span><span class='v'>$" ~ ($terminal_fees_total|round:2) ~ "</span></div><div class='r'><span class='l'>Trucking (" ~ $carrier_service ~ "):</span><span class='v'>$" ~ ($trucking_total|round:2) ~ "</span></div></div><div class='t'><div>GRAND TOTAL</div><div class='amt'>$" ~ ($grand_total|round:2) ~ " USD</div></div><div class='s'><h2>ORIGINAL INQUIRY</h2><div class='inquiry'><div class='inquiry-from'>From: " ~ ($original_from != null ? $original_from : "Unknown") ~ "</div><div class='inquiry-subject'>Subject: " ~ ($original_subject != null ? $original_subject : "No Subject") ~ "</div><div class='inquiry-body'>" ~ ($body_preview != null ? $body_preview : "No content") ~ "</div></div></div><div class='f'><p><strong>FreightFlow Pro v4.5</strong> | Amass Global Network</p><p>Quote ID: " ~ $email_quote_record.id ~ " | Ref: " ~ $email_id ~ " | Execution: " ~ $execution_id ~ "</p></div></div></body></html>"
    }
  
    // ═══════════════════════════════════════════════════════════
    // STEP 12: SEND EMAIL TO equotes@amass-amb.com
    // ═══════════════════════════════════════════════════════════
    var.update $log_step {
      value = $log_step + 1
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "email_send_start",
        details: {to: "equotes@amass-amb.com"}
      }
    }
  
    api.request {
      url = "https://api.sendgrid.com/v3/mail/send"
      method = "POST"
      params = {
        personalizations: [{
          to: [{email: "equotes@amass-amb.com"}],
          subject: $email_subject_out
        }],
        from            : {
          email: $sender_email,
          name: $sender_name
        },
        content         : [{
          type: "text/html",
          value: $email_html
        }]
      }
      headers = []
        |push:"Authorization: Bearer " ~ $env.sendgrid_api_key
        |push:"Content-Type: application/json"
      timeout = 30
    } as $email_response
  
    var $email_sent {
      value = ($email_response.response.status == 202 || $email_response.response.status == 200)
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "email_send_complete",
        details: {
          sent: $email_sent,
          http_status: $email_response.response.status
        }
      }
    }
  
    // ═══════════════════════════════════════════════════════════
    // STEP 13: FINAL RESPONSE
    // ═══════════════════════════════════════════════════════════
    var.update $log_step {
      value = $log_step + 1
    }
    
    var.update $execution_log {
      value = $execution_log|push:{
        step: $log_step,
        timestamp: now,
        action: "execution_complete",
        details: {}
      }
    }
  
    var $final_response {
      value = {
        success         : ($booking_status == "booked"),
        email_id        : $email_id,
        quote_id        : $email_quote_record.id,
        version         : "v4.5",
        execution_id    : $execution_id,
        booking         : {
          status: $booking_status,
          tai_shipment_id: $tai_shipment_id,
          bol_url: $tai_bol_url,
          carrier: {
            name: $carrier_name,
            scac: $carrier_scac,
            service: $carrier_service
          },
          http_status: $booking_http
        },
        routing         : {
          gateway: $gateway,
          cfs: {
            code: $cfs.code,
            name: $cfs.name,
            city: $cfs.city,
            state: $cfs.state
          }
        },
        delivery        : {
          city: $delivery_city,
          state: $delivery_state,
          zip: $final_delivery_zip
        },
        pricing         : {
          ipi: {
            total: ($ipi_total|round:2),
            rate: $ipi_rate_value,
            chargeable_wm: ($chargeable_wm|round:2),
            minimum: $ipi_minimum,
            minimum_applied: $ipi_minimum_applied,
            match_type: $ipi_match_type,
            matched_destination: $ipi_matched_destination
          },
          terminal: ($terminal_fees_total|round:2),
          trucking: ($trucking_total|round:2),
          total: ($grand_total|round:2)
        },
        email           : {
          sent: $email_sent,
          to: "equotes@amass-amb.com",
          subject: $email_subject_out
        },
        original_inquiry: {
          from: $original_from,
          subject: $original_subject
        },
        execution_log   : $execution_log
      }
    }
  }

  response = $final_response
  history = "all"
}
