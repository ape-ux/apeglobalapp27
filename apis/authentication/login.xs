query "auth/login" verb=POST {
  description = "Authenticate user and return authentication token"

  input {
    email email {
      description = "User's email address"
      sensitive = true
    }

    text password {
      description = "User's password"
      sensitive = true
    }
  }

  stack {
    // Find user by email
    db.get "user" {
      description = "Find user by email address"
      field_name = "email"
      field_value = $input.email
    } as $user

    // Validate user exists
    precondition ($user != null) {
      description = "Ensure user exists"
      error_type = "accessdenied"
      error = "Invalid email or password."
    }

    // Verify password
    security.check_password {
      description = "Verify the provided password matches the stored hash"
      text_password = $input.password
      hash_password = $user.password
    } as $password_valid

    // Validate password is correct
    precondition ($password_valid == true) {
      description = "Ensure password is correct"
      error_type = "accessdenied"
      error = "Invalid email or password."
    }

    // Generate authentication token
    security.create_auth_token {
      description = "Generate an authentication token for the user"
      table = "user"
      extras = {}
      expiration = 86400
      id = $user.id
    } as $auth_token

    // Prepare response object
    var $user_response {
      description = "Prepare user response object"
      value = {
        id: $user.id
        email: $user.email
        name: $user.name
        created_at: $user.created_at
      }
    }
  }

  response = {
    authToken: $auth_token
    user: $user_response
  }

  history = 1000
}
