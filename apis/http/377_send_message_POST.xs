query send_message verb=POST {
  api_group = "HTTP"
  auth = "user"

  input {
    uuid? channel_id?
    text message? filters=trim
  }

  stack {
    throw {
      name = "not_configured"
      value = "This endpoint requires additional configuration. Please set up the required addons (participant_id) and tables (channel, message_01) before use."
    }
  }

  response = null
}