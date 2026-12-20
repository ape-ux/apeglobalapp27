// Process inbound email via SendGrid webhook - Direct to enstein API
// Receives SendGrid Inbound Parse webhook. Calls enstein API directly for quote generation.
query "sendgrid-inbound_webhook" verb=POST {
  api_group = "Sendgrid Validation"

  input {
  }

  stack {
    // SendGrid Inbound Parse sends multipart/form-data, not JSON
    util.get_input {
      encoding = "form"
    } as $raw_webhook_payload
  
    var $sender_email {
      value = $raw_webhook_payload.from ?? "unknown@email.com"
    }
  
    var $email_subject {
      value = $raw_webhook_payload.subject ?? "Quote Request"
    }
  
    var $email_body {
      value = $raw_webhook_payload.text ?? ""
    }
  
    var $to_address {
      value = $raw_webhook_payload.to ?? ""
    }
  
    var $body_html {
      value = $raw_webhook_payload.html ?? ""
    }
  
    db.add inbound_email_log {
      data = {
        from_address: $sender_email
        to_address  : $to_address
        subject     : $email_subject
        body_text   : $email_body
        body_html   : $body_html
        received_at : "now"
        status      : "processing"
      }
    } as $email_log
  
    var $enstein_result {
      value = null
    }
  
    var $error_message {
      value = ""
    }
  
    var $final_status {
      value = "processing"
    }
  
    try_catch {
      try {
        api.request {
          url = $env.XANO_BASE_URL + "/api:E1Skvg8o/enstein"
          method = "POST"
          params = {
            subject   : $email_subject
            body      : $email_body
            email_from: $sender_email
          }
        
          headers = []
            |push:"Content-Type: application/json"
        } as $enstein_response
      
        var $enstein_result {
          value = $enstein_response
        }
      
        var $final_status {
          value = "completed"
        }
      
        db.edit inbound_email_log {
          field_name = "id"
          field_value = $email_log.id
          data = {
            parsed_data   : $enstein_response.email_analysis ?? null
            agent_response: $enstein_response.rate_quotes ?? null
            processed_at  : "now"
            status        : "completed"
          }
        } as $edit_success
      }
    
      catch {
        var $error_message {
          value = "enstein API error: " ~ ($_error.message ?? "unknown") ~ " | code: " ~ ($_error.code ?? "none")
        }
      
        var $final_status {
          value = "quote_failed"
        }
      
        db.edit inbound_email_log {
          field_name = "id"
          field_value = $email_log.id
          data = {status: "quote_failed", error_log: $error_message}
        } as $edit_error
      }
    }
  
    var $api_response {
      value = {
        status        : $final_status
        log_id        : $email_log.id
        sender        : $sender_email
        email_analysis: $enstein_result.email_analysis ?? null
        rate_quotes   : $enstein_result.rate_quotes ?? null
        error         : $error_message
      }
    }
  }

  response = $api_response
}