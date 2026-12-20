// Accessorials applied to a shipment
table shipment_accessorial {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    int shipment_id? {
      table = "shipment"
    }
  
    int accessorial_id? {
      table = "accessorial"
    }
  
    text accessorial_code? filters=trim
    text accessorial_name? filters=trim
    decimal charge_amount?
    enum applies_to? {
      values = ["Origin", "Destination", "Both"]
    }
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {type: "btree", field: [{name: "shipment_id", op: "asc"}]}
    {
      type : "btree"
      field: [{name: "accessorial_code", op: "asc"}]
    }
  ]
}