// Webhook endpoint for incoming emails (SendGrid Inbound Parse)
// Triggers the email-to-quote workflow through the Email Parser Agent
// This is the MAIN ENTRY POINT for all inbound email quote requests
query "email_webhook" verb=POST {
  description = "SendGrid Inbound Parse webhook. Processes incoming email quote requests through the Email Parser Agent."

  input {
    text from? filters=trim {
      description = "Sender email address (may include name: 'John Doe <john@example.com>')"
    }

    text to? filters=trim {
      description = "Recipient email address"
    }

    text subject? filters=trim {
      description = "Email subject line"
    }

    text text? filters=trim {
      description = "Plain text email body"
    }

    text html? filters=trim {
      description = "HTML email body (fallback if text is empty)"
    }

    text envelope? filters=trim {
      description = "JSON envelope containing from/to addresses"
    }

    text headers? filters=trim {
      description = "Full email headers"
    }

    int attachments? {
      description = "Number of attachments"
    }

    text spam_score? filters=trim {
      description = "SpamAssassin spam score"
    }

    text sender_ip? filters=trim {
      description = "Sender IP address"
    }

    text SPF? filters=trim {
      description = "SPF verification result"
    }

    text dkim? filters=trim {
      description = "DKIM signature verification"
    }
  }

  stack {
    debug.log {
      value = "=== EMAIL WEBHOOK RECEIVED ==="
    }

    debug.log {
      value = "From: " ~ ($input.from ?? "null") ~ " | Subject: " ~ ($input.subject ?? "null")
    }
    var $sender_email {
      value = $input.from ?? ""
    }
    conditional {
      if ($sender_email != "" && $sender_email|contains:"<") {
        var $regex_result {
          value = "/<([^>]+)>/"|regex_get_first_match:$sender_email
        }

        conditional {
          if ($regex_result != null && ($regex_result|count) > 1) {
            var.update $sender_email {
              value = $regex_result|get:1
            }
          }
        }
      }
    }
    var.update $sender_email {
      value = $sender_email|trim
    }
    var $email_body {
      value = $input.text ?? ""
    }
    conditional {
      if ($email_body == "" && $input.html != null && $input.html != "") {
        var $stripped_html {
          value = $input.html|replace:"<br>":"\n"|replace:"<br/>":"\n"|replace:"<br />":"\n"|replace:"<p>":"\n"|replace:"</p>":""|replace:"<div>":"\n"|replace:"</div>":""
        }
        var.update $email_body {
          value = "/<[^>]*>/"|regex_replace:"":$stripped_html
        }
        var.update $email_body {
          value = $email_body|trim
        }
      }
    }
    var $email_subject {
      value = $input.subject ?? "Quote Request"
    }
    conditional {
      if ($sender_email == "" || $sender_email == null) {
        var $error_result {
          value = {
            success: false,
            error: "missing_sender",
            message: "No sender email address found in webhook payload",
            timestamp: "now"|to_timestamp
          }
        }

        return {
          value = $error_result
        }
      }
    }
    conditional {
      if ($email_body == "" || $email_body == null) {
        var $error_result {
          value = {
            success: false,
            error: "missing_body",
            message: "No email body content found in webhook payload",
            timestamp: "now"|to_timestamp
          }
        }

        return {
          value = $error_result
        }
      }
    }
    security.create_uuid as $request_id
    debug.log {
      value = "Request ID: " ~ $request_id ~ " | Sender: " ~ $sender_email ~ " | Subject: " ~ $email_subject
    }
    var $full_prompt {
      value = "Parse this incoming quote request email and extract all shipment details:\n\nFrom: " ~ $sender_email ~ "\nSubject: " ~ $email_subject ~ "\n\nEmail Body:\n" ~ $email_body
    }
    ai.agent.run "Email Parser Agent" {
      args = {
        prompt: $full_prompt,
        sender: $sender_email,
        subject: $email_subject,
        email_body: $email_body
      }
      allow_tool_execution = true
    } as $parser_response
    var $has_origin {
      value = false
    }

    var $has_destination {
      value = false
    }
    ai.agent.run "Pricing Agent v2" {
      args = {
        prompt: "Generate freight quotes based on this parsed email request. Send the quote to the customer.",
        parsed_shipment: $parser_response,
        sender_email: $sender_email
      }
      allow_tool_execution = true
    } as $pricing_response
    var $result {
      value = {
        success: true,
        request_id: $request_id,
        webhook_processed: true,
        sender: $sender_email,
        subject: $email_subject,
        timestamp: "now"|to_timestamp,
        workflow_completed: ["email_received", "email_parsed", "quote_generated"],
        parsed_data: $parser_response,
        quote_response: $pricing_response
      }
    }
  }

  response = $result
}
