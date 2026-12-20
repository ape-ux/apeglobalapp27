query "rate/fetch-rates" verb=POST {
  api_group = "Rates"
  auth = "user"

  input {
    json data
  }

  stack {
    throw {
      name = "not_configured"
      value = "This endpoint requires additional configuration. Please set up the required tables (Rate Quotes, Customer Keys, Accessorials) and addons before use."
    }
  }

  response = null
}