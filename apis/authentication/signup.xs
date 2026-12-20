query "auth/signup" verb=POST {
  description = "Create a new user account and return authentication token"

  input {
    email email {
      description = "User's email address"
      sensitive = true
    }

    text password {
      description = "User's password"
      sensitive = true
    }

    text name {
      description = "User's full name"
    }
  }

  stack {
    // Check if user already exists
    db.get "user" {
      description = "Check if a user with this email already exists"
      field_name = "email"
      field_value = $input.email
    } as $existing_user

    // Validate that email is not already in use
    precondition ($existing_user == null) {
      description = "Prevent duplicate signup with the same email"
      error_type = "accessdenied"
      error = "This email is already in use."
    }

    // Create new user record
    db.add user {
      description = "Create a new user record with provided details"
      data = {
        created_at: "now"
        name: $input.name
        email: $input.email
        password: $input.password
      }
    } as $new_user

    // Generate authentication token
    security.create_auth_token {
      description = "Generate an authentication token for the new user"
      table = "user"
      extras = {}
      expiration = 86400
      id = $new_user.id
    } as $auth_token

    // Prepare response object
    var $user_response {
      description = "Prepare user response object"
      value = {
        id: $new_user.id
        email: $new_user.email
        name: $new_user.name
        created_at: $new_user.created_at
      }
    }
  }

  response = {
    authToken: $auth_token
    user: $user_response
  }

  history = 1000
}
