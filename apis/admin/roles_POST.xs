// POST /admin/roles - Create a new role
query "roles" verb=POST {
  description = "Creates a new role with specified permissions. Requires super_admin authentication."
  auth = "user"

  input {
    text name filters=trim|min:2|max:50 {
      description = "Role name (unique)"
    }

    text description? filters=trim|max:255 {
      description = "Role description"
    }

    text[] permissions {
      description = "Array of permission strings"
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

    // Check if role name already exists
    db.query "roles" {
      where = ($db.roles.name|to_lower) == ($input.name|to_lower)
      return = {type: "exists"}
    } as $role_exists

    precondition ($role_exists == false) {
      error_type = "inputerror"
      error = "A role with this name already exists."
    }

    // Create the role
    db.add roles {
      data = {
        name: $input.name
        description: $input.description
        permissions: $input.permissions
        created_at: now
        updated_at: now
        created_by: $auth.id
      }
    } as $new_role

    // Log the action
    db.add audit_logs {
      data = {
        user_id: $auth.id
        action: "create"
        resource_type: "role"
        resource_id: $new_role.id
        details: {
          role_name: $input.name
          permissions_count: ($input.permissions|count)
        }
        ip_address: $env.$remote_ip
        created_at: now
      }
    } as $audit_log

    debug.log {
      value = "Role created: " ~ $input.name ~ " by user " ~ $auth.id
    }
  }

  response = $new_role

  history = 100
}
