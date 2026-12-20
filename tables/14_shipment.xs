// Booked shipments
table shipment {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    text tai_shipment_id?
    text pro_number? filters=trim
    text bol_number? filters=trim
    int quote_id? {
      table = "quote"
    }
  
    int quote_result_id? {
      table = "quote_result"
    }
  
    int user_id? {
      table = "user"
    }
  
    int customer_id? {
      table = "customer"
    }
  
    text carrier_scac? filters=trim
    text carrier_name? filters=trim
    text service_level? filters=trim
    enum status? {
      values = [
        "Committed"
        "Booked"
        "Ready"
        "InTransit"
        "Delivered"
        "Canceled"
      ]
    }
  
    text status_description? filters=trim
    text origin_company? filters=trim
    text origin_contact? filters=trim
    text origin_street? filters=trim
    text origin_street_2? filters=trim
    text origin_city? filters=trim
    text origin_state? filters=trim
    text origin_zip? filters=trim
    text origin_country? filters=trim
    text origin_phone? filters=trim
    email origin_email? filters=trim|lower
    text origin_ready_time? filters=trim
    text origin_close_time? filters=trim
    text origin_instructions? filters=trim
    decimal origin_latitude?
    decimal origin_longitude?
    text destination_company? filters=trim
    text destination_contact? filters=trim
    text destination_street? filters=trim
    text destination_street_2? filters=trim
    text destination_city? filters=trim
    text destination_state? filters=trim
    text destination_zip? filters=trim
    text destination_country? filters=trim
    text destination_phone? filters=trim
    email destination_email? filters=trim|lower
    text destination_delivery_start? filters=trim
    text destination_delivery_end? filters=trim
    text destination_instructions? filters=trim
    decimal destination_latitude?
    decimal destination_longitude?
    date pickup_date?
    timestamp pickup_actual_date?
    date estimated_delivery?
    timestamp actual_delivery?
    decimal linehaul_charge?
    decimal fuel_surcharge?
    decimal accessorial_charge?
    decimal discount_amount?
    decimal total_charge?
    decimal total_weight?
    int total_pieces?
    int total_handling_units?
    text weight_units? filters=trim
    text dimension_units? filters=trim
    text customer_reference? filters=trim
    text shipper_reference? filters=trim
    text po_reference? filters=trim
    text file_number? filters=trim
    timestamp dispatched_at?
    bool do_not_dispatch?
    text last_location_city? filters=trim
    text last_location_state? filters=trim
    timestamp last_location_update?
    text internal_notes? filters=trim
    text carrier_notes? filters=trim
    timestamp updated_at?
    text provider? filters=trim
    text provider_load_id? filters=trim
    text provider_shipment_id? filters=trim
    text pickup_number? filters=trim
    enum equipment_type? {
      values = ["Van", "Flatbed", "Reefer", "StepDeck", "Other"]
    }
  
    decimal temp_min?
    decimal temp_max?
    enum temp_unit? {
      values = ["Fahrenheit", "Celsius"]
    }
  
    text current_city? filters=trim
    text current_state? filters=trim
    text current_country? filters=trim
    json raw_response?
  
    // Reference to the ShipEngine rate quote used for this shipment.
    int shipengine_rate_quote_id? {
      table = "shipengine_rate_quote"
    }
  
    // Reference to the ShipEngine label generated for this shipment.
    int shipengine_label_id? {
      table = "shipengine_label"
    }
  
    // The primary tracking number for this shipment.
    text tracking_number? filters=trim
  
    // The ShipEngine carrier code used for this shipment (e.g., 'fedex').
    text carrier_code? filters=trim
  
    // The ShipEngine service code used for this shipment (e.g., 'fedex_ground').
    text service_code? filters=trim
  
    // URL to download the shipping label for this shipment.
    text label_url? filters=trim
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {
      type : "btree"
      field: [{name: "tai_shipment_id", op: "asc"}]
    }
    {type: "btree", field: [{name: "pro_number", op: "asc"}]}
    {type: "btree", field: [{name: "bol_number", op: "asc"}]}
    {type: "btree", field: [{name: "user_id", op: "asc"}]}
    {type: "btree", field: [{name: "customer_id", op: "asc"}]}
    {type: "btree", field: [{name: "status", op: "asc"}]}
    {type: "btree", field: [{name: "carrier_scac", op: "asc"}]}
    {type: "btree", field: [{name: "pickup_date", op: "asc"}]}
    {
      type : "btree"
      field: [{name: "tracking_number", op: "asc"}]
    }
    {
      type : "btree"
      field: [{name: "shipengine_rate_quote_id", op: "asc"}]
    }
    {
      type : "btree"
      field: [{name: "shipengine_label_id", op: "asc"}]
    }
  ]
}