function "analyze_freight_gemini" {
  // Classify freight based on description
  input {
    text description? filters=trim
    decimal weight?
  }

  stack {
    var $prompt {
      value = "Classify the freight class for the following shipment:\nDescription: " ~ $input.description ~ "\nWeight: " ~ ($input.weight|to_text) ~ " lbs.\nReturn only the numeric freight class (e.g., 60, 70, 85, etc.)."
    }

    var $api_url {
      value = "https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=" ~ $env.GEMINI_API_KEY
    }

    api.request {
      url = $api_url
      method = "POST"
      params = {}|set:"contents":([]|push:({}|set:"parts":([]|push:({}|set:"text":$prompt))))
      headers = []|push:"Content-Type: application/json"
      timeout = 30
    } as $response

    var $freight_class {
      value = $response.response.result.candidates[0].content.parts[0].text|trim
    }
  }

  response = $freight_class
}
