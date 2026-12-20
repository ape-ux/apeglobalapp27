// Store quote record in email_quote table
// Creates comprehensive record with all pricing and booking details
function "newton/store_quote_record" {
  input {
    text email_from? filters=trim
    text email_subject? filters=trim
    text email_body? filters=trim
    json parsed_data
    json cfs
    json delivery_location
    json pricing
    json booking
    text commodity?="General Cargo" filters=trim
    int quantity?=1
    int tenant_id?=2
  }

  stack {
    // Extract ZIP prefix for email_id generation
    var $zip_prefix {
      value = "000"
    }

    var $zip {
      value = $input.delivery_location|get:"zip":null
    }

    conditional {
      if ($zip != null && ($zip|strlen) >= 3) {
        var.update $zip_prefix {
          value = $zip|slice:0:3
        }
      }
    }

    // Calculate weight in lbs
    var $weight_kg {
      value = $input.parsed_data|get:"weight_kg":500
    }

    var $weight_lbs {
      value = ($weight_kg * 2.20462)|round:0
    }

    // Determine initial status
    var $booking_status {
      value = $input.booking|get:"status":"pending"
    }

    var $initial_status {
      value = "pending"
    }

    conditional {
      if ($booking_status == "booked") {
        var.update $initial_status {
          value = "booked"
        }
      }
    }

    // Extract values safely
    var $cbm {
      value = $input.parsed_data|get:"cbm":1
    }

    var $length_cm {
      value = $input.parsed_data|get:"length_cm":100
    }

    var $width_cm {
      value = $input.parsed_data|get:"width_cm":100
    }

    var $height_cm {
      value = $input.parsed_data|get:"height_cm":100
    }

    // CFS data
    var $cfs_id {
      value = $input.cfs|get:"id":null
    }

    var $cfs_code {
      value = $input.cfs|get:"code":null
    }

    var $cfs_name {
      value = $input.cfs|get:"name":null
    }

    var $cfs_address {
      value = $input.cfs|get:"address":null
    }

    var $cfs_city {
      value = $input.cfs|get:"city":null
    }

    var $cfs_state {
      value = $input.cfs|get:"state":null
    }

    var $cfs_zip {
      value = $input.cfs|get:"zip_code":null
    }

    var $gateway {
      value = $input.cfs|get:"gateway":null
    }

    // Delivery location
    var $delivery_city {
      value = $input.delivery_location|get:"city":null
    }

    var $delivery_state {
      value = $input.delivery_location|get:"state":null
    }

    var $delivery_zip {
      value = $input.delivery_location|get:"zip":null
    }

    // Pricing
    var $ipi_total {
      value = $input.pricing|get:"ipi":0
    }

    var $terminal_total {
      value = $input.pricing|get:"terminal":0
    }

    var $trucking_total {
      value = $input.pricing|get:"trucking":0
    }

    var $grand_total {
      value = $input.pricing|get:"grand_total":0
    }

    // Booking - selected rate
    var $selected_rate {
      value = $input.booking|get:"selected_rate":{}
    }

    var $carrier_scac {
      value = $selected_rate|get:"carrierSCAC":null
    }

    var $carrier_name {
      value = $selected_rate|get:"carrierName":null
    }

    var $carrier_quote_number {
      value = $selected_rate|get:"apiQuoteNumber":null
    }

    var $carrier_service {
      value = $selected_rate|get:"serviceLevel":null
    }

    var $tai_shipment_id {
      value = $input.booking|get:"tai_shipment_id":null
    }

    var $bol_url {
      value = $input.booking|get:"bol_url":null
    }

    // Set booked_at if status is booked
    var $booked_at {
      value = null
    }

    conditional {
      if ($initial_status == "booked") {
        var.update $booked_at {
          value = now
        }
      }
    }

    // Create database record
    db.add email_quote {
      data = {
        email_from: $input.email_from,
        email_subject: $input.email_subject,
        email_body: $input.email_body,
        tenant_id: $input.tenant_id,
        commodity: $input.commodity,
        quantity: $input.quantity,
        cbm: $cbm,
        weight_kg: $weight_kg,
        weight_lbs: $weight_lbs,
        length_cm: $length_cm,
        width_cm: $width_cm,
        height_cm: $height_cm,
        delivery_city: $delivery_city,
        delivery_state: $delivery_state,
        delivery_zip: $delivery_zip,
        cfs_id: $cfs_id,
        cfs_code: $cfs_code,
        cfs_name: $cfs_name,
        cfs_address: $cfs_address,
        cfs_city: $cfs_city,
        cfs_state: $cfs_state,
        cfs_zip: $cfs_zip,
        gateway: $gateway,
        carrier_scac: $carrier_scac,
        carrier_name: $carrier_name,
        carrier_quote_number: $carrier_quote_number,
        carrier_service: $carrier_service,
        ipi_total: $ipi_total,
        terminal_fees_total: $terminal_total,
        trucking_total: $trucking_total,
        grand_total: $grand_total,
        currency: "USD",
        status: $initial_status,
        tai_shipment_id: $tai_shipment_id,
        quoted_at: now,
        booked_at: $booked_at
      }
    } as $record

    // Generate human-readable email_id using sprintf
    var $email_id {
      value = "EQ-%d-%s"|sprintf:$record.id:$zip_prefix
    }

    // Update record with email_id
    db.edit email_quote {
      field_name = "id"
      field_value = $record.id
      data = {email_id: $email_id}
    }
  }

  response = {
    success: true,
    quote_id: $record.id,
    email_id: $email_id,
    status: $initial_status
  }
}
