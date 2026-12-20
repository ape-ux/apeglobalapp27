// System notifications and alerts
table notification {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    int user_id? {
      table = "user"
    }
  
    int customer_id? {
      table = "customer"
    }
  
    int shipment_id? {
      table = "shipment"
    }
  
    text notification_type? filters=trim
    text title? filters=trim
    text message? filters=trim
    bool send_email?
    bool send_sms?
    bool send_push?
    bool email_sent?
    timestamp email_sent_at?
    bool sms_sent?
    timestamp sms_sent_at?
    bool is_read?
    timestamp read_at?
    text action_url? filters=trim
    enum priority? {
      values = ["low", "normal", "high", "urgent"]
    }
  
    email recipient_email? filters=trim|lower
    text sendgrid_message_id? filters=trim
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {type: "btree", field: [{name: "user_id", op: "asc"}]}
    {type: "btree", field: [{name: "shipment_id", op: "asc"}]}
    {
      type : "btree"
      field: [{name: "notification_type", op: "asc"}]
    }
    {type: "btree", field: [{name: "is_read", op: "asc"}]}
  ]
}