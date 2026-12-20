// Refresh the current token
query "auth/refresh" verb=POST {
  api_group = "Auth"
  auth = "user"

  input {
  }

  stack {
    db.get user {
      field_name = "id"
      field_value = $auth.id
      output = [
        "id"
        "eid"
        "email"
        "first_name"
        "last_name"
        "app_customers_id"
      ]
    } as $user
  
    precondition ($user != null) {
      error_type = "accessdenied"
    }
  
    var $createdUser {
      value = `{}|set:id:$var.user.eid|set:first_name:$var.user.first_name|set:last_name:$var.user.last_name|set:email:$var.user.email`
    }
  
    var $tokenExpirationDate {
      value = `now|epochms_add_secs:1800`
    }
  
    var $refreshTokenExpirationDate {
      value = `now|epochms_add_secs:604800`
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
    message                   : "Successful token update!"
  }
}