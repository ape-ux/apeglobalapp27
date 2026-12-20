// Enhanced Stripe webhook endpoint for complete signup flow
// Handles: user creation, tenant creation, subscription management
query webhooks verb=POST {
  api_group = "Stripe API"

  input {
  }

  stack {
    // Get parsed JSON body
    util.get_raw_input {
      encoding = "json"
      exclude_middleware = false
    } as $input_data

    var $event_type {
      value = $input_data.type
    }

    var $event_data {
      value = $input_data.data.object
    }

    // ============================================
    // Event: checkout.session.completed
    // ============================================
    conditional {
      if ($event_type == "checkout.session.completed") {
        // Log the session
        db.add session {
          data = {
            created_at       : "now"
            session_id       : $event_data.id
            customer_id      : $event_data.customer
            amount_subtotal  : $event_data.amount_subtotal
            amount_total     : $event_data.amount_total
            payment_intent_id: $event_data.payment_intent
            payment_status   : $event_data.payment_status
          }
        } as $session_log

        // Extract metadata
        var $metadata {
          value = $event_data.metadata
        }

        var $user {
          value = null
        }

        // ----------------------------------------
        // Handle Email/Password Signup
        // ----------------------------------------
        conditional {
          if (($metadata|get:"signup_email") != null) {
            // Create new user from signup metadata
            db.add user {
              data = {
                created_at   : "now"
                email        : ($metadata|get:"signup_email")
                password     : ($metadata|get:"signup_password_hash")
                name         : ($metadata|get:"signup_name")
                auth_provider: "email"
                status       : "active"
              }
            } as $new_user

            var.update $user {
              value = $new_user
            }
          }

          // ----------------------------------------
          // Handle Google OAuth Signup
          // ----------------------------------------
          elseif (($metadata|get:"auth_type") == "google") {
            // User already created by oauth/continue endpoint
            // Find user by email from customer details
            db.query user {
              where = $db.user.email == $event_data.customer_details.email
              return = {type: "single"}
            } as $existing_user

            var.update $user {
              value = $existing_user
            }
          }

          // ----------------------------------------
          // Fallback: Find existing user by email
          // ----------------------------------------
          else {
            db.query user {
              where = $db.user.email == $event_data.customer_details.email
              return = {type: "single"}
            } as $found_user

            var.update $user {
              value = $found_user
            }
          }
        }

        // ----------------------------------------
        // Create Tenant (if company_name provided)
        // ----------------------------------------
        var $tenant {
          value = null
        }

        conditional {
          if ($user != null && ($metadata|get:"company_name") != null) {
            // Generate tenant slug from company name
            var $tenant_slug {
              value = ($metadata|get:"company_name")
                |lower
                |replace:" ":"-"
                |replace:"[^a-z0-9-]":""
            }

            // Create tenant
            db.add tenant {
              data = {
                created_at         : "now"
                name               : ($metadata|get:"company_name")
                slug               : $tenant_slug
                stripe_customer_id : $event_data.customer
                subscription_status: "trialing"
                subscription_plan  : ($metadata|get:"plan")
                trial_ends_at      : ($event_data.subscription|get:"trial_end" * 1000)
              }
            } as $new_tenant

            var.update $tenant {
              value = $new_tenant
            }

            // Link user to tenant as admin
            db.add tenant_user {
              data = {
                created_at: "now"
                tenant_id : $new_tenant.id
                user_id   : $user.id
                role      : "admin"
              }
            } as $tenant_user_link

            // Update user with tenant_id
            db.edit user {
              field_name = "id"
              field_value = $user.id
              data = {
                tenant_id: $new_tenant.id
              }
            } as $updated_user
          }
        }

        // ----------------------------------------
        // Create Subscription Record
        // ----------------------------------------
        conditional {
          if ($user != null && $event_data.subscription != null) {
            db.add subscription {
              data = {
                created_at            : "now"
                user_id               : $user.id
                tenant_id             : ($tenant|get:"id")
                stripe_subscription_id: $event_data.subscription
                stripe_customer_id    : $event_data.customer
                plan_id               : ($metadata|get:"plan")
                status                : "trialing"
                current_period_start  : "now"
                trial_end             : ($event_data.subscription|get:"trial_end" * 1000)
              }
            } as $new_subscription

            // Update session log with user_id
            db.edit session {
              field_name = "id"
              field_value = $session_log.id
              data = {
                user_id  : $user.id
                tenant_id: ($tenant|get:"id")
              }
            } as $updated_session
          }
        }
      }

      // ============================================
      // Event: customer.subscription.updated
      // ============================================
      elseif ($event_type == "customer.subscription.updated") {
        // Update subscription status
        db.edit subscription {
          field_name = "stripe_subscription_id"
          field_value = $event_data.id
          data = {
            status              : $event_data.status
            current_period_end  : ($event_data.current_period_end * 1000)
          }
        } as $updated_subscription

        // If trial ended and now active, update tenant
        conditional {
          if ($event_data.status == "active") {
            db.edit tenant {
              field_name = "stripe_customer_id"
              field_value = $event_data.customer
              data = {
                subscription_status: "active"
              }
            } as $activated_tenant
          }
        }

        // If subscription became past_due or canceled
        conditional {
          if ($event_data.status == "past_due" || $event_data.status == "canceled") {
            db.edit tenant {
              field_name = "stripe_customer_id"
              field_value = $event_data.customer
              data = {
                subscription_status: $event_data.status
              }
            } as $status_updated_tenant
          }
        }
      }

      // ============================================
      // Event: customer.subscription.deleted
      // ============================================
      elseif ($event_type == "customer.subscription.deleted") {
        // Mark subscription as canceled
        db.edit subscription {
          field_name = "stripe_subscription_id"
          field_value = $event_data.id
          data = {
            status      : "canceled"
            cancelled_at: "now"
          }
        } as $canceled_subscription

        // Update tenant status
        db.edit tenant {
          field_name = "stripe_customer_id"
          field_value = $event_data.customer
          data = {
            subscription_status: "canceled"
          }
        } as $canceled_tenant
      }

      // ============================================
      // Event: invoice.payment_failed
      // ============================================
      elseif ($event_type == "invoice.payment_failed") {
        // Update tenant to past_due
        db.edit tenant {
          field_name = "stripe_customer_id"
          field_value = $event_data.customer
          data = {
            subscription_status: "past_due"
          }
        } as $past_due_tenant

        // TODO: Send payment failed email
        // function.run send_payment_failed_email {
        //   customer_id: $event_data.customer
        // }
      }

      // ============================================
      // Event: invoice.payment_succeeded
      // ============================================
      elseif ($event_type == "invoice.payment_succeeded") {
        // Update tenant to active (if not already)
        db.edit tenant {
          field_name = "stripe_customer_id"
          field_value = $event_data.customer
          data = {
            subscription_status: "active"
          }
        } as $active_tenant

        // TODO: Send payment receipt email
        // function.run send_payment_receipt {
        //   customer_id: $event_data.customer
        //   invoice_id: $event_data.id
        // }
      }
    }
  }

  response = {received: true}
}
