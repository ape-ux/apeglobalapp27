// POST /admin/api_keys/{key_id}/revoke - Revoke an API key
query "api_keys/{key_id}/revoke" verb=POST {
  description = "Revokes an API key, making it unusable. Requires super_admin authentication."
  auth = "user"

  input {
    int key_id {
      description = "The ID of the API key to revoke"
    }

    text reason? filters=trim|max:500 {
      description = "Reason for revocation (optional)"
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

    // Get the existing API key
    db.get "api_keys" {
      field_name = "id"
      field_value = $input.key_id
    } as $existing_key

    precondition ($existing_key != null) {
      error_type = "notfound"
      error = "API key not found."
    }

    precondition ($existing_key.status != "revoked") {
      error_type = "inputerror"
      error = "API key is already revoked."
    }

    // Revoke the key
    db.patch api_keys {
      field_name = "id"
      field_value = $input.key_id
      data = {
        status: "revoked"
        revoked_at: now
        revoked_by: $auth.id
        revocation_reason: $input.reason
      }
    } as $revoked_key

    // Log the action
    db.add audit_logs {
      data = {
        user_id: $auth.id
        action: "revoke"
        resource_type: "api_key"
        resource_id: $input.key_id
        details: {
          key_name: $existing_key.name
          reason: $input.reason
        }
        ip_address: $env.$remote_ip
        created_at: now
      }
    } as $audit_log

    debug.log {
      value = "API key revoked: " ~ $existing_key.name ~ " (ID: " ~ $input.key_id ~ ") by user " ~ $auth.id
    }
  }

  response = {
    success: true
    message: "API key revoked successfully"
    key_id: $input.key_id
    key_name: $existing_key.name
    revoked_at: now
  }

  history = 100
}
