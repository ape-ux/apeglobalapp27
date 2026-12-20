// DELETE /admin/roles/{role_id} - Delete a role
query "roles/{role_id}" verb=DELETE {
  description = "Deletes a role if no users are assigned to it. Requires super_admin authentication."
  auth = "user"

  input {
    int role_id {
      description = "The ID of the role to delete"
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

    // Check if any users have this role
    db.query "user" {
      where = $db.user.user_role == $existing_role.name
      return = {type: "count"}
    } as $user_count

    precondition ($user_count == 0) {
      error_type = "inputerror"
      error = "Cannot delete role. " ~ $user_count ~ " users are assigned to this role."
    }

    // Store role name for logging before deletion
    var $role_name {
      value = $existing_role.name
    }

    // Delete the role
    db.del roles {
      field_name = "id"
      field_value = $input.role_id
    }

    // Log the action
    db.add audit_logs {
      data = {
        user_id: $auth.id
        action: "delete"
        resource_type: "role"
        resource_id: $input.role_id
        details: {
          deleted_role_name: $role_name
        }
        ip_address: $env.$remote_ip
        created_at: now
      }
    } as $audit_log

    debug.log {
      value = "Role deleted: " ~ $role_name ~ " (ID: " ~ $input.role_id ~ ") by user " ~ $auth.id
    }
  }

  response = {
    success: true
    message: "Role deleted successfully"
    deleted_role: $role_name
  }

  history = 100
}
