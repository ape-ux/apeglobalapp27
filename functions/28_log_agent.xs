function log_agent {
  input {
    json agent_response?
    json args?
    int agent_id?
    int user_id?
  }

  stack {
    db.add agent_run {
      data = {
        created_at         : "now"
        user               : $input.user_id
        agent_id           : $input.agent_id
        args               : $input.args
        final_response_text: $input.agent_response.result
        finish_reason      : $input.agent_response.finishReason
        total_usage        : $input.agent_response.usage
        raw_response       : $input.agent_response
      }
    } as $agent_run1
  
    var $step_count {
      value = 1
    }
  
    group {
      stack {
        foreach ($input.agent_response.steps) {
          each as $item {
            db.add agent_step {
              data = {
                created_at   : "now"
                agent_run    : $agent_run1.id
                step_order   : $step_count
                step_type    : $item.stepType
                step_text    : $item.text
                step_usage   : $item.usage
                step_metadata: "{}"
                raw_response : $item
              }
            } as $agent_step1
          
            math.add $step_count {
              value = 1
            }
          
            group {
              stack {
                foreach ($item.toolCalls) {
                  each as $item {
                    db.add agent_tool_call {
                      data = {
                        created_at : "now"
                        agent_step : $agent_step1.id
                        tool_name  : $item.toolName
                        tool_args  : $item.args
                        tool_result: $item.result
                      }
                    } as $agent_tool_call1
                  }
                }
              }
            }
          }
        }
      }
    }
  }

  response = {result: "sucess"}
}