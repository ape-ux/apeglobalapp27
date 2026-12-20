// PATCH /admin/roles/{role_id} - Update a role
query "roles/{role_id}" verb=PATCH {
  description = "Updates an existing role. Requires super_admin authentication."
  auth = "user"

  input {
    int role_id {
      description = "The ID of the role to update"
    }

    text name? filters=trim|min:2|max:50 {
      description = "New role name"
    }

    text description? filters=trim|max:255 {
      description = "New role description"
    }

    text[] permissions? {
      description = "Updated array of permission strings"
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

    // Get the existing role
    db.get "roles" {
      field_name = "id"
      field_value = $input.role_id
    } as $existing_role

    precondition ($existing_role != null) {
      error_type = "notfound"
      error = "Role not found."
    }

    // Check if new name conflicts with existing role
    conditional {
      if ($input.name != null && $input.name != $existing_role.name) {
        db.query "roles" {
          where = ($db.roles.name|to_lower) == ($input.name|to_lower) && $db.roles.id != $input.role_id
          return = {type: "exists"}
        } as $name_exists

        precondition ($name_exists == false) {
          error_type = "inputerror"
          error = "A role with this name already exists."
        }
      }
    }

    // Build update payload
    var $update_data {
      value = {
        updated_at: now
      }
    }

    conditional {
      if ($input.name != null) {
        var.update $update_data {
          value = $update_data|set:"name":$input.name
        }
      }
    }

    conditional {
      if ($input.description != null) {
        var.update $update_data {
          value = $update_data|set:"description":$input.description
        }
      }
    }

    conditional {
      if ($input.permissions != null) {
        var.update $update_data {
          value = $update_data|set:"permissions":$input.permissions
        }
      }
    }

    // Update the role
    db.patch roles {
      field_name = "id"
      field_value = $input.role_id
      data = $update_data
    } as $updated_role

    // Log the action
    db.add audit_logs {
      data = {
        user_id: $auth.id
        action: "update"
        resource_type: "role"
        resource_id: $input.role_id
        details: {
          previous_name: $existing_role.name
          new_name: $input.name
        }
        ip_address: $env.$remote_ip
        created_at: now
      }
    } as $audit_log

    debug.log {
      value = "Role updated: ID " ~ $input.role_id ~ " by user " ~ $auth.id
    }
  }

  response = $updated_role

  history = 100
}
