// Seed Echo accessorial codes into the database
function "seed/echo_accessorials" {
  input {
    bool dry_run?
  }

  stack {
    var $accessorials {
      value = [
        {code: "LFGT", name: "Liftgate Pickup", description: "Liftgate service at pickup location", category: "pickup", acc_type: "Pickup", requires_equipment: true, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "INSD", name: "Inside Pickup", description: "Inside pickup service - driver enters building", category: "pickup", acc_type: "Pickup", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "APPT", name: "Appointment Pickup", description: "Appointment required for pickup", category: "pickup", acc_type: "Pickup", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: true}
        {code: "RSDP", name: "Residential Pickup", description: "Residential pickup location", category: "pickup", acc_type: "Pickup", requires_equipment: false, is_residential: true, is_hazmat_related: false, requires_appointment: false}
        {code: "CNSP", name: "Construction Site Pickup", description: "Construction site pickup", category: "pickup", acc_type: "Pickup", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "LIMP", name: "Limited Access Pickup", description: "Limited access pickup location", category: "pickup", acc_type: "Pickup", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "LFGD", name: "Liftgate Delivery", description: "Liftgate service at delivery location", category: "delivery", acc_type: "Delivery", requires_equipment: true, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "INDD", name: "Inside Delivery", description: "Inside delivery service - driver enters building", category: "delivery", acc_type: "Delivery", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "APTD", name: "Appointment Delivery", description: "Appointment required for delivery", category: "delivery", acc_type: "Delivery", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: true}
        {code: "RSDD", name: "Residential Delivery", description: "Residential delivery location", category: "delivery", acc_type: "Delivery", requires_equipment: false, is_residential: true, is_hazmat_related: false, requires_appointment: false}
        {code: "CNSD", name: "Construction Site Delivery", description: "Construction site delivery", category: "delivery", acc_type: "Delivery", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "LIMD", name: "Limited Access Delivery", description: "Limited access delivery location", category: "delivery", acc_type: "Delivery", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "NTFD", name: "Notify Before Delivery", description: "Notify consignee before delivery", category: "delivery", acc_type: "Delivery", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "SORT", name: "Sort & Segregate", description: "Sort and segregate freight", category: "handling", acc_type: "Handling", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "HAND", name: "Hand Unload", description: "Hand unload required", category: "handling", acc_type: "Handling", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "PROT", name: "Protect From Freezing", description: "Protect freight from freezing", category: "special", acc_type: "Special", requires_equipment: true, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "HAZM", name: "Hazmat", description: "Hazardous materials handling", category: "special", acc_type: "Special", requires_equipment: false, is_residential: false, is_hazmat_related: true, requires_appointment: false}
        {code: "GUAR", name: "Guaranteed Service", description: "Guaranteed delivery service", category: "service", acc_type: "Other", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "EXPO", name: "Expedited Service", description: "Expedited shipping service", category: "service", acc_type: "Other", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: false}
        {code: "TEAM", name: "Team Drivers", description: "Team driver service for faster delivery", category: "service", acc_type: "Other", requires_equipment: false, is_residential: false, is_hazmat_related: false, requires_appointment: false}
      ]
    }
  
    var $inserted_count {
      value = 0
    }
  
    foreach ($accessorials) {
      each as $acc {
        conditional {
          if ($input.dry_run == false) {
            db.add accessorial {
              data = {
                created_at          : "now"
                updated_at          : "now"
                code                : $acc.code
                name                : $acc.name
                description         : $acc.description
                category            : $acc.category
                type                : $acc.acc_type
                provider            : "ECHO"
                base_charge         : 0
                percentage_charge   : 0
                per_unit_charge     : 0
                unit_type           : "flat"
                requires_appointment: $acc.requires_appointment
                requires_equipment  : $acc.requires_equipment
                is_hazmat_related   : $acc.is_hazmat_related
                is_residential      : $acc.is_residential
                is_active           : true
              }
            }
          }
        }
      
        math.add $inserted_count {
          value = 1
        }
      }
    }
  }

  response = {
    success: true
    message: "Accessorials seeded successfully"
    count  : $inserted_count
    dry_run: $input.dry_run
  }
}