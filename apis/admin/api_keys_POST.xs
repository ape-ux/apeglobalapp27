// POST /admin/api_keys - Create a new API key
query "api_keys" verb=POST {
  description = "Creates a new API key. Returns the full key only once. Requires super_admin authentication."
  auth = "user"

  input {
    text name filters=trim|min:2|max:100 {
      description = "API key name for identification"
    }

    int tenant_id? {
      description = "Associated tenant ID (optional, null for system-wide keys)"
    }

    text[] permissions? {
      description = "Array of permission strings"
    }

    timestamp expires_at? {
      description = "Expiration date (optional, null for no expiration)"
    }

    int rate_limit?=1000 filters=min:1|max:100000 {
      description = "Rate limit per hour (default: 1000)"
    }
  }

  stack {
    // Verify user is super_admin
    db.get "user" {
      field_name = "id"
      field_value = $auth.id
    } as $current_user

    precondition ($current_user.user_type == "super_admin") {
      error_type = "accessdenied"
      error = "Access denied. Super admin privileges required."
    }

    // Validate tenant if provided
    conditional {
      if ($input.tenant_id != null) {
        db.get "tenants" {
          field_name = "id"
          field_value = $input.tenant_id
        } as $tenant

        precondition ($tenant != null) {
          error_type = "inputerror"
          error = "Tenant not found."
        }
      }
    }

    // Generate secure API key
    security.create_password {
      character_count = 32
      require_lowercase = true
      require_uppercase = true
      require_digit = true
      require_symbol = false
    } as $key_raw

    var $api_key_prefix {
      value = "apg_"
    }

    var $full_api_key {
      value = $api_key_prefix ~ $key_raw
    }

    // Hash the key for storage
    var $key_hash {
      value = $full_api_key|sha256
    }

    // Create the API key record
    db.add api_keys {
      data = {
        name: $input.name
        key: $full_api_key
        key_hash: $key_hash
        tenant_id: $input.tenant_id
        permissions: ($input.permissions|first_notnull:[])
        status: "active"
        rate_limit: $input.rate_limit
        expires_at: $input.expires_at
        created_at: now
        created_by: $auth.id
        last_used_at: null
        usage_count: 0
      }
    } as $new_key

    // Log the action
    db.add audit_logs {
      data = {
        user_id: $auth.id
        action: "create"
        resource_type: "api_key"
        resource_id: $new_key.id
        details: {
          key_name: $input.name
          tenant_id: $input.tenant_id
          has_expiration: ($input.expires_at != null)
        }
        ip_address: $env.$remote_ip
        created_at: now
      }
    } as $audit_log

    debug.log {
      value = "API key created: " ~ $input.name ~ " by user " ~ $auth.id
    }

    // Return the full key only once (this is the only time it's shown)
    var $response_data {
      value = {
        id: $new_key.id
        name: $new_key.name
        key: $full_api_key
        tenant_id: $new_key.tenant_id
        permissions: $new_key.permissions
        rate_limit: $new_key.rate_limit
        expires_at: $new_key.expires_at
        created_at: $new_key.created_at
        warning: "This is the only time the full API key will be shown. Please save it securely."
      }
    }
  }

  response = $response_data

  history = 100
}
