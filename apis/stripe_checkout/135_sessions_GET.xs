// Returns a list of Checkout Sessions.
query sessions verb=GET {
  api_group = "stripe_checkout"

  input {
    bool? payment_intent?
    text? starting_after? filters=trim
    int limit?=10
    text? ending_before? filters=trim
    bool? subscription?
  }

  stack {
    var $params {
      value = {}
        |set:"payment_intent":$input.payment_intent
        |set:"limit":$input.limit
        |set:"ending_before":$input.ending_before
        |set:"starting_after":$input.starting_after
        |set:"subscription":$input.subscription
    }
  
    api.request {
      url = "https://api.stripe.com/v1/checkout/sessions"
      method = "GET"
      params = $params
      headers = []
        |push:("Authorization: Basic %s"
          |sprintf:($env.stripe_api_secret|base64_encode)
        )
    } as $stripe_sessions
  
    precondition (($stripe_sessions.response.result|get:"error") == null) {
      error = $stripe_sessions.response.result.error.message
    }
  }

  response = $stripe_sessions.response.result
}