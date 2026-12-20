// Stores parsed data from inbound emails to generate and track freight quotes, including cargo, location, and rate details.
table email_quote {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    timestamp updated_at?
    text email_id?
    text email_from?
    text email_subject?
    text email_body?
    int tenant_id? {
      table = "tenant"
    }
  
    text hbl_number?
    text mbl_number?
    text commodity?
    text hs_code?
    int quantity?
    decimal cbm?
    decimal weight_kg?
    decimal weight_lbs?
    decimal length_cm?
    decimal width_cm?
    decimal height_cm?
    decimal length_in?
    decimal width_in?
    decimal height_in?
    text consignee_name?
    text consignee_address?
    text consignee_contact?
    text consignee_phone?
    email consignee_email?
    text delivery_address?
    text delivery_city?
    text delivery_state?
    text delivery_zip?
    text delivery_country?
    decimal delivery_lat?
    decimal delivery_lng?
    int cfs_id? {
      table = "stg_facility_fees"
    }
  
    text cfs_code?
    text cfs_name?
    text cfs_address?
    text cfs_city?
    text cfs_state?
    text cfs_zip?
    decimal cfs_lat?
    decimal cfs_lng?
    text gateway?
    decimal distance_miles?
    int transit_days?
    text transport_mode?
    text load_frequency?
    text origin_facility?
    decimal terminal_in_out?
    decimal terminal_handling?
    decimal facility_fee?
    decimal fsc_fee?
    decimal terminal_fees_total?
    decimal ipi_rate?
    decimal ipi_total?
    json tai_request?
    json tai_response?
    int tai_rates_count?
    json tai_all_rates?
    int selected_index?
    text carrier_scac?
    text carrier_name?
    text carrier_service?
    int carrier_transit_days?
    decimal carrier_linehaul?
    decimal carrier_fuel?
    decimal carrier_accessorials?
    decimal carrier_total?
    text carrier_quote_number?
    text carrier_instructions?
    decimal inland_subtotal?
    decimal trucking_total?
    decimal grand_total?
    text currency?
    enum status? {
      values = ["pending", "quoted", "sent", "booked", "expired", "cancelled"]
    }
  
    timestamp quote_valid_until?
    timestamp quoted_at?
    timestamp sent_at?
    timestamp booked_at?
    int shipment_id? {
      table = "shipment"
    }
  
    text tai_shipment_id?
    text bol_number?
    text pro_number?
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {
      type : "btree|unique"
      field: [{name: "email_id", op: "asc"}]
    }
  ]
}