// Individual carrier quotes from a rate request
table quote_result {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    int quote_id? {
      table = "quote"
    }
  
    text api_quote_number? filters=trim
    text tariff_description? filters=trim
    text carrier_scac? filters=trim
    text carrier_name? filters=trim
    text service_level? filters=trim
    decimal linehaul_charge?
    decimal fuel_surcharge?
    decimal accessorial_charge?
    decimal discount_amount?
    decimal total_charge?
    int transit_days?
    bool is_guaranteed?
    bool is_tsa_compliant?
    timestamp expiration_date?
    bool is_selected?
    timestamp selected_at?
    json raw_quote?
    timestamp updated_at?
    text provider? filters=trim
    text provider_quote_id? filters=trim
    enum guarantee_type? {
      values = ["None", "Standard", "MoneyBack"]
    }
  
    decimal guarantee_fee?
    decimal buy_total_charge?
    decimal buy_linehaul?
    decimal buy_fuel_surcharge?
    decimal buy_accessorials?
    decimal discount?
    bool guaranteed?
    text source? filters=trim
    text external_quote_id? filters=trim
    timestamp estimated_delivery?
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {type: "btree", field: [{name: "quote_id", op: "asc"}]}
    {type: "btree", field: [{name: "carrier_scac", op: "asc"}]}
    {type: "btree", field: [{name: "total_charge", op: "asc"}]}
    {type: "btree", field: [{name: "is_selected", op: "asc"}]}
  ]
}