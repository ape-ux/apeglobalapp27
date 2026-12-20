// This function generates a magic token with a 60 minute expiration date.
function "Getting Started Template/generate_magic_link" {
  input {
    email email?
  }

  stack {
    precondition ($input.email != null) {
      error = "email is required but was not suppiled. "
    }
  
    db.query user {
      where = $db.user.email == $input.email
      return = {type: "single"}
    } as $user
  
    precondition ($user != null) {
      error_type = "notfound"
      error = "No user found for that email."
    }
  
    security.create_uuid as $token
    var $password_reset {
      value = {}
        |set:"token":$token
        |set:"expiration":(now
          |add_secs_to_timestamp:(3600|to_int)
        )
        |set:"used":false
    }
  
    db.edit user {
      field_name = "id"
      field_value = $user|get:"id":0
      data = {password_reset: $password_reset}
    } as $updated_password_reset
  }

  response = {}
    |set:"token":$token
    |set:"email":$updated_password_reset.email
  tags = ["xano:quick-start"]
}