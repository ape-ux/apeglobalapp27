// Get the authenticated user's profile with role and tenant information
query "auth/me" verb=GET {
  api_group = "Auth"
  auth = "user"

  input {
  }

  stack {
    // Get user with all profile fields including role and tenant
    db.get user {
      field_name = "id"
      field_value = $auth.id
      output = [
        "id", "eid", "email", "name", "created_at",
        "user_type", "user_role_v2", "is_super_admin", "status",
        "tenant_id", "profile_photo", "job_title", "phone", "department", "timezone"
      ]
    } as $user

    // Get tenant information if user has tenant_id
    var $tenant {
      value = null
    }

    if ($user.tenant_id != null) {
      db.get tenant {
        field_name = "id"
        field_value = $user.tenant_id
        output = ["id", "name", "code", "type", "status", "features"]
      } as $tenant
    }

    // Build response with role and tenant info
    var $userResponse {
      value = {
        id            : $user.eid
        email         : $user.email
        name          : $user.name
        created_at    : $user.created_at
        user_type     : $user.user_type
        user_role     : $user.user_role_v2
        is_super_admin: $user.is_super_admin
        tenant_id     : $user.tenant_id
        profile_photo : $user.profile_photo
        job_title     : $user.job_title
        phone         : $user.phone
        department    : $user.department
        timezone      : $user.timezone
        tenant        : $tenant
      }
    }
  }

  response = $userResponse
}
