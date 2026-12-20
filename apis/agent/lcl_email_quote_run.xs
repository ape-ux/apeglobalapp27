// API Endpoint: POST /agent/lcl_email_quote/run
query "lcl_email_quote/run" verb=POST {
  description = "Runs the Amass Amb Pricing Manager agent for LCL quotes and returns a structured quote response."

  input {
    text from {
      description = "Requester email address for response and tracking"
    }
    text to?="equote@amass-amb.com" {
      description = "Receiving email address for tracking purposes"
    }
    text subject {
      description = "Subject line of the quote request"
    }
    text body_text {
      description = "Plain text content of the LCL quote request with shipment details"
    }
    text body_html? {
      description = "Optional HTML content of the request"
    }
    json metadata? {
      description = "Optional metadata object with channel and source information"
    }
    bool send_email?=false {
      description = "Whether to send an email response to the requester"
    }
  }

  stack {
    var $now {
      value = now
    }

    var $default_metadata {
      value = {"channel": "mcp", "source": "external-agent"}
    }

    var $request_metadata {
      value = $input.metadata|first_notnull:$default_metadata
    }

    db.add "inbound_email_log" {
      data = {
        from_address: $input.from,
        to_address: $input.to,
        subject: $input.subject,
        body_text: $input.body_text,
        body_html: $input.body_html,
        envelope: $request_metadata|json_encode,
        received_at: $now,
        status: "processing"
      }
    } as $log

    var $email_instruction {
      value = "Do NOT send an email - return the quote data for the calling agent to process"
    }

    conditional {
      if ($input.send_email == true) {
        var $email_instruction {
          value = "Send the quote response via email to " + $input.from
        }
      }
    }

    var $agent_message {
      value = "New LCL quote request via MCP/Agent channel.\n\nFrom: " + $input.from + "\nSubject: " + $input.subject + "\n\nRequest Details:\n" + $input.body_text + "\n\nInstructions:\n1. Parse the shipment details from the request above\n2. Geocode the origin location\n3. Calculate freight class based on dimensions/weight\n4. Find the closest CFS facility\n5. Get LCL ocean rates and trucking rates\n6. Calculate all fees (terminal, IPI, etc.)\n7. Compile a comprehensive quote\n\n" + $email_instruction
    }

    try_catch {
      try {
        ai.agent.run "Amass Amb Pricing Manager" {
          args = {}|set:"prompt":$agent_message
          allow_tool_execution = true
        } as $agent_response

        db.edit "inbound_email_log" {
          field_name = "id"
          field_value = $log.id
          data = {
            agent_response: $agent_response,
            processed_at: now,
            status: "completed"
          }
        } as $updated_log

        var $agent_summary {
          value = $agent_response.content|first_notnull:$agent_response.message|first_notnull:"Quote processed successfully"
        }

        var $result {
          value = {
            status: "ok",
            log_id: $log.id,
            agent_summary: $agent_summary,
            channel: $request_metadata.channel,
            source: $request_metadata.source,
            email_sent: $input.send_email,
            raw_agent_response: $agent_response
          }
        }
      }
      catch {
        db.edit "inbound_email_log" {
          field_name = "id"
          field_value = $log.id
          data = {
            processed_at: now,
            status: "failed",
            error_message: $_error.message
          }
        } as $error_log

        var $result {
          value = {
            status: "error",
            log_id: $log.id,
            error: $_error.message,
            channel: $request_metadata.channel,
            source: $request_metadata.source
          }
        }
      }
    }
  }

  response = $result
}
