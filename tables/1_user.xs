// Stores user information and allows the user to authenticate  against
table user {
  auth = true

  schema {
    int id
  
    // User's first name.
    text first_name? filters=trim
  
    // User's last name.
    text last_name? filters=trim
  
    timestamp created_at?=now
    text name filters=trim
    email? email filters=trim|lower
    password? password filters=min:8|minAlpha:1|minDigit:1
    int account_id? {
      table = "account"
    }
  
    object password_reset? {
      schema {
        password token?
        timestamp? expiration?
        bool used?
      }
    }
  
    text llm_api_key? filters=trim
    timestamp updated_at?
    image profile_photo?
    text phone? filters=trim
    text job_title? filters=trim
    text department? filters=trim
    text timezone? filters=trim
    int tenant_id? {
      table = "tenant"
    }
  
    enum user_type? {
      values = [
        "super_admin"
        "staff"
        "overseas_office"
        "overseas_agent"
        "customer"
      ]
    }
  
    enum user_role_v2? {
      values = ["admin", "manager", "member", "viewer"]
    }
  
    bool is_super_admin?
    enum status? {
      values = ["active", "inactive", "pending", "suspended"]
    }
  
    json llm_settings?
    json email_settings?
    json workflow_settings?
    json storage_settings?
    json notification_settings?
    timestamp last_login?
    text last_ip? filters=trim
    text google_id? filters=trim
    enum auth_provider? {
      values = ["email", "google"]
    }
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {type: "btree|unique", field: [{name: "email", op: "asc"}]}
  ]

  tags = ["xano:quick-start"]
}