// Rate quote requests and selected quotes
table quote {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    text quote_request_id? filters=trim
    int user_id? {
      table = "user"
    }
  
    int customer_id? {
      table = "customer"
    }
  
    int tenant_id? {
      table = "tenant"
    }
  
    text origin_zip? filters=trim
    text origin_city? filters=trim
    text origin_state? filters=trim
    text origin_country? filters=trim
    text destination_zip? filters=trim
    text destination_city? filters=trim
    text destination_state? filters=trim
    text destination_country? filters=trim
    date pickup_date?
    text weight_units? filters=trim
    text dimension_units? filters=trim
    decimal total_weight?
    int total_pieces?
    int total_handling_units?
    int quotes_received?
    decimal cheapest_price?
    text cheapest_carrier? filters=trim
    int fastest_transit?
    text fastest_carrier? filters=trim
    json raw_response?
    enum status? {
      values = ["pending", "completed", "expired", "booked"]
    }
  
    timestamp expires_at?
    timestamp updated_at?
    decimal origin_latitude?
    decimal origin_longitude?
    decimal destination_latitude?
    decimal destination_longitude?
    decimal distance_miles?
    enum origin_location_type? {
      values = ["Commercial", "Residential", "Construction", "Other"]
    }
  
    enum destination_location_type? {
      values = ["Commercial", "Residential", "Construction", "Other"]
    }
  
    json[] origin_accessorials?
    json[] destination_accessorials?
    json[] shipment_accessorials?
    int total_results?
    decimal lowest_rate?
    int api_key_id? {
      table = "echo_credentials"
    }
  
    text carrier_name? filters=trim
    int duration_minutes?
    json raw_request?
    text best_carrier_name? filters=trim
    text best_carrier_scac? filters=trim
    decimal best_total_charge?
    int best_transit_days?
    text best_service_level? filters=trim
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {
      type : "btree|unique"
      field: [{name: "quote_request_id", op: "asc"}]
    }
    {type: "btree", field: [{name: "user_id", op: "asc"}]}
    {type: "btree", field: [{name: "customer_id", op: "asc"}]}
    {type: "btree", field: [{name: "status", op: "asc"}]}
  ]
}