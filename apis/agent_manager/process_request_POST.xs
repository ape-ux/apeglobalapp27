// Main entry point for the FreightFlow Pro multi-agent system
// Routes requests to the Manager Agent for orchestration
// Process incoming requests through the multi-agent system. Supports email quotes, direct quotes, bookings, tracking, and support inquiries.
query process_request verb=POST {
  api_group = "Agent Manager"

  input {
    text prompt filters=trim
    text request_type? filters=trim
    text channel? filters=trim
    text email_subject? filters=trim
    text email_body? filters=trim
    text sender? filters=trim
    int user_id?
    int customer_id?
    json context?
    json conversation_history?
  }

  stack {
    debug.log {
      value = "Agent Manager: Processing request type=" ~ ($input.request_type ?? "auto") ~ " channel=" ~ ($input.channel ?? "api")
    }
  
    var $agent_args {
      value = {}
        |set:"prompt":$input.prompt
        |set:"request_type":$input.request_type ?? "auto"
        |set:"channel":$input.channel ?? "api"
    }
  
    conditional {
      if ($input.email_subject != null) {
        var.update $agent_args {
          value = $agent_args
            |set:"email_subject":$input.email_subject
        }
      }
    }
  
    conditional {
      if ($input.email_body != null) {
        var.update $agent_args {
          value = $agent_args
            |set:"email_body":$input.email_body
        }
      }
    }
  
    conditional {
      if ($input.sender != null) {
        var.update $agent_args {
          value = $agent_args|set:"sender":$input.sender
        }
      }
    }
  
    conditional {
      if ($input.user_id != null) {
        var.update $agent_args {
          value = $agent_args|set:"user_id":$input.user_id
        }
      }
    }
  
    conditional {
      if ($input.customer_id != null) {
        var.update $agent_args {
          value = $agent_args
            |set:"customer_id":$input.customer_id
        }
      }
    }
  
    conditional {
      if ($input.context != null) {
        var.update $agent_args {
          value = $agent_args|set:"context":$input.context
        }
      }
    }
  
    ai.agent.run "Manager Agent" {
      args = $agent_args
      allow_tool_execution = true
    } as $manager_response
  
    security.create_uuid as $request_id
    var $result {
      value = {
        success     : true
        request_id  : $request_id
        timestamp   : "now"|to_timestamp
        request_type: $input.request_type ?? "auto"
        channel     : $input.channel ?? "api"
        response    : $manager_response
      }
    }
  }

  response = $result
}