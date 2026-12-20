// Documents attached to shipments (BOL, POD, Invoice, etc.)
table shipment_document {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    int shipment_id? {
      table = "shipment"
    }
  
    int tai_document_id?
    text document_type? filters=trim
    text document_name? filters=trim
    text file_name? filters=trim
    text file_url? filters=trim
    text file_path? filters=trim
    int file_size?
    text mime_type? filters=trim
    text description? filters=trim
    int uploaded_by? {
      table = "user"
    }
  
    enum source? {
      values = ["TAI", "Upload", "Generated"]
    }
  
    timestamp uploaded_at?
    text provider? filters=trim
    timestamp provider_created_at?
    text storage_path? filters=trim
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {type: "btree", field: [{name: "shipment_id", op: "asc"}]}
    {type: "btree", field: [{name: "document_type", op: "asc"}]}
  ]
}