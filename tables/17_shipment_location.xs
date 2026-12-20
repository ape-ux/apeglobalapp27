// GPS tracking history for shipments
table shipment_location {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    int shipment_id? {
      table = "shipment"
    }
  
    decimal latitude?
    decimal longitude?
    text city? filters=trim
    text state? filters=trim
    text zip_code? filters=trim
    text country? filters=trim
    text address? filters=trim
    text status? filters=trim
    text status_description? filters=trim
    enum source? {
      values = ["TAI", "GPS", "Manual", "Carrier"]
    }
  
    text notes? filters=trim
    timestamp reported_at?
    enum location_type? {
      values = ["Origin", "Destination", "Transit", "Exception"]
    }
  
    json[] accessorials?
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {type: "btree", field: [{name: "shipment_id", op: "asc"}]}
    {type: "btree", field: [{name: "reported_at", op: "asc"}]}
    {
      type : "btree"
      field: [
        {name: "latitude", op: "asc"}
        {name: "longitude", op: "asc"}
      ]
    }
  ]
}