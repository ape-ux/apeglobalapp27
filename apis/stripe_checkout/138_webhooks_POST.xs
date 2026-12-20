// Stripe webhook endpoint with signature verification
query webhooks verb=POST {
  api_group = "stripe_checkout"

  input {
    json __self?
  }

  stack {
    // Get raw body and headers for signature verification
    util.get_input {
      encoding = "raw"
    } as $raw_payload

    util.get_all_input as $headers

    // Extract Stripe signature from headers
    var $stripe_signature {
      value = $headers|get:"HTTP_STRIPE_SIGNATURE":""
    }

    // Get webhook secret from environment
    var $webhook_secret {
      value = $env.stripe_webhook_secret
    }

    // Verify signature (skip if secret not configured - for development)
    conditional {
      if ($webhook_secret != "" && $stripe_signature != "") {
        // Parse signature header
        var $sig_parts {
          value = $stripe_signature|split:","
        }

        var $timestamp {
          value = ""
        }

        var $signatures {
          value = []
        }

        foreach ($sig_parts) {
          each as $part {
            var $trimmed_part {
              value = $part|trim
            }
            
            conditional {
              if ($trimmed_part|starts_with:"t=") {
                var.update $timestamp {
                  value = $trimmed_part|substr:2
                }
              }
              elseif ($trimmed_part|starts_with:"v1=") {
                array.push $signatures {
                  value = $trimmed_part|substr:3
                }
              }
            }
          }
        }

        // Compute expected signature
        var $signed_payload {
          value = $timestamp ~ "." ~ $raw_payload
        }

        var $expected_sig {
          value = $signed_payload|hmac_sha256:$webhook_secret
        }

        // Verify at least one signature matches
        var $valid_signature {
          value = $signatures|some:$$ == $expected_sig
        }

        precondition ($valid_signature) {
          error_type = "accessdenied"
          error = "Invalid webhook signature"
        }

        // Check timestamp is within tolerance (5 minutes)
        var $current_time {
          value = now|to_seconds
        }

        var $sig_timestamp {
          value = $timestamp|to_int
        }

        var $time_diff {
          value = $current_time - $sig_timestamp
        }

        precondition ($time_diff < 300 && $time_diff > -300) {
          error_type = "accessdenied"
          error = "Webhook timestamp too old"
        }
      }
    }

    // Parse the webhook event
    var $event {
      value = $input.__self
    }

    var $event_type {
      value = $event.type
    }

    var $event_data {
      value = $event.data.object
    }

    var $event_id {
      value = $event.id
    }

    // Log the webhook event
    debug.log {
      value = "Stripe webhook received: " ~ $event_type ~ " (ID: " ~ $event_id ~ ")"
    }

    // Handle different event types
    var $result {
      value = {received: true, event_type: $event_type}
    }

    switch ($event_type) {
      case ("checkout.session.completed") {
        // Handle successful checkout
        debug.log {
          value = "Processing checkout.session.completed"
        }

        var.update $result {
          value = {
            received   : true
            event_type : $event_type
            session_id : $event_data.id
            customer   : $event_data.customer
            amount     : $event_data.amount_total
            status     : $event_data.payment_status
          }
        }
      } break

      case ("payment_intent.succeeded") {
        // Handle successful payment
        debug.log {
          value = "Processing payment_intent.succeeded"
        }

        var.update $result {
          value = {
            received        : true
            event_type      : $event_type
            payment_intent  : $event_data.id
            amount          : $event_data.amount
            currency        : $event_data.currency
            customer        : $event_data.customer
          }
        }
      } break

      case ("payment_intent.payment_failed") {
        // Handle failed payment
        debug.log {
          value = "Processing payment_intent.payment_failed"
        }

        var.update $result {
          value = {
            received       : true
            event_type     : $event_type
            payment_intent : $event_data.id
            error          : $event_data.last_payment_error
          }
        }
      } break

      case ("customer.created") {
        // Handle new customer
        debug.log {
          value = "Processing customer.created"
        }

        var.update $result {
          value = {
            received    : true
            event_type  : $event_type
            customer_id : $event_data.id
            email       : $event_data.email
            name        : $event_data.name
          }
        }
      } break

      case ("invoice.paid") {
        // Handle paid invoice
        debug.log {
          value = "Processing invoice.paid"
        }

        var.update $result {
          value = {
            received   : true
            event_type : $event_type
            invoice_id : $event_data.id
            customer   : $event_data.customer
            amount     : $event_data.amount_paid
            status     : $event_data.status
          }
        }
      } break

      case ("invoice.payment_failed") {
        // Handle failed invoice payment
        debug.log {
          value = "Processing invoice.payment_failed"
        }

        var.update $result {
          value = {
            received   : true
            event_type : $event_type
            invoice_id : $event_data.id
            customer   : $event_data.customer
            error      : $event_data.last_finalization_error
          }
        }
      } break

      default {
        // Log unhandled event types
        debug.log {
          value = "Unhandled event type: " ~ $event_type
        }
      }
    }
  }

  response = $result

  history = 1000
}