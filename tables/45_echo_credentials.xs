// Stores Echo API credentials per user/tenant.
table echo_credentials {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    timestamp updated_at?
    text name? filters=trim
    text api_key? filters=trim
    text api_secret? filters=trim
    int tenant_id? {
      table = "tenant"
    }
  
    int user_id? {
      table = "user"
    }
  
    enum status? {
      values = ["active", "inactive", "error"]
    }
  
    timestamp last_used_at?
    text last_error? filters=trim
    text username? filters=trim
    text password? filters=trim
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {type: "btree", field: [{name: "tenant_id", op: "asc"}]}
    {type: "btree", field: [{name: "user_id", op: "asc"}]}
    {
      type : "btree|unique"
      field: [{name: "tenant_id", op: "asc"}, {name: "name", op: "asc"}]
    }
  ]
}