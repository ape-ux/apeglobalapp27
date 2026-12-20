// Validates API key, checks rate limits, verifies provider access
function "api_keys/validate" {
  input {
    text api_key
    text provider?
    text ip_address?
  }

  stack {
    var $is_valid {
      value = false
    }
  
    var $error_code {
      value = "unknown"
    }
  
    var $error_msg {
      value = "Unknown error"
    }
  
    var $continue_check {
      value = true
    }
  
    db.query customer_api_key {
      where = $db.customer_api_key.api_key == $input.api_key
      return = {type: "single"}
    } as $key_record
  
    conditional {
      if ($key_record == null) {
        var.update $error_code {
          value = "invalid_key"
        }
      
        var.update $error_msg {
          value = "API key not found"
        }
      
        var.update $continue_check {
          value = false
        }
      }
    }
  
    conditional {
      if ($continue_check && $key_record.is_active != true) {
        var.update $error_code {
          value = "key_inactive"
        }
      
        var.update $error_msg {
          value = "API key is inactive"
        }
      
        var.update $continue_check {
          value = false
        }
      }
    }
  
    conditional {
      if ($continue_check && $key_record.expires_at != null && $key_record.expires_at < now) {
        var.update $error_code {
          value = "key_expired"
        }
      
        var.update $error_msg {
          value = "API key has expired"
        }
      
        var.update $continue_check {
          value = false
        }
      }
    }
  
    var $calls_today {
      value = 0
    }
  
    var $rate_limit_day {
      value = 1000
    }
  
    conditional {
      if ($continue_check && $key_record.calls_today != null) {
        var.update $calls_today {
          value = $key_record.calls_today
        }
      }
    }
  
    conditional {
      if ($continue_check && $key_record.rate_limit_per_day != null) {
        var.update $rate_limit_day {
          value = $key_record.rate_limit_per_day
        }
      }
    }
  
    conditional {
      if ($continue_check && $calls_today >= $rate_limit_day) {
        var.update $error_code {
          value = "rate_limit_exceeded"
        }
      
        var.update $error_msg {
          value = "Daily rate limit exceeded"
        }
      
        var.update $continue_check {
          value = false
        }
      }
    }
  
    var $provider_allowed {
      value = true
    }
  
    conditional {
      if ($continue_check && $input.provider != null && $key_record.providers != null) {
        var.update $provider_allowed {
          value = false
        }
      
        foreach ($key_record.providers) {
          each as $p {
            conditional {
              if (($p|to_lower) == ($input.provider|to_lower)) {
                var.update $provider_allowed {
                  value = true
                }
              }
            }
          }
        }
      
        conditional {
          if ($provider_allowed == false) {
            var.update $error_code {
              value = "provider_not_allowed"
            }
          
            var.update $error_msg {
              value = "Provider not permitted"
            }
          
            var.update $continue_check {
              value = false
            }
          }
        }
      }
    }
  
    var $tenant_name {
      value = null
    }
  
    var $tenant_type {
      value = null
    }
  
    conditional {
      if ($continue_check && $key_record.tenant_id != null) {
        db.query tenant {
          where = $db.tenant.id == $key_record.tenant_id
          return = {type: "single"}
        } as $tenant_rec
      
        conditional {
          if ($tenant_rec != null) {
            var.update $tenant_name {
              value = $tenant_rec.name
            }
          
            var.update $tenant_type {
              value = $tenant_rec.type
            }
          }
        }
      }
    }
  
    var $new_calls_today {
      value = $calls_today + 1
    }
  
    var $new_calls_month {
      value = 1
    }
  
    conditional {
      if ($continue_check && $key_record.calls_this_month != null) {
        var.update $new_calls_month {
          value = $key_record.calls_this_month + 1
        }
      }
    }
  
    conditional {
      if ($continue_check) {
        db.edit customer_api_key {
          field_name = "id"
          field_value = $key_record.id
          data = {
            calls_today     : $new_calls_today
            calls_this_month: $new_calls_month
            last_used_at    : now
          }
        }
      
        var.update $is_valid {
          value = true
        }
      }
    }
  }

  response = {
    valid           : $is_valid
    error_code      : $error_code
    error_message   : $error_msg
    key_id          : ($key_record != null ? $key_record.id : null)
    key_name        : ($key_record != null ? $key_record.key_name : null)
    key_type        : ($key_record != null ? $key_record.key_type : null)
    scope           : ($key_record != null ? $key_record.scope : null)
    tenant_id       : ($key_record != null ? $key_record.tenant_id : null)
    tenant_name     : $tenant_name
    tenant_type     : $tenant_type
    customer_id     : ($key_record != null ? $key_record.customer_id : null)
    providers       : ($key_record != null ? $key_record.providers : null)
    permissions     : ($key_record != null ? $key_record.permissions : null)
    tai_key         : ($key_record != null ? $key_record.tai_key : null)
    calls_today     : $new_calls_today
    limit_per_day   : $rate_limit_day
    remaining       : ($rate_limit_day - $new_calls_today)
    calls_this_month: $new_calls_month
  }
}