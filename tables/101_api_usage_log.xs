// Stores detailed logs of API calls made by tenants, customers, and staff for monitoring and auditing.
table api_usage_log {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    int tenant_id? {
      table = "tenant"
    }
  
    int customer_id? {
      table = "customer"
    }
  
    int staff_id? {
      table = "customer_staff"
    }
  
    int api_key_id? {
      table = "customer_api_key"
    }
  
    text endpoint? filters=trim
    text provider? filters=trim
    text method? filters=trim
    json request_body?
    int response_status?
    int response_time_ms?
    text ip_address? filters=trim
    text user_agent? filters=trim
    text error_message? filters=trim
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {type: "btree", field: [{name: "tenant_id", op: "asc"}]}
    {type: "btree", field: [{name: "customer_id", op: "asc"}]}
    {type: "btree", field: [{name: "api_key_id", op: "asc"}]}
    {type: "btree", field: [{name: "endpoint", op: "asc"}]}
    {type: "btree", field: [{name: "provider", op: "asc"}]}
  ]
}