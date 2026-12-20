function "rates/create_user_generated" {
  input {
    int? app_users_id?
    date? quoted_on?
    bool? is_expired?
    text? origin_zip?
    text? destination_zip?
    timestamp? expires_at?
    json? quotes?
    text? map_embed?
    json? user_input?
  }

  stack {
    debug.log {
      value = $input.""
    }
  
    function.run generate_eid as $eid_result
    var $eid_val {
      value = $eid_result
    }
  
    debug.log {
      value = $eid_val
    }
  
    db.add rates_user_generated {
      data = {
        eid            : $eid_val
        app_users_id   : $input.app_users_id
        quoted_on      : $input.quoted_on
        is_expired     : $input.is_expired
        origin_zip     : $input.origin_zip
        destination_zip: $input.destination_zip
        expires_at     : $input.expires_at
        quotes         : $input.quotes
        map_embed      : $input.map_embed
        user_input     : $input.user_input
      }
    } as $new_quote
  
    debug.log {
      value = $new_quote
    }
  
    var $response {
      value = {status: "ok", eid: $eid_val, db_write: $new_quote}
    }
  
    debug.log {
      value = $response[""]
    }
  }

  response = $""
}