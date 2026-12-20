// sending quote email for door delivery quotes 
function "quote email notification" {
  input {
    int shipment?
  }

  stack {
    db.get shipment {
      field_name = "id"
      field_value = $input.shipment
    } as $shipment
  
    var $subject {
      value = "New LCL Booking - " ~ $shipment.carrier_scac ~ " - Shipment #" ~ $shipment.id
    }
  
    var $body {
      value = "Shipment ID: #" ~ $shipment.id ~ "\nTAI Reference: " ~ $shipment.tai_shipment_id ~ "\nCarrier: " ~ $shipment.carrier_name ~ " (" ~ $shipment.carrier_scac ~ ")\nRoute: " ~ $shipment.origin_zip ~ " → " ~ $shipment.destination_zip ~ "\nTotal: $" ~ $shipment.total_charge ~ "\nStatus: " ~ $shipment.status ~ "\n\nFreightFlow AI - Amass Global Network"
    }
  
    var $recipient {
      value = "equotes@amass-amb.com"
    }
  
    function.run sendgrid_basic_send {
      input = {to_email: $recipient, subject: $subject, body: $body}
    } as $sendgrid_response
  
    var $sg_message_id {
      value = ($sendgrid_response.message_id != null) ? ($sendgrid_response.message_id ~ "") : ""
    }
  
    db.add notification {
      data = {
        created_at         : "now"
        user_id            : $shipment.user_id
        customer_id        : $shipment.customer_id
        shipment_id        : $shipment.id
        notification_type  : "booking_confirmation"
        title              : $subject
        message            : $body
        send_email         : true
        send_sms           : false
        send_push          : false
        email_sent         : true
        email_sent_at      : "now"
        sms_sent           : false
        is_read            : false
        priority           : "normal"
        recipient_email    : $recipient
        sendgrid_message_id: $sg_message_id
      }
    } as $notification
  }

  response = {
    success            : true
    shipment           : $shipment
    notification_id    : $notification.id
    email_sent_to      : $recipient
    sendgrid_message_id: $sg_message_id
  }

  tags = ["quote", "email", "notification"]
}