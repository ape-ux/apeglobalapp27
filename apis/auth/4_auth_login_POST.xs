// Login and retrieve an authentication token with role and tenant information
query "auth/login" verb=POST {
  api_group = "Auth"

  input {
    email email?
    text password?
  }

  stack {
    // Get user with all necessary fields including role and tenant
    db.get user {
      field_name = "email"
      field_value = $input.email
      output = [
        "id", "eid", "email", "name", "password",
        "user_type", "user_role_v2", "is_super_admin", "status",
        "tenant_id", "profile_photo", "job_title", "phone"
      ]
    } as $user

    precondition ($user != null) {
      error = "Invalid Credentials."
    }

    security.check_password {
      text_password = $input.password
      hash_password = $user.password
    } as $pass_result

    precondition ($pass_result) {
      error = "Invalid Credentials."
    }

    // Check if user is active
    precondition ($user.status == "active" || $user.status == null) {
      error = "Account is not active. Please contact support."
    }

    // Get tenant information if user has tenant_id
    var $tenant {
      value = null
    }

    if ($user.tenant_id != null) {
      db.get tenant {
        field_name = "id"
        field_value = $user.tenant_id
        output = ["id", "name", "code", "type", "status", "features"]
      } as $tenant
    }

    // Build user payload with role and tenant info
    var $userPayload {
      value = {
        id            : $user.eid
        email         : $user.email
        name          : $user.name
        user_type     : $user.user_type
        user_role     : $user.user_role_v2
        is_super_admin: $user.is_super_admin
        tenant_id     : $user.tenant_id
        profile_photo : $user.profile_photo
        job_title     : $user.job_title
        phone         : $user.phone
        tenant        : $tenant
      }
    }

    var $tokenExpirationDate {
      value = now|add_secs_to_timestamp:1800
    }

    var $refreshTokenExpirationDate {
      value = now|add_secs_to_timestamp:604800
    }

    security.create_auth_token {
      table = "user"
      extras = {}
      expiration = 1800
      id = $user.id
    } as $authToken

    security.create_auth_token {
      table = "user"
      extras = {}
      expiration = 604800
      id = $user.id
    } as $refreshToken

    // Update last login timestamp
    db.edit user {
      field_name  = "id"
      field_value = $user.id
      data        = {
        last_login: now
      }
    }
  }

  response = {
    authToken                 : $authToken
    refreshToken              : $refreshToken
    tokenExpirationDate       : $tokenExpirationDate
    refreshTokenExpirationDate: $refreshTokenExpirationDate
    user                      : $userPayload
    message                   : "Authentication successful!"
  }
}
