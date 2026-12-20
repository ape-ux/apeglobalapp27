// Agent Chat API Endpoint
// Purpose: Direct chat interface to Amass Amb Pricing Manager agent
// No authentication required for testing
// Chat endpoint for FreightFlow Pro AI Assistant. Accepts a prompt and returns agent response.
query "agent-chat" verb=POST {
  api_group = "Sendgrid Validation"

  input {
    text prompt
  }

  stack {
    var $full_prompt {
      value = $input.prompt
    }
  
    try_catch {
      try {
        ai.agent.run "Amass Amb Pricing Manager" {
          args = {}|set:"prompt":$full_prompt
          allow_tool_execution = true
        } as $agent_response
      
        var $api_response {
          value = {
            result       : $agent_response.result
            steps        : $agent_response.steps
            finish_reason: $agent_response.finishReason
            total_tokens : $agent_response.totalUsage.totalTokens
          }
        }
      }
    
      catch {
        var $api_response {
          value = {
            result: "I apologize, but I encountered an error processing your request: " ~ $error.message
            error : true
          }
        }
      }
    }
  }

  response = $api_response
}