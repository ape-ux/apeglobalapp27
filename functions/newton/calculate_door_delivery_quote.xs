// Calculate door delivery quote including IPI and terminal fees
// Wrapper around door_delivery/calculate_ipi_costs with local pickup detection
function "newton/calculate_door_delivery_quote" {
  input {
    text gateway filters=trim
    text destination_zip filters=trim
    text destination_city? filters=trim
    text destination_state? filters=trim
    decimal cbm?=1
    decimal weight_kg?=500
    int stg_facility_id?
    decimal distance_from_cfs_miles?=0
    int estimated_storage_days?=3
  }

  stack {
    // Validate inputs
    precondition ($input.gateway != null && ($input.gateway|strlen) > 0) {
      error_type = "inputerror"
      error = {
        code: "MISSING_GATEWAY",
        message: "Gateway is required"
      }
    }

    precondition ($input.destination_zip != null && ($input.destination_zip|strlen) > 0) {
      error_type = "inputerror"
      error = {
        code: "MISSING_DESTINATION_ZIP",
        message: "Destination ZIP is required"
      }
    }

    precondition ($input.cbm != null && $input.cbm > 0) {
      error_type = "inputerror"
      error = {
        code: "INVALID_CBM",
        message: "CBM must be greater than 0"
      }
    }

    precondition ($input.weight_kg != null && $input.weight_kg > 0) {
      error_type = "inputerror"
      error = {
        code: "INVALID_WEIGHT",
        message: "Weight must be greater than 0"
      }
    }

    // Set storage days default
    var $storage_days {
      value = 3
    }

    conditional {
      if ($input.estimated_storage_days != null && $input.estimated_storage_days > 0) {
        var.update $storage_days {
          value = $input.estimated_storage_days
        }
      }
    }

    // Determine if local pickup (within 50 miles of CFS)
    var $is_local_pickup {
      value = false
    }

    var $distance_miles {
      value = $input.distance_from_cfs_miles
    }

    conditional {
      if ($distance_miles == null) {
        var.update $distance_miles {
          value = 0
        }
      }
    }

    conditional {
      if ($distance_miles <= 50) {
        var.update $is_local_pickup {
          value = true
        }
      }
    }

    // Calculate IPI costs using existing function
    function.run "door_delivery/calculate_ipi_costs" {
      input = {
        port: $input.gateway,
        destination_zip: $input.destination_zip,
        destination_city: $input.destination_city,
        destination_state: $input.destination_state,
        cbm: $input.cbm,
        weight_kg: $input.weight_kg,
        stg_facility_id: $input.stg_facility_id,
        estimated_storage_days: $storage_days
      }
    } as $ipi

    // Extract totals safely
    var $ipi_data {
      value = $ipi|get:"ipi":{}
    }

    var $ipi_total {
      value = $ipi_data|get:"total_ipi":0
    }

    var $terminal_data {
      value = $ipi|get:"terminal_fees":{}
    }

    var $terminal_total {
      value = $terminal_data|get:"total_terminal":0
    }

    // If local pickup, waive IPI charges
    conditional {
      if ($is_local_pickup) {
        var.update $ipi_total {
          value = 0
        }
      }
    }

    var $inland_total {
      value = $ipi_total + $terminal_total
    }
  }

  response = {
    success: true,
    ipi: $ipi.ipi,
    terminal_fees: $ipi.terminal_fees,
    wm_calculation: $ipi.wm_calculation,
    storage_details: $ipi.storage_details,
    is_local_pickup: $is_local_pickup,
    distance_from_cfs_miles: $distance_miles,
    totals: {
      ipi: $ipi_total|round:2,
      terminal: $terminal_total|round:2,
      inland: $inland_total|round:2
    }
  }
}
