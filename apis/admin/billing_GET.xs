// GET /admin/billing - Get billing information and usage
query "billing" verb=GET {
  description = "Returns billing information, subscription status, and usage metrics. Requires super_admin authentication."
  auth = "user"

  input {
    int tenant_id? {
      description = "Optional tenant ID for tenant-specific billing"
    }

    text period?=month {
      description = "Billing period: month, quarter, year"
    }
  }

  stack {
    // Verify user is super_admin
    db.get "user" {
      field_name = "id"
      field_value = $auth.id
    } as $current_user

    precondition ($current_user.user_type == "super_admin") {
      error_type = "accessdenied"
      error = "Access denied. Super admin privileges required."
    }

    // Calculate date ranges
    var $now {
      value = now
    }

    var $period_start {
      value = now
    }

    switch ($input.period) {
      case ("month") {
        var.update $period_start {
          value = $now|transform_timestamp:"first day of this month":"UTC"
        }
      } break

      case ("quarter") {
        var.update $period_start {
          value = $now|transform_timestamp:"-90 days":"UTC"
        }
      } break

      case ("year") {
        var.update $period_start {
          value = $now|transform_timestamp:"first day of January":"UTC"
        }
      } break

      default {
        var.update $period_start {
          value = $now|transform_timestamp:"first day of this month":"UTC"
        }
      }
    }

    // Get subscription data for tenant or all
    conditional {
      if ($input.tenant_id != null) {
        db.query "subscriptions" {
          where = $db.subscriptions.tenant_id == $input.tenant_id
          return = {type: "list"}
        } as $subscriptions
      }

      else {
        db.query "subscriptions" {
          where = $db.subscriptions.status == "active"
          return = {type: "list"}
        } as $subscriptions
      }
    }

    // Calculate total MRR (Monthly Recurring Revenue)
    var $total_mrr {
      value = 0
    }

    foreach ($subscriptions) {
      each as $sub {
        math.add $total_mrr {
          value = ($sub.monthly_amount|first_notnull:0)
        }
      }
    }

    // Get payment transactions this period
    db.query "billing_transactions" {
      where = $db.billing_transactions.created_at >= $period_start && $db.billing_transactions.tenant_id ==? $input.tenant_id
      return = {type: "list"}
    } as $transactions

    // Calculate revenue this period
    var $period_revenue {
      value = 0
    }

    var $successful_transactions {
      value = 0
    }

    var $failed_transactions {
      value = 0
    }

    foreach ($transactions) {
      each as $tx {
        conditional {
          if ($tx.status == "completed") {
            math.add $period_revenue {
              value = ($tx.amount|first_notnull:0)
            }

            math.add $successful_transactions {
              value = 1
            }
          }

          elseif ($tx.status == "failed") {
            math.add $failed_transactions {
              value = 1
            }
          }
        }
      }
    }

    // Get usage metrics for billing
    db.query "api_usage_logs" {
      where = $db.api_usage_logs.created_at >= $period_start && $db.api_usage_logs.tenant_id ==? $input.tenant_id
      return = {type: "count"}
    } as $api_calls

    db.query "quotes" {
      where = $db.quotes.created_at >= $period_start && $db.quotes.tenant_id ==? $input.tenant_id
      return = {type: "count"}
    } as $quotes_generated

    db.query "shipments" {
      where = $db.shipments.created_at >= $period_start && $db.shipments.tenant_id ==? $input.tenant_id
      return = {type: "count"}
    } as $shipments_created

    // Get tenant breakdown by plan
    db.query "subscriptions" {
      where = $db.subscriptions.status == "active"
      return = {type: "list"}
    } as $active_subs

    var $plan_breakdown {
      value = {}
    }

    foreach ($active_subs) {
      each as $sub {
        var $plan_name {
          value = $sub.plan_name|first_notnull:"unknown"
        }

        var $current_count {
          value = $plan_breakdown|get:$plan_name:0
        }

        var.update $plan_breakdown {
          value = $plan_breakdown|set:$plan_name:($current_count + 1)
        }
      }
    }

    // Get outstanding invoices
    db.query "invoices" {
      where = $db.invoices.status == "pending" && $db.invoices.tenant_id ==? $input.tenant_id
      return = {type: "list"}
    } as $pending_invoices

    var $outstanding_amount {
      value = 0
    }

    foreach ($pending_invoices) {
      each as $inv {
        math.add $outstanding_amount {
          value = ($inv.amount|first_notnull:0)
        }
      }
    }

    // Build billing response
    var $billing_data {
      value = {
        period: $input.period
        period_start: $period_start
        period_end: $now
        revenue: {
          mrr: $total_mrr
          arr: ($total_mrr * 12)
          period_revenue: $period_revenue
          outstanding: $outstanding_amount
        }
        transactions: {
          total: ($transactions|count)
          successful: $successful_transactions
          failed: $failed_transactions
          success_rate: (($transactions|count) > 0) ? ((($successful_transactions / ($transactions|count)) * 100)|round:2) : 0
        }
        subscriptions: {
          total_active: ($active_subs|count)
          plan_breakdown: $plan_breakdown
        }
        usage: {
          api_calls: $api_calls
          quotes_generated: $quotes_generated
          shipments_created: $shipments_created
        }
        pending_invoices: ($pending_invoices|count)
        generated_at: now
      }
    }
  }

  response = $billing_data

  history = 100
}
