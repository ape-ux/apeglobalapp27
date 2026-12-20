// Send a plain text email via SendGrid
function sendgrid_basic_send {
  input {
    email to_email
    text subject
    text body
  }

  stack {
    precondition ($env.workspace.sendgrid_api_key != "") {
      error = 'Please set your "sendgrid_api_key" environment variable.'
    }
  
    precondition ($env.workspace.sendgrid_from_email != "") {
      error = 'Please set your "sendgrid_from_email" environment variable.'
    }
  
    api.request {
      url = "https://api.sendgrid.com/v3/mail/send"
      method = "POST"
      params = {}
        |set:"subject":$input.subject
        |set:"from":({}
          |set:"email":$env.workspace.sendgrid_from_email
        )
        |set:"content":([]
          |push:({}
            |set:"type":"text/plain"
            |set:"value":$input.body
          )
        )
        |set:"personalizations":([]
          |push:({}
            |set:"to":([]
              |push:({}|set:"email":$input.to_email)
            )
          )
        )
      headers = []
        |push:"Content-Type: application/json"
        |push:("Authorization: Bearer %s"
          |sprintf:$env.workspace.sendgrid_api_key
        )
    } as $api_result
  
    precondition ($api_result.response.status == 202) {
      error = $api_result.response.result.errors[0].message
    }
  
    var $raw_message_id {
      value = $api_result.response.headers|get:"x-message-id" ?? ""
    }
  
    var $message_id {
      value = ($raw_message_id|is_array) ? ($raw_message_id[0] ~ "") : ($raw_message_id ~ "")
    }
  }

  response = {
    success   : true
    message_id: $message_id
    status    : $api_result.response.status
    headers   : $api_result.response.headers
  }
}