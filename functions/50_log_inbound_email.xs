function log_inbound_email {
  input {
    text sender
    text recipient
    text subject
    text body
  }

  stack {
    db.add inbound_email_log {
      data = {
        from_address: $input.sender
        to_address  : $input.recipient
        subject     : $input.subject
        body_text   : $input.body
        status      : "received"
        received_at : "now"
      }
    } as $log
  }

  response = $log
}