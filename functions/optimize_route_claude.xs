function "optimize_route_claude" {
  // Optimize shipping route using Claude AI
  input {
    text origin? filters=trim
    text destination? filters=trim
    decimal weight?
    text freight_class? filters=trim
  }

  stack {
    var $prompt {
      value = "Optimize the route for a shipment from " ~ $input.origin ~ " to " ~ $input.destination ~ ".\nWeight: " ~ ($input.weight|to_text) ~ " lbs, Class: " ~ $input.freight_class ~ ".\nAvailable Carriers: FedEx, XPO, Old Dominion, YRC.\nSuggest the best carrier and estimated cost based on standard LTL rates. Return JSON format: { \"carrier\": \"Name\", \"cost\": 123.45, \"reason\": \"...\" }"
    }

    function.run "Create chat completion -  Claude" {
      input = {
        model: "claude-3-sonnet-20240229"
        prompt: $prompt
        max_tokens: 1024
      }
    } as $claude_response

    var $optimization_result {
      value = $claude_response.result.content[0].text
    }
  }

  response = $optimization_result
}
