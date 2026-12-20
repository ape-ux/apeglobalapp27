// Signup and retrieve an authentication token
query "auth/signup" verb=POST {
  api_group = "Auth"

  input {
    email email?
    text first_name?
    text last_name?
    password password?
  }

  stack {
    db.get user {
      field_name = "email"
      field_value = $input.email
    } as $user
  
    precondition ($user == null) {
      error_type = "accessdenied"
      error = "This account is already in use."
    }
  
    function.run "" {
      input = {number: 1}
    } as $eid
  
    db.add user {
      data = {
        created_at      : "now"
        modified_at     : now
        eid             : $eid
        user_type       : "app user account"
        email           : $input.email
        first_name      : $input.first_name
        last_name       : $input.last_name
        password        : $input.password
        app_customers_id: 2
        Roles_          : "US Customer "
        company_id      : 15
      }
    } as $user
  
    var $createdUser {
      value = `{}|set:id:$var.user.eid|set:first_name:$var.user.first_name|set:last_name:$var.user.last_name|set:email:$var.user.email`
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
  }

  response = {
    authToken                 : $authToken
    refreshToken              : $refreshToken
    tokenExpirationDate       : $tokenExpirationDate
    refreshTokenExpirationDate: $refreshTokenExpirationDate
    payload                   : $createdUser
    message                   : "Account creation successful!"
  }
}