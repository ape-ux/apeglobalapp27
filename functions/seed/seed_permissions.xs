// Seeds all permission records into the permission table for role-based access control
function "seed/seed_permissions" {
  input {
    bool dry_run?
    bool clear_existing?
  }

  stack {
    var $permissions {
      value = [
        {code: "shipments.create", name: "Create Shipments", description: "Create new shipments", category: "shipments", resource: "shipments", action: "create"}
        {code: "shipments.read", name: "View Shipments", description: "View shipment details", category: "shipments", resource: "shipments", action: "read"}
        {code: "shipments.update", name: "Update Shipments", description: "Modify shipment data", category: "shipments", resource: "shipments", action: "update"}
        {code: "shipments.delete", name: "Delete Shipments", description: "Remove shipments", category: "shipments", resource: "shipments", action: "delete"}
        {code: "shipments.list", name: "List Shipments", description: "View shipment list", category: "shipments", resource: "shipments", action: "list"}
        {code: "shipments.export", name: "Export Shipments", description: "Export shipment data", category: "shipments", resource: "shipments", action: "export"}
        {code: "shipments.approve", name: "Approve Shipments", description: "Approve shipment requests", category: "shipments", resource: "shipments", action: "approve"}
        {code: "quotes.create", name: "Create Quotes", description: "Create new quotes", category: "quotes", resource: "quotes", action: "create"}
        {code: "quotes.read", name: "View Quotes", description: "View quote details", category: "quotes", resource: "quotes", action: "read"}
        {code: "quotes.update", name: "Update Quotes", description: "Modify quote data", category: "quotes", resource: "quotes", action: "update"}
        {code: "quotes.delete", name: "Delete Quotes", description: "Remove quotes", category: "quotes", resource: "quotes", action: "delete"}
        {code: "quotes.list", name: "List Quotes", description: "View quote list", category: "quotes", resource: "quotes", action: "list"}
        {code: "quotes.export", name: "Export Quotes", description: "Export quote data", category: "quotes", resource: "quotes", action: "export"}
        {code: "quotes.approve", name: "Approve Quotes", description: "Approve quote requests", category: "quotes", resource: "quotes", action: "approve"}
        {code: "documents.create", name: "Create Documents", description: "Upload documents", category: "documents", resource: "documents", action: "create"}
        {code: "documents.read", name: "View Documents", description: "View document details", category: "documents", resource: "documents", action: "read"}
        {code: "documents.update", name: "Update Documents", description: "Modify documents", category: "documents", resource: "documents", action: "update"}
        {code: "documents.delete", name: "Delete Documents", description: "Remove documents", category: "documents", resource: "documents", action: "delete"}
        {code: "documents.list", name: "List Documents", description: "View document list", category: "documents", resource: "documents", action: "list"}
        {code: "documents.export", name: "Export Documents", description: "Download documents", category: "documents", resource: "documents", action: "export"}
        {code: "users.create", name: "Create Users", description: "Invite new users", category: "users", resource: "users", action: "create"}
        {code: "users.read", name: "View Users", description: "View user profiles", category: "users", resource: "users", action: "read"}
        {code: "users.update", name: "Update Users", description: "Modify user data", category: "users", resource: "users", action: "update"}
        {code: "users.delete", name: "Delete Users", description: "Remove users", category: "users", resource: "users", action: "delete"}
        {code: "users.list", name: "List Users", description: "View user list", category: "users", resource: "users", action: "list"}
        {code: "users.manage", name: "Manage Users", description: "Full user management", category: "users", resource: "users", action: "manage"}
        {code: "settings.read", name: "View Settings", description: "View settings", category: "settings", resource: "settings", action: "read"}
        {code: "settings.update", name: "Update Settings", description: "Modify settings", category: "settings", resource: "settings", action: "update"}
        {code: "settings.manage", name: "Manage Settings", description: "Full settings control", category: "settings", resource: "settings", action: "manage"}
        {code: "reports.read", name: "View Reports", description: "View reports", category: "reports", resource: "reports", action: "read"}
        {code: "reports.list", name: "List Reports", description: "List all reports", category: "reports", resource: "reports", action: "list"}
        {code: "reports.export", name: "Export Reports", description: "Export report data", category: "reports", resource: "reports", action: "export"}
        {code: "billing.read", name: "View Billing", description: "View billing info", category: "billing", resource: "billing", action: "read"}
        {code: "billing.update", name: "Update Billing", description: "Update payment methods", category: "billing", resource: "billing", action: "update"}
        {code: "billing.manage", name: "Manage Billing", description: "Full billing control", category: "billing", resource: "billing", action: "manage"}
        {code: "admin.manage", name: "Admin Access", description: "Full admin control", category: "admin", resource: "admin", action: "manage"}
        {code: "integrations.read", name: "View Integrations", description: "View integrations", category: "integrations", resource: "integrations", action: "read"}
        {code: "integrations.update", name: "Update Integrations", description: "Configure integrations", category: "integrations", resource: "integrations", action: "update"}
        {code: "integrations.manage", name: "Manage Integrations", description: "Full integration control", category: "integrations", resource: "integrations", action: "manage"}
        {code: "tenants.read", name: "View Tenants", description: "View tenant details", category: "tenants", resource: "tenants", action: "read"}
        {code: "tenants.update", name: "Update Tenants", description: "Modify tenant data", category: "tenants", resource: "tenants", action: "update"}
        {code: "tenants.manage", name: "Manage Tenants", description: "Full tenant control", category: "tenants", resource: "tenants", action: "manage"}
        {code: "workflows.read", name: "View Workflows", description: "View workflows", category: "workflows", resource: "workflows", action: "read"}
        {code: "workflows.create", name: "Create Workflows", description: "Create new workflows", category: "workflows", resource: "workflows", action: "create"}
        {code: "workflows.update", name: "Update Workflows", description: "Modify workflows", category: "workflows", resource: "workflows", action: "update"}
        {code: "workflows.delete", name: "Delete Workflows", description: "Remove workflows", category: "workflows", resource: "workflows", action: "delete"}
        {code: "workflows.manage", name: "Manage Workflows", description: "Full workflow control", category: "workflows", resource: "workflows", action: "manage"}
      ]
    }
  
    var $inserted_count {
      value = 0
    }
  
    var $skipped_count {
      value = 0
    }
  
    var $errors {
      value = []
    }
  
    conditional {
      if ($input.clear_existing) {
        conditional {
          if ($input.dry_run != true) {
            db.query permission {
              return = {type: "list"}
            } as $existing
          
            foreach ($existing) {
              each as $perm {
                db.del permission {
                  field_name = "id"
                  field_value = $perm.id
                }
              }
            }
          }
        }
      }
    }
  
    foreach ($permissions) {
      each as $perm {
        db.query permission {
          where = $db.permission.code == $perm.code
          return = {type: "single"}
        } as $existing_perm
      
        conditional {
          if ($existing_perm.id != null) {
            math.add $skipped_count {
              value = 1
            }
          }
        
          else {
            conditional {
              if ($input.dry_run != true) {
                db.add permission {
                  data = {
                    code       : $perm.code
                    name       : $perm.name
                    description: $perm.description
                    category   : $perm.category
                    resource   : $perm.resource
                    action     : $perm.action
                  }
                }
              
                math.add $inserted_count {
                  value = 1
                }
              }
            
              else {
                math.add $inserted_count {
                  value = 1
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
    message       : "Permissions seeded successfully"
    inserted_count: $inserted_count
    skipped_count : $skipped_count
    total_defined : $permissions.length
    dry_run       : $input.dry_run
    clear_existing: $input.clear_existing
  }
}