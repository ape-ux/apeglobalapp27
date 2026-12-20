// Status change history and events
table shipment_event {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    int tenant_id? {
      table = "tenant"
    }
  
    int shipment_id? {
      table = "shipment"
    }
  
    enum event_type? {
      values = ["StatusChange", "Note", "Alert", "Document"]
    }
  
    text event_code?
    text event_description?
    text old_status?
    text new_status?
    enum triggered_by? {
      values = ["User", "System", "Carrier", "API"]
    }
  
    int user_id? {
      table = "user"
    }
  
    json metadata?
    text notes?
    timestamp event_at?
    text provider?
    json raw_event?
    text signed_by?
  
    // Vector embedding of the event description for RAG/AI analysis.
    json embedding?
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {type: "btree", field: [{name: "shipment_id", op: "asc"}]}
    {type: "btree", field: [{name: "event_type", op: "asc"}]}
    {type: "btree", field: [{name: "event_at", op: "asc"}]}
  ]
}