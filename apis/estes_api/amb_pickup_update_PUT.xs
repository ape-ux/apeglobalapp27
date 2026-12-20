// Estes Express Update Pickup Request API
// Updates an existing pickup request with Estes Express
// Update an existing pickup request with Estes Express - modify dates, times, weights, or contact information
query "amb/pickup/{request_number}" verb=PUT {
  api_group = "Estes API"

  input {
    text request_number filters=trim
    text pickup_date? filters=trim
    text ready_time? filters=trim
    text close_time? filters=trim
    int total_pieces?
    int total_weight?
    int total_pallets?
    text contact_name? filters=trim
    text contact_phone? filters=trim
    email contact_email?
    text special_instructions? filters=trim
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
    var $update_payload {
      value = {requestNumber: $input.request_number}
    }
  
    conditional {
      if ($input.pickup_date != null) {
        var.update $update_payload {
          value = $update_payload
            |set:"requestedPickupDate":$input.pickup_date
        }
      }
    }
  
    conditional {
      if ($input.ready_time != null) {
        var.update $update_payload {
          value = $update_payload
            |set:"availableTime":$input.ready_time
        }
      }
    }
  
    conditional {
      if ($input.close_time != null) {
        var.update $update_payload {
          value = $update_payload
            |set:"closeTime":$input.close_time
        }
      }
    }
  
    conditional {
      if ($input.total_pieces != null) {
        var.update $update_payload {
          value = $update_payload
            |set:"totalPieces":$input.total_pieces
        }
      }
    }
  
    conditional {
      if ($input.total_weight != null) {
        var.update $update_payload {
          value = $update_payload
            |set:"totalWeight":{value: $input.total_weight, unit: "Pounds"}
        }
      }
    }
  
    conditional {
      if ($input.total_pallets != null) {
        var.update $update_payload {
          value = $update_payload
            |set:"totalPallets":$input.total_pallets
        }
      }
    }
    var $contact_update {
      value = {}
    }
  
    conditional {
      if ($input.contact_name != null) {
        var.update $contact_update {
          value = $contact_update|set:"name":$input.contact_name
        }
      }
    }
  
    conditional {
      if ($input.contact_phone != null) {
        var.update $contact_update {
          value = $contact_update|set:"phone":$input.contact_phone
        }
      }
    }
  
    conditional {
      if ($input.contact_email != null) {
        var.update $contact_update {
          value = $contact_update|set:"email":$input.contact_email
        }
      }
    }
  
    conditional {
      if (($contact_update|keys|count) > 0) {
        var.update $update_payload {
          value = $update_payload
            |set:"shipper":{contact: $contact_update}
        }
      }
    }
  
    conditional {
      if ($input.special_instructions != null) {
        var.update $update_payload {
          value = $update_payload
            |set:"specialInstructions":$input.special_instructions
        }
      }
    }
    try_catch {
      try {
        api.request {
          url = $base_url ~ "/v1/pickup-requests"
          method = "PUT"
          params = $update_payload
          headers = [
            "Authorization: Bearer " ~ $token
            "apikey: " ~ $api_key
            "Content-Type: application/json"
          ]
        
          timeout = 30
        } as $update_response
        var $success {
          value = $update_response.success ?? ($update_response.requestNumber != null) ?? false
        }
      
        conditional {
          if ($success) {
            db.query "" {
              where = $db.estes_pickup_requests.request_number == $input.request_number
              return = {type: "single"}
            } as $existing_log
          
            conditional {
              if ($existing_log != null) {
                db.edit "" {
                  field_name = "id"
                  field_value = $existing_log.id
                  data = {
                    pickup_date : $input.pickup_date ?? $existing_log.pickup_date
                    total_weight: $input.total_weight ?? $existing_log.total_weight
                    total_pieces: $input.total_pieces ?? $existing_log.total_pieces
                    status      : "updated"
                    updated_at  : now
                  }
                } as $updated_log
              }
            }
          
            var $result {
              value = {
                success       : true
                request_number: $input.request_number
                message       : "Pickup request updated successfully"
                updated_fields: $update_payload
                response      : $update_response
              }
            }
          }
        
          else {
            var $result {
              value = {
                success       : false
                request_number: $input.request_number
                error         : "Failed to update pickup request"
                details       : $update_response.error ?? $update_response
              }
            }
          }
        }
      }
    
      catch {
        var $result {
          value = {
            success       : false
            request_number: $input.request_number
            error         : "Update request failed: " ~ $_error.message
          }
        }
      }
    }
  }

  response = $result
  history = 1000
}