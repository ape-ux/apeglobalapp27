// Seeds complete RBAC system - permissions first, then roles. Run this to set up the entire access control system.
function "seed/seed_rbac" {
  input {
    bool dry_run?
    int tenant_id?
    bool clear_existing?
  }

  stack {
    function.run "seed/seed_permissions" {
      input = {
        dry_run       : $input.dry_run
        clear_existing: $input.clear_existing
      }
    } as $permissions_result
  
    function.run "seed/seed_roles" {
      input = {
        dry_run       : $input.dry_run
        tenant_id     : $input.tenant_id
        clear_existing: $input.clear_existing
      }
    } as $roles_result
  }

  response = {
    success    : $permissions_result.success && $roles_result.success
    message    : "RBAC system seeded successfully"
    dry_run    : $input.dry_run
    tenant_id  : $input.tenant_id
    permissions: $permissions_result
    roles      : $roles_result
  }
}