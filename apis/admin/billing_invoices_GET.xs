// GET /admin/billing/invoices - List invoices with filtering
query "billing/invoices" verb=GET {
  description = "Returns a paginated list of invoices. Requires super_admin authentication."
  auth = "user"

  input {
    int page?=1 filters=min:1 {
      description = "Page number for pagination"
    }

    int per_page?=25 filters=min:1|max:100 {
      description = "Number of items per page (max 100)"
    }

    int tenant_id? {
      description = "Filter by tenant ID"
    }

    text status? filters=trim {
      description = "Filter by status (pending, paid, overdue, cancelled)"
    }

    text start_date? {
      description = "Filter by start date (ISO format)"
    }

    text end_date? {
      description = "Filter by end date (ISO format)"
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

    // Query invoices with filters
    db.query "invoices" {
      description = "Fetch invoices with optional filters"
      where = $db.invoices.tenant_id ==? $input.tenant_id && $db.invoices.status ==? $input.status && $db.invoices.created_at >=? $input.start_date && $db.invoices.created_at <=? $input.end_date
      sort = {invoices.created_at: "desc"}
      return = {
        type: "list"
        paging: {
          page: $input.page
          per_page: $input.per_page
          totals: true
        }
      }
    } as $invoices_result

    // Enrich with tenant name
    var $enriched_invoices {
      value = []
    }

    foreach ($invoices_result.items) {
      each as $invoice {
        conditional {
          if ($invoice.tenant_id != null) {
            db.get "tenants" {
              field_name = "id"
              field_value = $invoice.tenant_id
            } as $tenant

            var $enriched_invoice {
              value = $invoice|set:"tenant_name":$tenant.name
            }
          }

          else {
            var $enriched_invoice {
              value = $invoice|set:"tenant_name":"N/A"
            }
          }
        }

        array.push $enriched_invoices {
          value = $enriched_invoice
        }
      }
    }

    // Calculate summary stats
    var $total_amount {
      value = 0
    }

    var $paid_amount {
      value = 0
    }

    foreach ($invoices_result.items) {
      each as $inv {
        math.add $total_amount {
          value = ($inv.amount|first_notnull:0)
        }

        conditional {
          if ($inv.status == "paid") {
            math.add $paid_amount {
              value = ($inv.amount|first_notnull:0)
            }
          }
        }
      }
    }
  }

  response = {
    invoices: $enriched_invoices
    pagination: {
      page: $invoices_result.curPage
      per_page: $invoices_result.perPage
      total: $invoices_result.itemsTotal
      total_pages: (($invoices_result.itemsTotal / $input.per_page)|ceil)
    }
    summary: {
      total_amount: $total_amount
      paid_amount: $paid_amount
      pending_amount: ($total_amount - $paid_amount)
    }
  }

  history = 100
}
