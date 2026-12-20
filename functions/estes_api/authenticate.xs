// Authenticates with Estes Express API and returns a valid bearer token. Caches tokens for reuse.
function estes_api/authenticate {

  input {
    bool force_refresh? {
      description = "Force refresh even if cached token exists"
    }
  }

  stack {
    var $account_code {
      value = $env.ESTES_ACCOUNT_CODE
    }

    precondition ($account_code != null && $account_code != "") {
      error_type = "config"
      error = "ESTES_ACCOUNT_CODE environment variable is not set"
    }

    var $cached_token {
      value = null
    }

    conditional {
      if ($input.force_refresh != true) {
        db.query "estes_auth_tokens" {
          where = $db.estes_auth_tokens.account_code == $account_code && $db.estes_auth_tokens.is_valid == true && $db.estes_auth_tokens.expires_at > now
          sort = {estes_auth_tokens.created_at: "desc"}
          return = {type: "single"}
        } as $cached_token
      }
    }

    conditional {
      if ($cached_token != null) {
        return {
          value = {
            success: true
            token: $cached_token.token
            expires_at: $cached_token.expires_at
            from_cache: true
          }
        }
      }
    }

    var $client_id {
      value = $env.ESTES_CLIENT_ID
    }

    var $client_secret {
      value = $env.ESTES_CLIENT_SECRET
    }

    var $api_key {
      value = $env.ESTES_API_KEY
    }

    precondition ($client_id != null && $client_secret != null && $api_key != null) {
      error_type = "config"
      error = "Estes API credentials not configured"
    }

    var $basic_auth {
      value = ($client_id ~ ":" ~ $client_secret)|base64_encode
    }

    try_catch {
      try {
        api.request {
          url = "https://cloudapi.estes-express.com/authenticate"
          method = "POST"
          headers = []|push:"Authorization: Basic " ~ $basic_auth|push:"apikey: " ~ $api_key|push:"Content-Type: application/json"
        } as $auth_response

        conditional {
          if ($auth_response.token != null) {
            var $expires_at {
              value = now|add_secs_to_timestamp:3300
            }

            db.query "estes_auth_tokens" {
              where = $db.estes_auth_tokens.account_code == $account_code
              return = {type: "list"}
            } as $old_tokens

            foreach ($old_tokens) {
              each as $old_token {
                db.edit "estes_auth_tokens" {
                  field_name = "id"
                  field_value = $old_token.id
                  data = {is_valid: false}
                } as $invalidated
              }
            }

            db.add "estes_auth_tokens" {
              data = {
                token: $auth_response.token
                account_code: $account_code
                created_at: now
                expires_at: $expires_at
                is_valid: true
              }
            } as $new_token

            return {
              value = {
                success: true
                token: $auth_response.token
                expires_at: $expires_at
                from_cache: false
              }
            }
          }
          else {
            return {
              value = {
                success: false
                error: "Authentication failed - no token received"
                response: $auth_response
              }
            }
          }
        }
      }

      catch {
        return {
          value = {
            success: false
            error: "Authentication request failed"
          }
        }
      }
    }
  }

  response = null
}
