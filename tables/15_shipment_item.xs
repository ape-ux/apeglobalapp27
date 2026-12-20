// Commodities/freight items in a shipment
table shipment_item {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    int shipment_id? {
      table = "shipment"
    }
  
    int handling_quantity?
    int packaging_type?
    text packaging_name? filters=trim
    decimal length?
    decimal width?
    decimal height?
    decimal weight_per_unit?
    decimal weight_total?
    int pieces_per_handling_unit?
    int pieces_total?
    decimal freight_class?
    text nmfc? filters=trim
    text commodity_description? filters=trim
    bool is_hazardous?
    text hazmat_class? filters=trim
    text un_number? filters=trim
    text packing_group? filters=trim
    text emergency_contact? filters=trim
    text emergency_phone? filters=trim
    bool is_stackable?
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {type: "btree", field: [{name: "shipment_id", op: "asc"}]}
  ]
}