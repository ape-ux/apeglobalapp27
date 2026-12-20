query "brain" verb=POST {
  description = "Claude AI-powered orchestration for shipment operations. Analyzes shipment data, container status, and LFD alerts to provide intelligent recommendations and automate operations."
  api_group = "einstein"

  input {
    text prompt filters=trim {
      description = "The prompt or question for the AI"
    }

    json context? {
      description = "Optional context data to include (containers, alerts, etc.)"
    }

    enum action? {
      values = ["analyze", "recommend", "summarize", "alert_review", "sync_status"]
      description = "Specific action to perform for the AI"
    }
  }

  stack {
    var $system_prompt {
      value = """You are Einstein, an AI assistant specialized in freight logistics and container tracking for STG USA operations.

Your capabilities:
1. Analyze container shipment data and LFD (Last Free Day) status
2. Provide recommendations for container prioritization
3. Identify potential issues and delays
4. Summarize shipment status across multiple containers
5. Alert on critical LFD deadlines

Key terminology:
- LFD (Last Free Day): The last day cargo can remain at a terminal without incurring storage charges
- CFS (Container Freight Station): A facility where LCL cargo is consolidated or deconsolidated
- Go Date: The date by which cargo must be picked up
- Pier LFD: Last free day at the ocean terminal
- STG USA: The freight consolidator system we integrate with

Response format:
- Be concise and actionable
- Prioritize urgent items first
- Include specific container numbers when relevant
- Provide clear recommendations with reasoning"""
      description = "System prompt for Claude"
    }

    var $enriched_context {
      value = $input.context
      description = "Gather context data if not provided"
    }

    conditional {
      if ($enriched_context == null) {
        var $recent_containers {
          value = {items: [], itemsReceived: 0}
          description = "Default empty containers"
        }
        
        var $active_alerts {
          value = {items: [], itemsReceived: 0}
          description = "Default empty alerts"
        }
        
        try_catch {
          try {
            db.query container_track {
              sort = {container_track.days_until_lfd: "asc"}
              return = {type: "list", paging: {page: 1, per_page: 20}}
              description = "Get recent containers for context"
            } as $containers_result
            
            var.update $recent_containers {
              value = $containers_result
            }
          }
          catch {
            debug.log {
              value = "container_track table not available: " ~ $error.message
            }
          }
        }
        
        try_catch {
          try {
            db.query lfd_alert {
              where = $db.lfd_alert.resolved == false
              sort = {lfd_alert.created_at: "desc"}
              return = {type: "list", paging: {page: 1, per_page: 10}}
              description = "Get unresolved alerts"
            } as $alerts_result
            
            var.update $active_alerts {
              value = $alerts_result
            }
          }
          catch {
            debug.log {
              value = "lfd_alert table not available: " ~ $error.message
            }
          }
        }

        var.update $enriched_context {
          value = {
            containers: $recent_containers.items,
            alerts: $active_alerts.items,
            summary: {
              total_containers: $recent_containers.itemsReceived,
              active_alerts: $active_alerts.itemsReceived
            }
          }
        }
      }
    }

    var $user_message {
      value = $input.prompt
      description = "Build the user message with context"
    }

    conditional {
      if ($input.action != null) {
        switch ($input.action) {
          case ("analyze") {
            var.update $user_message {
              value = "Analyze the following container data and provide insights:\n\n" ~ $input.prompt ~ "\n\nContext:\n" ~ ($enriched_context|json_encode)
            }
          } break

          case ("recommend") {
            var.update $user_message {
              value = "Based on the container data, provide recommendations for:\n\n" ~ $input.prompt ~ "\n\nContext:\n" ~ ($enriched_context|json_encode)
            }
          } break

          case ("summarize") {
            var.update $user_message {
              value = "Summarize the current shipment status:\n\n" ~ $input.prompt ~ "\n\nContext:\n" ~ ($enriched_context|json_encode)
            }
          } break

          case ("alert_review") {
            var.update $user_message {
              value = "Review the following LFD alerts and prioritize actions:\n\n" ~ $input.prompt ~ "\n\nAlerts:\n" ~ ($enriched_context|json_encode)
            }
          } break

          case ("sync_status") {
            var.update $user_message {
              value = "Provide a sync status report:\n\n" ~ $input.prompt ~ "\n\nData:\n" ~ ($enriched_context|json_encode)
            }
          } break
        }
      }
    }

    api.request {
      url = "https://api.anthropic.com/v1/messages"
      method = "POST"
      params = {
        model: "claude-sonnet-4-20250514",
        max_tokens: 2048,
        system: $system_prompt,
        messages: [
          {
            role: "user",
            content: $user_message
          }
        ]
      }
      headers = []
        |push:"Content-Type: application/json"
        |push:"x-api-key: " ~ $env.ANTHROPIC_API_KEY
        |push:"anthropic-version: 2023-06-01"
      timeout = 60
      description = "Call Claude API"
    } as $claude_response

    var $ai_response {
      value = null
      description = "Extract AI response text"
    }

    conditional {
      if ($claude_response.response.result.content != null) {
        var.update $ai_response {
          value = $claude_response.response.result.content[0].text
        }
      }
      else {
        var.update $ai_response {
          value = "Error: Unable to get response from AI. Please check API configuration."
        }
      }
    }

    debug.log {
      value = {
        event: "einstein_brain_query",
        action: $input.action,
        prompt_length: $input.prompt|strlen,
        response_length: $ai_response|strlen
      }
      description = "Log the AI interaction"
    }
  }

  response = {
    response: $ai_response,
    action: $input.action,
    context_provided: ($input.context != null),
    model: "claude-sonnet-4-20250514",
    timestamp: now
  }
}
