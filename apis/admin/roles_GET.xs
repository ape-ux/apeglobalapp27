// GET /admin/roles - List all roles with pagination and search
query "roles" verb=GET {
  description = "Returns a paginated list of all roles. Requires super_admin authentication."
  auth = "user"

  input {
    int page?=1 filters=min:1 {
      description = "Page number for pagination"
    }

    int per_page?=25 filters=min:1|max:100 {
      description = "Number of items per page (max 100)"
    }

    text search? filters=trim {
      description = "Search term for filtering by role name"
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

    // Query roles with optional search
    db.query "roles" {
      description = "Fetch roles with optional search filter"
      where = $db.roles.name includes? $input.search
      sort = {roles.name: "asc"}
      return = {
        type: "list"
        paging: {
          page: $input.page
          per_page: $input.per_page
          totals: true
        }
      }
    } as $roles_result

    // Get user counts for each role
    var $enriched_roles {
      value = []
    }

    foreach ($roles_result.items) {
      each as $role {
        db.query "user" {
          where = $db.user.user_role == $role.name
          return = {type: "count"}
        } as $user_count

        var $enriched_role {
          value = $role|set:"user_count":$user_count
        }

        array.push $enriched_roles {
          value = $enriched_role
        }
      }
    }
  }

  response = {
    roles: $enriched_roles
    pagination: {
      page: $roles_result.curPage
      per_page: $roles_result.perPage
      total: $roles_result.itemsTotal
      total_pages: (($roles_result.itemsTotal / $input.per_page)|ceil)
    }
  }

  history = 100
}
