// Stores authentication credentials for external API providers, linked to tenants and specifying credential types and environments.
table provider_credential {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    timestamp updated_at?
    int tenant_id? {
      table = "tenant"
    }
  
    enum provider? {
      values = ["tai", "amass", "ch_robinson", "tql", "exfreight", "echo", "estes"]
    }
  
    enum credential_type? {
      values = ["api_key", "oauth", "username_password"]
    }
  
    json credentials?
    enum environment? {
      values = ["production", "sandbox", "test"]
    }
  
    bool is_active?
    timestamp last_validated_at?
  
    // The OAuth access token for the provider integration.
    text access_token? filters=trim
  
    // Timestamp when the access token expires.
    timestamp token_expires_at?
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "gin", field: [{name: "xdo", op: "jsonb_path_op"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
  ]
}