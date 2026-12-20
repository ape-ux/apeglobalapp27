query "rate/get-shipment/{shipment_id}" verb=GET {
  api_group = "Rates"
  auth = "user"

  input {
    text shipment_id? filters=trim
  }

  stack {
    throw {
      name = "not_configured"
      value = "This endpoint requires additional configuration. Please set up the required tables (Rate Quotes, Shipment IDs) and addons before use."
    }
  }

  response = null
}