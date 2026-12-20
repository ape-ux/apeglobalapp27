// Estes Express Cancel Pickup Request API
// Cancels an existing pickup request with Estes Express
// Cancel an existing Estes Express pickup request
query "amb/pickup/{request_number}" verb=DELETE {
  api_group = "Estes API"

  input {
    text request_number filters=trim
    text cancellation_reason? filters=trim
    bool use_uat?
  }

  stack {
    var $base_url {
      value = $input.use_uat ? "https://uat-cloudapi.estes-express.com" : "https://cloudapi.estes-express.com"
    }
  
    var $api_key {
      value = $env.ESTES_API_KEY
    }
    var $client_id {
      value = $env.ESTES_CLIENT_ID
    }
  
    var $client_secret {
      value = $env.ESTES_CLIENT_SECRET
    }
  
    var $basic_auth {
      value = ($client_id ~ ":" ~ $client_secret)|base64_encode
    }
  
    try_catch {
      try {
        api.request {
          url = $base_url ~ "/authenticate"
          method = "POST"
          headers = [
            "Authorization: Basic " ~ $basic_auth
            "apikey: " ~ $api_key
            "Content-Type: application/json"
          ]
        } as $auth_response
      
        var $token {
          value = $auth_response.access_token ?? $auth_response.token
        }
      }
    
      catch {
        throw {
          name = "auth_error"
          value = "Failed to authenticate with Estes: " ~ $_error.message
        }
      }
    }
  
    precondition ($token != null) {
      error_type = "auth"
      error = "Failed to obtain Estes authentication token"
    }
    try_catch {
      try {
        api.request {
          url = $base_url ~ "/v1/pickup-requests/" ~ $input.request_number
          method = "DELETE"
          headers = [
            "Authorization: Bearer " ~ $token
            "apikey: " ~ $api_key
            "Content-Type: application/json"
          ]
        
          timeout = 30
        } as $cancel_response
        var $success {
          value = $cancel_response.success ?? ($cancel_response.message != null) ?? true
        }
        db.query "estes_pickup_requests" {
          where = $db.estes_pickup_requests.request_number == $input.request_number
          return = {type: "single"}
        } as $existing_log
      
        conditional {
          if ($existing_log != null) {
            db.edit "estes_pickup_requests" {
              field_name = "id"
              field_value = $existing_log.id
              data = {
                status             : "cancelled"
                cancellation_reason: $input.cancellation_reason
                cancelled_at       : now
              }
            } as $updated_log
          }
        }
      
        var $result {
          value = {
            success            : true
            request_number     : $input.request_number
            message            : "Pickup request cancelled successfully"
            cancellation_reason: $input.cancellation_reason
            response           : $cancel_response
          }
        }
      }
    
      catch {
        var $error_message {
          value = $_error.message
        }
      
        conditional {
          if (($error_message|contains:"not found") || ($error_message|contains:"404")) {
            var $result {
              value = {
                success       : false
                request_number: $input.request_number
                error         : "Pickup request not found - may already be cancelled or completed"
                details       : $_error.message
              }
            }
          }
        
          else {
            var $result {
              value = {
                success       : false
                request_number: $input.request_number
                error         : "Failed to cancel pickup request: " ~ $_error.message
              }
            }
          }
        }
      }
    }
  }

  response = $result
  history = 1000
}