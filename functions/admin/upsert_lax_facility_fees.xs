// Upsert LAX facility fees with correct values
// Uses Direct Database Query for INSERT/UPDATE
function "admin/upsert_lax_facility_fees" {
  input {
    bool confirm?=false {
      description = "Set to true to confirm the upsert"
    }
  }

  stack {
    conditional {
      if ($input.confirm != true) {
        return {
          value = {
            success: false,
            error: "Please set confirm=true to execute",
            lax_values: {
              terminal_in_out_per_cbm: 11.00,
              terminal_in_out_per_cwt: 1.38,
              terminal_in_out_min: 52.50,
              terminal_handling_per_cbm: 6.00,
              terminal_handling_per_cwt: 0.75,
              terminal_handling_min: 60.00,
              terminal_handling_max: 250.00,
              fsc_per_cbm: 3.00,
              fsc_per_cwt: 0.38,
              fsc_min: 20.00,
              labor_transport_per_cbm: 13.00,
              facility_fee: 125.00,
              documentation_fee: 10.00,
              daily_storage_rate: 25.00,
              free_time_days: 4
            }
          }
        }
      }
    }

    // Check if LAX exists
    db.query stg_facility_fees {
      where = $db.stg_facility_fees.CODE == "LAX"
      return = {type: "single"}
    } as $existing_lax

    conditional {
      if ($existing_lax != null) {
        // UPDATE existing LAX record
        db.update stg_facility_fees {
          where = $db.stg_facility_fees.CODE == "LAX"
          data = {
            terminal_in_out_per_cbm: 11.00
            terminal_in_out_per_cwt: 1.38
            terminal_in_out_min: 52.50
            terminal_handling_per_cbm: 6.00
            terminal_handling_per_cwt: 0.75
            terminal_handling_min: 60.00
            terminal_handling_max: 250.00
            fsc_per_cbm: 3.00
            fsc_per_cwt: 0.38
            fsc_min: 20.00
            labor_transport_per_cbm: 13.00
            facility_fee: 125.00
            documentation_fee: 10.00
            daily_storage_rate: 25.00
            free_time_days: 4
            hazmat_fee: 0
            overweight_surcharge: 0
            oversize_surcharge: 0
            updated_at: $now
          }
        } as $updated

        var $action {
          value = "UPDATED"
        }
      } else {
        // INSERT new LAX record
        db.insert stg_facility_fees {
          data = {
            CODE: "LAX"
            DESTINATION: "Los Angeles"
            COMPANY_NAME: "Los Angeles CFS"
            terminal_in_out_per_cbm: 11.00
            terminal_in_out_per_cwt: 1.38
            terminal_in_out_min: 52.50
            terminal_handling_per_cbm: 6.00
            terminal_handling_per_cwt: 0.75
            terminal_handling_min: 60.00
            terminal_handling_max: 250.00
            fsc_per_cbm: 3.00
            fsc_per_cwt: 0.38
            fsc_min: 20.00
            labor_transport_per_cbm: 13.00
            facility_fee: 125.00
            documentation_fee: 10.00
            daily_storage_rate: 25.00
            free_time_days: 4
            hazmat_fee: 0
            overweight_surcharge: 0
            oversize_surcharge: 0
          }
        } as $inserted

        var $action {
          value = "INSERTED"
        }
      }
    }

    // Fetch the final record to verify
    db.query stg_facility_fees {
      where = $db.stg_facility_fees.CODE == "LAX"
      return = {type: "single"}
    } as $final_lax
  }

  response = {
    success: true
    action: $action
    message: $action + " LAX facility fees record"
    lax_record: {
      id: $final_lax.id
      CODE: $final_lax.CODE
      terminal_in_out_per_cbm: $final_lax.terminal_in_out_per_cbm
      terminal_in_out_min: $final_lax.terminal_in_out_min
      terminal_handling_min: $final_lax.terminal_handling_min
      fsc_min: $final_lax.fsc_min
      labor_transport_per_cbm: $final_lax.labor_transport_per_cbm
      facility_fee: $final_lax.facility_fee
      documentation_fee: $final_lax.documentation_fee
      free_time_days: $final_lax.free_time_days
    }
  }
}
