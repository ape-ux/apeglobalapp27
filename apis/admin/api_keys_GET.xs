// GET /admin/api_keys - List all API keys with pagination
query "api_keys" verb=GET {
  description = "Returns a paginated list of all API keys. Requires super_admin authentication."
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
      description = "Filter by status (active, revoked)"
    }

    text search? filters=trim {
      description = "Search term for filtering by key name"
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

    // Query API keys with filters
    db.query "api_keys" {
      description = "Fetch API keys with optional filters"
      where = $db.api_keys.tenant_id ==? $input.tenant_id && $db.api_keys.status ==? $input.status && $db.api_keys.name includes? $input.search
      sort = {api_keys.created_at: "desc"}
      return = {
        type: "list"
        paging: {
          page: $input.page
          per_page: $input.per_page
          totals: true
        }
      }
    } as $keys_result

    // Enrich with tenant name
    var $enriched_keys {
      value = []
    }

    foreach ($keys_result.items) {
      each as $key {
        conditional {
          if ($key.tenant_id != null) {
            db.get "tenants" {
              field_name = "id"
              field_value = $key.tenant_id
            } as $tenant

            var $enriched_key {
              value = $key|set:"tenant_name":$tenant.name
            }
          }

          else {
            var $enriched_key {
              value = $key|set:"tenant_name":null
            }
          }
        }

        // Mask the actual key value for security
        var $masked_key {
          value = $enriched_key|set:"key":((($enriched_key.key)|substr:0:8) ~ "..." ~ (($enriched_key.key)|substr:-4:4))
        }

        array.push $enriched_keys {
          value = $masked_key
        }
      }
    }
  }

  response = {
    api_keys: $enriched_keys
    pagination: {
      page: $keys_result.curPage
      per_page: $keys_result.perPage
      total: $keys_result.itemsTotal
      total_pages: (($keys_result.itemsTotal / $input.per_page)|ceil)
    }
  }

  history = 100
}
