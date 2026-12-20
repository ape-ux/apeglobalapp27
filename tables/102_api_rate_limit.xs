// Defines API rate limits and feature access for different subscription plans or tiers.
table api_rate_limit {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    timestamp updated_at?
    text name? filters=trim
    int subscription_plan_id? {
      table = "subscription_plan"
    }
  
    int requests_per_minute?
    int requests_per_hour?
    int requests_per_day?
    int requests_per_month?
    int max_concurrent_requests?
    json providers_allowed?
    json features?
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
  ]
}