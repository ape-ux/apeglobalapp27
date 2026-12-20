// Parse email content using AI with regex fallback
// Extracts cargo details, dimensions, and delivery information from freight quote emails
function "newton/parse_email_with_fallback" {
  input {
    text email_body filters=trim
    text email_from? filters=trim
    text email_subject? filters=trim
  }

  stack {
    // Validate email body has content
    precondition ($input.email_body != null && ($input.email_body|strlen) > 10) {
      error_type = "inputerror"
      error = {
        code: "EMPTY_EMAIL_BODY",
        message: "Email body must contain at least 10 characters"
      }
    }

    var $parsed {
      value = null
    }

    var $parse_method {
      value = "unknown"
    }

    var $error_message {
      value = null
    }

    var $ai_attempted {
      value = false
    }

    var $fallback_attempted {
      value = false
    }

    var $ai_status {
      value = 0
    }

    // ═══════════════════════════════════════════════════════════
    // ATTEMPT 1: AI PARSER
    // ═══════════════════════════════════════════════════════════
    var.update $ai_attempted {
      value = true
    }

    try_catch {
      try {
        api.request {
          url = "https://app.apeglobal.io/api:t1nPOzUD/parse_email_smart"
          method = "POST"
          params = {
            email_body: $input.email_body,
            email_from: $input.email_from
          }
          headers = []|push:"Content-Type: application/json"
          timeout = 60
        } as $ai_response

        var.update $ai_status {
          value = $ai_response.response.status
        }

        // Process AI response
        conditional {
          if ($ai_status == 200 || $ai_status == 201) {
            var $ai_body {
              value = $ai_response.response.result
            }

            conditional {
              if ($ai_body != null) {
                var $ai_text {
                  value = $ai_body|get:"ai_response":null
                }

                var $provider {
                  value = $ai_body|get:"provider":"unknown"
                }

                conditional {
                  if ($ai_text != null) {
                    // Try to decode JSON response
                    var $decoded {
                      value = $ai_text|json_decode
                    }

                    conditional {
                      if ($decoded != null) {
                        var.update $parsed {
                          value = $decoded
                        }

                        var $method_prefix {
                          value = "ai_"
                        }

                        text.append $method_prefix {
                          value = $provider
                        }

                        var.update $parse_method {
                          value = $method_prefix
                        }
                      }
                      else {
                        // If json_decode fails, use raw response
                        var.update $parsed {
                          value = $ai_body
                        }

                        var $method_raw {
                          value = "ai_"
                        }

                        text.append $method_raw {
                          value = $provider
                        }

                        text.append $method_raw {
                          value = "_raw"
                        }

                        var.update $parse_method {
                          value = $method_raw
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }

      catch {
        var.update $error_message {
          value = "AI parser threw an exception"
        }
      }
    }

    // ═══════════════════════════════════════════════════════════
    // ATTEMPT 2: REGEX FALLBACK PARSER
    // ═══════════════════════════════════════════════════════════
    conditional {
      if ($parsed == null) {
        var.update $fallback_attempted {
          value = true
        }

        try_catch {
          try {
            api.request {
              url = "https://app.apeglobal.io/api:t1nPOzUD/parse_email_text"
              method = "POST"
              params = {email_text: $input.email_body}
              headers = []|push:"Content-Type: application/json"
              timeout = 30
            } as $fallback_response

            conditional {
              if ($fallback_response.response.status == 200) {
                var $fallback_result {
                  value = $fallback_response.response.result
                }

                conditional {
                  if ($fallback_result != null) {
                    var.update $parsed {
                      value = $fallback_result
                    }

                    var.update $parse_method {
                      value = "regex_fallback"
                    }
                  }
                }
              }
            }
          }

          catch {
            var.update $error_message {
              value = "Both AI and regex parsers failed"
            }
          }
        }
      }
    }

    // ═══════════════════════════════════════════════════════════
    // VALIDATION & ERROR HANDLING
    // ═══════════════════════════════════════════════════════════
    conditional {
      if ($parsed == null) {
        var.update $error_message {
          value = "Both AI and regex parsers failed to extract data"
        }
      }
    }

    // ═══════════════════════════════════════════════════════════
    // EXTRACT VALUES WITH SMART DEFAULTS
    // ═══════════════════════════════════════════════════════════

    // CBM - default 1
    var $cbm {
      value = 1
    }

    conditional {
      if ($parsed != null) {
        var $parsed_cbm {
          value = $parsed|get:"cbm":null
        }

        conditional {
          if ($parsed_cbm != null && $parsed_cbm > 0) {
            var.update $cbm {
              value = $parsed_cbm
            }
          }
        }
      }
    }

    // Weight KG - default 500
    var $weight_kg {
      value = 500
    }

    conditional {
      if ($parsed != null) {
        var $parsed_weight {
          value = $parsed|get:"weight_kg":null
        }

        conditional {
          if ($parsed_weight != null && $parsed_weight > 0) {
            var.update $weight_kg {
              value = $parsed_weight
            }
          }
        }
      }
    }

    // Quantity - default 1
    var $quantity {
      value = 1
    }

    conditional {
      if ($parsed != null) {
        var $parsed_qty {
          value = $parsed|get:"quantity":null
        }

        conditional {
          if ($parsed_qty != null && $parsed_qty > 0) {
            var.update $quantity {
              value = $parsed_qty
            }
          }
        }
      }
    }

    // Commodity - default "General Cargo"
    var $commodity {
      value = "General Cargo"
    }

    conditional {
      if ($parsed != null) {
        var $parsed_commodity {
          value = $parsed|get:"commodity":null
        }

        conditional {
          if ($parsed_commodity != null && ($parsed_commodity|strlen) > 0) {
            var.update $commodity {
              value = $parsed_commodity
            }
          }
        }
      }
    }

    // Dimensions - defaults 100cm each
    var $length_cm {
      value = 100
    }

    conditional {
      if ($parsed != null) {
        var $parsed_length {
          value = $parsed|get:"length_cm":null
        }

        conditional {
          if ($parsed_length != null && $parsed_length > 0) {
            var.update $length_cm {
              value = $parsed_length
            }
          }
        }
      }
    }

    var $width_cm {
      value = 100
    }

    conditional {
      if ($parsed != null) {
        var $parsed_width {
          value = $parsed|get:"width_cm":null
        }

        conditional {
          if ($parsed_width != null && $parsed_width > 0) {
            var.update $width_cm {
              value = $parsed_width
            }
          }
        }
      }
    }

    var $height_cm {
      value = 100
    }

    conditional {
      if ($parsed != null) {
        var $parsed_height {
          value = $parsed|get:"height_cm":null
        }

        conditional {
          if ($parsed_height != null && $parsed_height > 0) {
            var.update $height_cm {
              value = $parsed_height
            }
          }
        }
      }
    }

    // Location fields (can be null)
    var $delivery_zip {
      value = null
    }

    var $delivery_city {
      value = null
    }

    var $delivery_state {
      value = null
    }

    var $delivery_address {
      value = null
    }

    var $consignee_name {
      value = null
    }

    conditional {
      if ($parsed != null) {
        var.update $delivery_zip {
          value = $parsed|get:"delivery_zip":null
        }

        var.update $delivery_city {
          value = $parsed|get:"delivery_city":null
        }

        var.update $delivery_state {
          value = $parsed|get:"delivery_state":null
        }

        var.update $delivery_address {
          value = $parsed|get:"delivery_address":null
        }

        var.update $consignee_name {
          value = $parsed|get:"consignee_name":null
        }
      }
    }

    // Build success flag
    var $success {
      value = ($parsed != null)
    }
  }

  response = {
    success: $success,
    parse_method: $parse_method,
    error: $error_message,
    debug: {
      ai_attempted: $ai_attempted,
      ai_status: $ai_status,
      fallback_attempted: $fallback_attempted
    },
    data: {
      cbm: $cbm,
      weight_kg: $weight_kg,
      quantity: $quantity,
      commodity: $commodity,
      delivery_zip: $delivery_zip,
      delivery_city: $delivery_city,
      delivery_state: $delivery_state,
      delivery_address: $delivery_address,
      consignee_name: $consignee_name,
      length_cm: $length_cm,
      width_cm: $width_cm,
      height_cm: $height_cm
    }
  }
}
