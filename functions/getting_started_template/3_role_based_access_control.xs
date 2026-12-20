// Checks that a user has the appropriate role level. This example sets a hierarchy of roles, and a user must pass the minimum level to execute.
function "Getting Started Template/role-based access control" {
  input {
    int user_id
    text required_role
  }

  stack {
    var $role_hierarchy {
      value = {admin: 2, member: 1}
    }
  
    db.get user {
      field_name = "id"
      field_value = $input.user_id
      output = ["role"]
    } as $user
  
    precondition ($user != null) {
      error_type = "inputerror"
      error = "User not found with the provided ID."
    }
  
    var $user_role {
      value = $user.role
    }
  
    var $user_role_level {
      value = $role_hierarchy|get:$user_role
    }
  
    var $required_role_level {
      value = $role_hierarchy|get:$input.required_role
    }
  
    precondition ($required_role_level > 0) {
      error_type = "inputerror"
      error = "Invalid required role specified: " ~ $input.required_role
    }
  
    conditional {
      if ($user_role_level < $required_role_level) {
        throw {
          name = "accessdenied"
          value = "User does not have the required role to perform this action. Required: " ~ $input.required_role ~ ", Actual: " ~ $user_role
        }
      }
    }
  }

  response = null
  tags = ["xano:quick-start"]
}