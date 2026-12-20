// Send quote confirmation email via SendGrid
// Generates HTML email with complete quote details
function "newton/send_quote_email" {
  input {
    text email_id filters=trim
    int quote_id
    json booking
    json cfs
    json delivery
    json pricing
    json parsed_data
    text parse_method?="unknown" filters=trim
    text original_from? filters=trim
    text original_subject? filters=trim
    text original_body? filters=trim
    text recipient_email?="equotes@amass-amb.com" filters=trim
  }

  stack {
    var $sender_email {
      value = "equotes@amass-amb.com"
    }

    var $sender_name {
      value = "Amass Global - FreightFlow"
    }

    var $sendgrid_key {
      value = $env.sendgrid_api_key
    }

    // Validate SendGrid key
    precondition ($sendgrid_key != null && ($sendgrid_key|strlen) > 0) {
      error_type = "standard"
      error = {
        code: "MISSING_SENDGRID_KEY",
        message: "SendGrid API key not configured"
      }
    }

    // Determine status display
    var $booking_status {
      value = $input.booking|get:"status":"pending"
    }

    var $status_text {
      value = "QUOTE ONLY"
    }

    var $status_color {
      value = "#ffc107"
    }

    conditional {
      if ($booking_status == "booked") {
        var.update $status_text {
          value = "BOOKED"
        }

        var.update $status_color {
          value = "#28a745"
        }
      }
    }

    // Shipment ID display
    var $tai_shipment_id {
      value = $input.booking|get:"tai_shipment_id":null
    }

    var $shipment_display {
      value = "N/A"
    }

    conditional {
      if ($tai_shipment_id != null) {
        var.update $shipment_display {
          value = $tai_shipment_id
        }
      }
    }

    // BOL status
    var $bol_url {
      value = $input.booking|get:"bol_url":null
    }

    var $bol_display {
      value = "Pending"
    }

    conditional {
      if ($bol_url != null) {
        var.update $bol_display {
          value = "Available"
        }
      }
    }

    // Carrier info
    var $selected_rate {
      value = $input.booking|get:"selected_rate":{}
    }

    var $carrier_name {
      value = $selected_rate|get:"carrierName":"TBD"
    }

    var $carrier_scac {
      value = $selected_rate|get:"carrierSCAC":"TBD"
    }

    // CFS info
    var $cfs_gateway {
      value = $input.cfs|get:"gateway":"TBD"
    }

    var $cfs_name {
      value = $input.cfs|get:"name":"TBD"
    }

    var $cfs_city {
      value = $input.cfs|get:"city":"TBD"
    }

    var $cfs_state {
      value = $input.cfs|get:"state":"XX"
    }

    // Delivery info
    var $delivery_city {
      value = $input.delivery|get:"city":"TBD"
    }

    var $delivery_state {
      value = $input.delivery|get:"state":"XX"
    }

    var $delivery_zip {
      value = $input.delivery|get:"zip":"00000"
    }

    // Cargo info
    var $commodity {
      value = $input.parsed_data|get:"commodity":"General Cargo"
    }

    var $quantity {
      value = $input.parsed_data|get:"quantity":1
    }

    var $cbm {
      value = $input.parsed_data|get:"cbm":1
    }

    var $weight_kg {
      value = $input.parsed_data|get:"weight_kg":500
    }

    // Pricing
    var $ipi_cost {
      value = $input.pricing|get:"ipi":0
    }

    var $terminal_cost {
      value = $input.pricing|get:"terminal":0
    }

    var $trucking_cost {
      value = $input.pricing|get:"trucking":0
    }

    var $grand_total {
      value = $input.pricing|get:"grand_total":0
    }

    var $is_local_pickup {
      value = $input.pricing|get:"is_local_pickup":false
    }

    // IPI note HTML
    var $ipi_note_html {
      value = ""
    }

    conditional {
      if ($is_local_pickup == true) {
        var.update $ipi_note_html {
          value = "<div style='color:#28a745;font-weight:bold;margin:10px 0'>✓ Local CFS Pickup - IPI Waived</div>"
        }
      }
    }

    // Build HTML email using template engine
    util.template_engine {
      value = """
<!DOCTYPE html>
<html>
<head>
<style>
body{font-family:Arial,sans-serif;margin:0;padding:20px;background:#f0f0f0}
.c{max-width:650px;margin:0 auto;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1)}
.h{background:linear-gradient(135deg,#1a237e,#0d47a1);color:#fff;padding:30px;text-align:center}
.h h1{margin:0 0 10px}
.badge{display:inline-block;background:{{ status_color }};padding:10px 25px;border-radius:25px;font-weight:bold;font-size:14px}
.s{padding:25px;border-bottom:1px solid #e0e0e0}
.s h2{color:#1a237e;margin:0 0 20px;font-size:16px;border-bottom:2px solid #1a237e;padding-bottom:10px}
.r{display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #f0f0f0}
.r:last-child{border:none}
.l{color:#666}
.v{font-weight:600;color:#333}
.t{background:#1a237e;color:#fff;padding:25px;text-align:center}
.t .amt{font-size:32px;font-weight:bold}
.f{background:#f5f5f5;padding:20px;text-align:center;color:#666;font-size:12px}
</style>
</head>
<body>
<div class="c">
  <div class="h">
    <h1>LTL Shipment</h1>
    <div class="badge">{{ status_text }}</div>
    <div style="color:#fff;margin-top:10px;font-size:12px">Parsed: {{ parse_method }}</div>
  </div>

  <div class="s">
    <h2>BOOKING</h2>
    <div class="r"><span class="l">Quote Ref:</span><span class="v">{{ email_id }}</span></div>
    <div class="r"><span class="l">TAI Shipment:</span><span class="v">{{ shipment_display }}</span></div>
    <div class="r"><span class="l">BOL:</span><span class="v">{{ bol_display }}</span></div>
    <div class="r"><span class="l">Carrier:</span><span class="v">{{ carrier_name }} ({{ carrier_scac }})</span></div>
  </div>

  <div class="s">
    <h2>ROUTING</h2>
    <div class="r"><span class="l">Gateway:</span><span class="v">{{ cfs_gateway }}</span></div>
    <div class="r"><span class="l">CFS:</span><span class="v">{{ cfs_name }}</span></div>
    <div class="r"><span class="l">Origin:</span><span class="v">{{ cfs_city }}, {{ cfs_state }}</span></div>
    <div class="r"><span class="l">Destination:</span><span class="v">{{ delivery_city }}, {{ delivery_state }} {{ delivery_zip }}</span></div>
  </div>

  <div class="s">
    <h2>CARGO</h2>
    <div class="r"><span class="l">Commodity:</span><span class="v">{{ commodity }}</span></div>
    <div class="r"><span class="l">Quantity:</span><span class="v">{{ quantity }} pcs</span></div>
    <div class="r"><span class="l">Volume:</span><span class="v">{{ cbm|round:2 }} CBM</span></div>
    <div class="r"><span class="l">Weight:</span><span class="v">{{ weight_kg|round:0 }} KG</span></div>
  </div>

  <div class="s">
    <h2>CHARGES</h2>
    {{ ipi_note_html|raw }}
    <div class="r"><span class="l">IPI Inland:</span><span class="v">${{ ipi_cost|round:2 }}</span></div>
    <div class="r"><span class="l">Terminal Fees:</span><span class="v">${{ terminal_cost|round:2 }}</span></div>
    <div class="r"><span class="l">Trucking:</span><span class="v">${{ trucking_cost|round:2 }}</span></div>
  </div>

  <div class="t">
    <div>GRAND TOTAL</div>
    <div class="amt">${{ grand_total|round:2 }} USD</div>
  </div>

  <div class="f">
    <p>FreightFlow Pro v5.0 | Quote: {{ quote_id }} | {{ email_id }}</p>
  </div>
</div>
</body>
</html>
      """
    } as $html

    // Build email subject
    var $subject {
      value = "[FreightFlow] %s #%s - %s to %s"|sprintf:$status_text:$shipment_display:$cfs_city:$delivery_city
    }

    // Build personalizations
    var $to_array {
      value = []
    }

    var $to_object {
      value = {email: $input.recipient_email}
    }

    array.push $to_array {
      value = $to_object
    }

    var $personalizations {
      value = []
    }

    var $personalization_obj {
      value = {
        to: $to_array,
        subject: $subject
      }
    }

    array.push $personalizations {
      value = $personalization_obj
    }

    // Build content
    var $content_array {
      value = []
    }

    var $content_obj {
      value = {
        type: "text/html",
        value: $html
      }
    }

    array.push $content_array {
      value = $content_obj
    }

    // Build auth header
    var $auth_header {
      value = "Authorization: Bearer "
    }

    text.append $auth_header {
      value = $sendgrid_key
    }

    // Send email via SendGrid
    var $sent {
      value = false
    }

    var $http_status {
      value = 0
    }

    try_catch {
      try {
        api.request {
          url = "https://api.sendgrid.com/v3/mail/send"
          method = "POST"
          params = {
            personalizations: $personalizations,
            from: {
              email: $sender_email,
              name: $sender_name
            },
            content: $content_array
          }
          headers = []
            |push:$auth_header
            |push:"Content-Type: application/json"
          timeout = 30
        } as $email_response

        var.update $http_status {
          value = $email_response.response.status
        }

        conditional {
          if ($http_status == 202 || $http_status == 200) {
            var.update $sent {
              value = true
            }
          }
        }
      }

      catch {
        var.update $sent {
          value = false
        }
      }
    }
  }

  response = {
    success: $sent,
    http_status: $http_status,
    subject: $subject,
    to: $input.recipient_email
  }
}
