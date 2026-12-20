// Seeds system role records into the role table for role-based access control
function "seed/seed_roles" {
  input {
    bool dry_run?
    int tenant_id?
    bool clear_existing?
  }

  stack {
    var $master_admin_permissions {
      value = [
        "shipments.create"
        "shipments.read"
        "shipments.update"
        "shipments.delete"
        "shipments.list"
        "shipments.export"
        "shipments.approve"
        "quotes.create"
        "quotes.read"
        "quotes.update"
        "quotes.delete"
        "quotes.list"
        "quotes.export"
        "quotes.approve"
        "documents.create"
        "documents.read"
        "documents.update"
        "documents.delete"
        "documents.list"
        "documents.export"
        "users.create"
        "users.read"
        "users.update"
        "users.delete"
        "users.list"
        "users.manage"
        "settings.read"
        "settings.update"
        "settings.manage"
        "reports.read"
        "reports.list"
        "reports.export"
        "billing.read"
        "billing.update"
        "billing.manage"
        "admin.manage"
        "integrations.read"
        "integrations.update"
        "integrations.manage"
        "tenants.read"
        "tenants.update"
        "tenants.manage"
        "workflows.read"
        "workflows.create"
        "workflows.update"
        "workflows.delete"
        "workflows.manage"
      ]
    }
  
    var $admin_permissions {
      value = [
        "shipments.create"
        "shipments.read"
        "shipments.update"
        "shipments.delete"
        "shipments.list"
        "shipments.export"
        "quotes.create"
        "quotes.read"
        "quotes.update"
        "quotes.delete"
        "quotes.list"
        "quotes.export"
        "documents.create"
        "documents.read"
        "documents.update"
        "documents.delete"
        "documents.list"
        "users.create"
        "users.read"
        "users.update"
        "users.list"
        "settings.read"
        "settings.update"
        "reports.read"
        "reports.list"
        "reports.export"
        "integrations.read"
        "integrations.update"
        "workflows.read"
        "workflows.create"
        "workflows.update"
      ]
    }
  
    var $manager_permissions {
      value = [
        "shipments.create"
        "shipments.read"
        "shipments.update"
        "shipments.list"
        "shipments.export"
        "quotes.create"
        "quotes.read"
        "quotes.update"
        "quotes.list"
        "quotes.export"
        "documents.create"
        "documents.read"
        "documents.update"
        "documents.list"
        "reports.read"
        "reports.list"
        "reports.export"
        "workflows.read"
      ]
    }
  
    var $agent_permissions {
      value = [
        "shipments.create"
        "shipments.read"
        "shipments.update"
        "shipments.list"
        "quotes.create"
        "quotes.read"
        "quotes.update"
        "quotes.list"
        "documents.create"
        "documents.read"
        "documents.list"
      ]
    }
  
    var $viewer_permissions {
      value = [
        "shipments.read"
        "shipments.list"
        "quotes.read"
        "quotes.list"
        "documents.read"
        "documents.list"
        "reports.read"
      ]
    }
  
    var $roles {
      value = [
        {name: "Master Admin", description: "Full access to all features", is_system: true, permissions_ref: "master_admin"}
        {name: "Admin", description: "User management and settings", is_system: true, permissions_ref: "admin"}
        {name: "Manager", description: "Team oversight and reports", is_system: true, permissions_ref: "manager"}
        {name: "Agent", description: "Quotes, bookings, tracking", is_system: true, permissions_ref: "agent"}
        {name: "Viewer", description: "Read-only access", is_system: true, permissions_ref: "viewer"}
      ]
    }
  
    var $inserted_count {
      value = 0
    }
  
    var $skipped_count {
      value = 0
    }
  
    conditional {
      if ($input.clear_existing && $input.dry_run != true) {
        db.query role {
          where = `$db.role.is_system`
          return = {type: "list"}
        } as $existing_roles
      
        foreach ($existing_roles) {
          each as $role {
            db.del role {
              field_name = "id"
              field_value = $role.id
            }
          }
        }
      }
    }
  
    foreach ($roles) {
      each as $role {
        db.query role {
          where = $db.role.name == $role.name
          return = {type: "single"}
        } as $existing_role
      
        conditional {
          if ($existing_role.id != null) {
            var.update $skipped_count {
              value = $skipped_count + 1
            }
          }
        
          else {
            var $role_permissions {
              value = []
            }
          
            conditional {
              if ($role.permissions_ref == "master_admin") {
                var.update $role_permissions {
                  value = $master_admin_permissions
                }
              }
            
              elseif ($role.permissions_ref == "admin") {
                var.update $role_permissions {
                  value = $admin_permissions
                }
              }
            
              elseif ($role.permissions_ref == "manager") {
                var.update $role_permissions {
                  value = $manager_permissions
                }
              }
            
              elseif ($role.permissions_ref == "agent") {
                var.update $role_permissions {
                  value = $agent_permissions
                }
              }
            
              elseif ($role.permissions_ref == "viewer") {
                var.update $role_permissions {
                  value = $viewer_permissions
                }
              }
            }
          
            conditional {
              if ($input.dry_run != true) {
                db.add role {
                  data = {
                    name       : $role.name
                    description: $role.description
                    tenant_id  : $input.tenant_id
                    is_system  : $role.is_system
                    permissions: $role_permissions
                  }
                }
              
                var.update $inserted_count {
                  value = $inserted_count + 1
                }
              }
            
              else {
                var.update $inserted_count {
                  value = $inserted_count + 1
                }
              }
            }
          }
        }
      }
    }
  }

  response = {
    success       : true
    message       : "Roles seeded successfully"
    inserted_count: $inserted_count
    skipped_count : $skipped_count
    total_defined : $roles|count
    dry_run       : $input.dry_run
    tenant_id     : $input.tenant_id
    clear_existing: $input.clear_existing
    role_summary  : ```
      {
        master_admin_permissions: $master_admin_permissions|count
        admin_permissions: $admin_permissions|count
        manager_permissions: $manager_permissions|count
        agent_permissions: $agent_permissions|count
        viewer_permissions: $viewer_permissions|count
      }
      ```
  }
}