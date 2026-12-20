// Calculate IPI costs with UPDATED STG facility fees structure
// Uses new numeric columns: window_fee, handling_fee, documentation_fee, etc.
function "door_delivery/calculate_ipi_costs" {
  input {
    text port filters=trim
    text destination_zip filters=trim
    text destination_city? filters=trim
    text destination_state? filters=trim
    decimal cbm?=1
    decimal weight_kg?=500
    decimal weight_lbs?
    int stg_facility_id?
    int estimated_storage_days?=3
    decimal destination_distance_miles?
  }

  stack {
    var $weight_in_lbs {
      value = $input.weight_lbs
    }
  
    conditional {
      if ($weight_in_lbs == null || $weight_in_lbs == 0) {
        var.update $weight_in_lbs {
          value = $input.weight_kg * 2.20462
        }
      }
    }
  
    var $weight_cbm_equivalent {
      value = $weight_in_lbs / 800
    }
  
    var $chargeable_units {
      value = $input.cbm
    }
  
    var $charge_basis {
      value = "CBM"
    }
  
    conditional {
      if ($weight_cbm_equivalent > $input.cbm) {
        var.update $chargeable_units {
          value = $weight_cbm_equivalent
        }
      
        var.update $charge_basis {
          value = "WEIGHT"
        }
      }
    }
  
    var $is_local_pickup {
      value = false
    }
  
    var $ipi_note {
      value = null
    }
  
    var $distance_value {
      value = $input.destination_distance_miles ?: 0
    }
  
    conditional {
      if ($input.destination_distance_miles != null) {
        conditional {
          if ($distance_value <= 50) {
            var.update $is_local_pickup {
              value = true
            }
          
            var.update $ipi_note {
              value = "Local CFS pickup (within 50 miles) - IPI waived"
            }
          }
        }
      }
    }
  
    var $ipi_rate {
      value = 0
    }
  
    var $ipi_gateway {
      value = $input.port
    }
  
    var $ipi_surcharge {
      value = 0
    }
  
    var $ipi_surcharge_applied {
      value = false
    }
  
    var $ipi_record_found {
      value = false
    }
  
    var $dest_search {
      value = $input.destination_zip
    }
  
    conditional {
      if ($input.destination_city != null && (($input.destination_city|strlen) > 0)) {
        var.update $dest_search {
          value = $input.destination_city
        }
      }
    }
  
    conditional {
      if ($is_local_pickup == false) {
        db.query ipi_rates {
          where = $db.ipi_rates.destination includes $dest_search
          return = {type: "list"}
        } as $ipi_list
      
        conditional {
          if (($ipi_list|count) > 0) {
            var.update $ipi_record_found {
              value = true
            }
          
            var.update $ipi_gateway {
              value = $ipi_list[0].gateway ?: $input.port
            }
          
            var.update $ipi_rate {
              value = $ipi_list[0].ipi_rate ?: 0
            }
          
            conditional {
              if ($input.cbm > 20 || $weight_in_lbs > 20000) {
                var.update $ipi_surcharge_applied {
                  value = true
                }
              
                var.update $ipi_surcharge {
                  value = $ipi_list[0].surcharge_20_20 ?: 0
                }
              }
            }
          }
        }
      
        conditional {
          if ($ipi_record_found == false && $input.destination_state != null) {
            db.query ipi_rates {
              where = $db.ipi_rates.destination includes $input.destination_state
              return = {type: "list"}
            } as $ipi_state_list
          
            conditional {
              if (($ipi_state_list|count) > 0) {
                var.update $ipi_record_found {
                  value = true
                }
              
                var.update $ipi_gateway {
                  value = $ipi_state_list[0].gateway ?: $input.port
                }
              
                var.update $ipi_rate {
                  value = $ipi_state_list[0].ipi_rate ?: 0
                }
              
                conditional {
                  if ($input.cbm > 20 || $weight_in_lbs > 20000) {
                    var.update $ipi_surcharge_applied {
                      value = true
                    }
                  
                    var.update $ipi_surcharge {
                      value = $ipi_state_list[0].surcharge_20_20 ?: 0
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  
    var $ipi_cost {
      value = ($ipi_rate * $chargeable_units) + $ipi_surcharge
    }
  
    // DEFAULT VALUES (fallback if no facility found)
    var $window_fee {
      value = 125
    }
  
    var $handling_fee {
      value = 125
    }
  
    var $documentation_fee {
      value = 75
    }
  
    var $drayage_fee {
      value = 0
    }
  
    var $exam_fee {
      value = 0
    }
  
    var $chassis_fee {
      value = 0
    }
  
    var $daily_storage_rate {
      value = 25
    }
  
    var $free_time_days {
      value = 3
    }
  
    // LOAD FROM DATABASE - Use NEW numeric columns
    conditional {
      if ($input.stg_facility_id != null && $input.stg_facility_id > 0) {
        db.query stg_facility_fees {
          where = $db.stg_facility_fees.id == $input.stg_facility_id
          return = {type: "single"}
        } as $facility_fees
      
        conditional {
          if ($facility_fees != null) {
            var.update $window_fee {
              value = $facility_fees.window_fee ?: 125
            }
          
            var.update $handling_fee {
              value = $facility_fees.handling_fee ?: 125
            }
          
            var.update $documentation_fee {
              value = $facility_fees.documentation_fee ?: 75
            }
          
            var.update $drayage_fee {
              value = $facility_fees.drayage_fee ?: 0
            }
          
            var.update $exam_fee {
              value = $facility_fees.exam_fee ?: 0
            }
          
            var.update $chassis_fee {
              value = $facility_fees.chassis_fee ?: 0
            }
          
            var.update $daily_storage_rate {
              value = $facility_fees.daily_storage_rate ?: 25
            }
          
            var.update $free_time_days {
              value = $facility_fees.free_time_days ?: 3
            }
          }
        }
      }
    }
  
    conditional {
      if ($input.stg_facility_id == null || $input.stg_facility_id == 0) {
        db.query stg_facility_fees {
          where = $db.stg_facility_fees.CODE == $input.port
          return = {type: "single"}
        } as $port_fees
      
        conditional {
          if ($port_fees != null) {
            var.update $window_fee {
              value = $port_fees.window_fee ?: 125
            }
          
            var.update $handling_fee {
              value = $port_fees.handling_fee ?: 125
            }
          
            var.update $documentation_fee {
              value = $port_fees.documentation_fee ?: 75
            }
          
            var.update $drayage_fee {
              value = $port_fees.drayage_fee ?: 0
            }
          
            var.update $exam_fee {
              value = $port_fees.exam_fee ?: 0
            }
          
            var.update $chassis_fee {
              value = $port_fees.chassis_fee ?: 0
            }
          
            var.update $daily_storage_rate {
              value = $port_fees.daily_storage_rate ?: 25
            }
          
            var.update $free_time_days {
              value = $port_fees.free_time_days ?: 3
            }
          }
        }
      }
    }
  
    var $billable_storage_days {
      value = $input.estimated_storage_days - $free_time_days
    }
  
    conditional {
      if ($billable_storage_days < 0) {
        var.update $billable_storage_days {
          value = 0
        }
      }
    }
  
    var $storage_fee {
      value = $billable_storage_days * $daily_storage_rate
    }
  
    var $total_terminal_fees {
      value = $window_fee + $handling_fee + $storage_fee + $documentation_fee + $drayage_fee + $exam_fee + $chassis_fee
    }
  
    var $total_cost {
      value = $ipi_cost + $total_terminal_fees
    }
  }

  response = {
    success                : true
    is_local_pickup        : $is_local_pickup
    distance_from_cfs_miles: $distance_value
    wm_calculation         : ```
      {
        rule                 : "1 CBM = 800 lbs",
        actual_cbm           : $input.cbm|round:3,
        weight_lbs           : $weight_in_lbs|round:2,
        weight_cbm_equivalent: $weight_cbm_equivalent|round:3,
        chargeable_units     : $chargeable_units|round:3,
        charge_basis         : $charge_basis
      }
      ```
    ipi                    : ```
      {
        rate_found      : $ipi_record_found,
        gateway         : $ipi_gateway,
        rate_per_wm     : $ipi_rate|round:2,
        surcharge_applied: $ipi_surcharge_applied,
        surcharge_amount: $ipi_surcharge|round:2,
        total_ipi       : $ipi_cost|round:2,
        note            : $ipi_note
      }
      ```
    terminal_fees          : ```
      {
        window_fee       : $window_fee|round:2,
        handling_fee     : $handling_fee|round:2,
        storage_fee      : $storage_fee|round:2,
        documentation_fee: $documentation_fee|round:2,
        drayage_fee      : $drayage_fee|round:2,
        exam_fee         : $exam_fee|round:2,
        chassis_fee      : $chassis_fee|round:2,
        total_terminal   : $total_terminal_fees|round:2
      }
      ```
    storage_details        : ```
      {
        free_time_days : $free_time_days,
        estimated_days : $input.estimated_storage_days,
        billable_days  : $billable_storage_days,
        daily_rate     : $daily_storage_rate
      }
      ```
    total_cost             : $total_cost|round:2
    port                   : $input.port
    destination            : $dest_search
  }
}