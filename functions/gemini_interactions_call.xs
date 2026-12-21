// Reusable multi-tenant wrapper for the Gemini Interactions API (v1) with budget checks and usage ledger logging.
function gemini_interactions_call {
  input {
    int tenant_id filters=min:1
    int customer_id?
    int user_id?
    text feature filters=trim
    text channel?="api" filters=trim
    text model?="gemini-4-hydrogen" filters=trim
    text system_instruction filters=trim
    json input_blocks
    json response_schema
  }

  stack {
    // Load tenant AI policy if configured
    db.query ai_tenant_policy {
      where = $db.ai_tenant_policy.tenant_id == $input.tenant_id
      return = {type: "single"}
    } as $policy

    var $effective_model {
      value = $input.model
    }

    conditional {
      if ($policy != null) {
        precondition ($policy.is_enabled == true) {
          error_type = "accessdenied"
          error = "Gemini AI is disabled for this workspace."
        }

        precondition ($policy.month_spend_usd < $policy.monthly_budget_usd) {
          error_type = "accessdenied"
          error = "Monthly Gemini AI budget cap reached for this workspace."
        }

        conditional {
          if ($input.model == "default" && $policy.default_model != null) {
            var.update $effective_model {
              value = $policy.default_model
            }
          }
        }
      }
    }

    var $started_at {
      value = now|to_timestamp
    }

    var $request_body {
      value = {
        model             : $effective_model
        system_instruction: $input.system_instruction
        input             : $input.input_blocks
        store             : false
        response_format   : {
          type     : "text"
          mime_type: "application/json"
          schema   : $input.response_schema
        }
      }
    }

    var $headers {
      value = []|push:"Content-Type: application/json"|push:("x-goog-api-key: " ~ $env.GEMINI_API_KEY)
    }

    api.request {
      url = "https://generativelanguage.googleapis.com/v1/interactions"
      method = "POST"
      params = $request_body
      headers = $headers
      timeout = 60
    } as $api_resp

    var $latency_ms {
      value = (now|to_timestamp) - $started_at
    }

    var $status_code {
      value = $api_resp.response.status
    }

    var $raw_result {
      value = $api_resp.response.result
    }

    conditional {
      if ($status_code >= 400) {
        var $err_msg {
          value = $raw_result|get:"error.message":"Gemini Interactions API request failed"
        }

        db.add ai_usage_ledger {
          data = {
            tenant_id         : $input.tenant_id
            customer_id       : $input.customer_id
            user_id           : $input.user_id
            feature           : $input.feature
            channel           : $input.channel
            model             : $effective_model
            input_tokens      : 0
            output_tokens     : 0
            thought_tokens    : 0
            cached_tokens     : 0
            total_tokens      : 0
            estimated_cost_usd: 0
            latency_ms        : $latency_ms
            outcome           : "failed"
            error_message     : $err_msg
          }
        } as $failed_ledger

        throw {
          name = "gemini_api_error"
          value = $err_msg
        }
      }
    }

    // Extract text from trailing model_output step
    var $output_text {
      value = ""
    }

    var $steps {
      value = $raw_result|get:"steps":[]
    }

    foreach ($steps) {
      each as $step {
        var $step_type {
          value = $step|get:"type":""
        }

        conditional {
          if ($step_type == "model_output") {
            var $contents {
              value = $step|get:"content":[]
            }

            foreach ($contents) {
              each as $part {
                var $part_type {
                  value = $part|get:"type":""
                }

                conditional {
                  if ($part_type == "text") {
                    var.update $output_text {
                      value = $output_text ~ ($part|get:"text":"")
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    var $parsed_json {
      value = $output_text|json_decode
    }

    var $input_tokens {
      value = ($raw_result|get:"usage.total_input_tokens":0)|to_int
    }

    var $output_tokens {
      value = ($raw_result|get:"usage.total_output_tokens":0)|to_int
    }

    var $thought_tokens {
      value = ($raw_result|get:"usage.total_thought_tokens":0)|to_int
    }

    var $cached_tokens {
      value = ($raw_result|get:"usage.total_cached_tokens":0)|to_int
    }

    var $total_tokens {
      value = ($raw_result|get:"usage.total_tokens":0)|to_int
    }

    var $interaction_id {
      value = $raw_result|get:"id":null
    }

    // Conservative blended cost estimate for budgeting (update to match active contract rates)
    var $estimated_cost_usd {
      value = (($input_tokens / 1000000) * 0.5) + (($output_tokens / 1000000) * 2.0)
    }

    db.add ai_usage_ledger {
      data = {
        tenant_id         : $input.tenant_id
        customer_id       : $input.customer_id
        user_id           : $input.user_id
        feature           : $input.feature
        channel           : $input.channel
        model             : $effective_model
        interaction_id    : $interaction_id
        input_tokens      : $input_tokens
        output_tokens     : $output_tokens
        thought_tokens    : $thought_tokens
        cached_tokens     : $cached_tokens
        total_tokens      : $total_tokens
        estimated_cost_usd: $estimated_cost_usd
        latency_ms        : $latency_ms
        outcome           : "queued_for_review"
      }
    } as $ledger_row

    conditional {
      if ($policy != null) {
        var $new_spend {
          value = $policy.month_spend_usd + $estimated_cost_usd
        }

        db.edit ai_tenant_policy {
          field_name = "id"
          field_value = $policy.id
          data = {
            month_spend_usd: $new_spend
            updated_at     : now
          }
        } as $updated_policy
      }
    }

    var $result {
      value = {
        interaction_id    : $interaction_id
        model             : $effective_model
        parsed            : $parsed_json
        usage_ledger_id   : $ledger_row.id
        input_tokens      : $input_tokens
        output_tokens     : $output_tokens
        total_tokens      : $total_tokens
        estimated_cost_usd: $estimated_cost_usd
        latency_ms        : $latency_ms
      }
    }
  }

  response = $result
}
