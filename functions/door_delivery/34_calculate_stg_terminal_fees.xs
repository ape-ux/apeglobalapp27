// STG Terminal Fee Calculator
// Calculates handling, documentation, drayage, chassis, exam, storage based on stg_facility_fees (79)
// W/M reference: 1 CBM = 800 lbs
function "door_delivery/calculate_stg_terminal_fees" {
  input {
    text port filters=trim
    int stg_facility_id?
    decimal cbm?=1
    decimal weight_kg?=500
    decimal weight_lbs?
    int estimated_storage_days?=3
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
  
    var $weight_cbm_equiv {
      value = $weight_in_lbs / 800
    }
  
    var $chargeable_wm {
      value = $input.cbm
    }
  
    var $charge_basis {
      value = "CBM"
    }
  
    conditional {
      if ($weight_cbm_equiv > $input.cbm) {
        var.update $chargeable_wm {
          value = $weight_cbm_equiv
        }
      
        var.update $charge_basis {
          value = "WEIGHT"
        }
      }
    }
  
    var $handling_fee {
      value = 125
    }
  
    var $daily_storage_rate {
      value = 25
    }
  
    var $free_time_days {
      value = 3
    }
  
    var $documentation_fee {
      value = 75
    }
  
    var $drayage_fee {
      value = 350
    }
  
    var $exam_fee {
      value = 0
    }
  
    var $chassis_fee {
      value = 0
    }
  
    conditional {
      if ($input.stg_facility_id != null && $input.stg_facility_id > 0) {
        db.query stg_facility_fees {
          where = $db.stg_facility_fees.id == $input.stg_facility_id
          return = {type: "single"}
        } as $facility_fees
      
        conditional {
          if ($facility_fees != null) {
            var.update $handling_fee {
              value = $facility_fees.handling_fee ?: $handling_fee
            }
          
            var.update $daily_storage_rate {
              value = $facility_fees.daily_storage_rate ?: $daily_storage_rate
            }
          
            var.update $free_time_days {
              value = $facility_fees.free_time_days ?: $free_time_days
            }
          
            var.update $documentation_fee {
              value = $facility_fees.documentation_fee ?: $documentation_fee
            }
          
            var.update $drayage_fee {
              value = $facility_fees.drayage_fee ?: $drayage_fee
            }
          
            var.update $exam_fee {
              value = $facility_fees.exam_fee ?: $exam_fee
            }
          
            var.update $chassis_fee {
              value = $facility_fees.chassis_fee ?: $chassis_fee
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
            var.update $handling_fee {
              value = $port_fees.handling_fee ?: $handling_fee
            }
          
            var.update $daily_storage_rate {
              value = $port_fees.daily_storage_rate ?: $daily_storage_rate
            }
          
            var.update $free_time_days {
              value = $port_fees.free_time_days ?: $free_time_days
            }
          
            var.update $documentation_fee {
              value = $port_fees.documentation_fee ?: $documentation_fee
            }
          
            var.update $drayage_fee {
              value = $port_fees.drayage_fee ?: $drayage_fee
            }
          
            var.update $exam_fee {
              value = $port_fees.exam_fee ?: $exam_fee
            }
          
            var.update $chassis_fee {
              value = $port_fees.chassis_fee ?: $chassis_fee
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
      value = $handling_fee + $documentation_fee + $drayage_fee + $exam_fee + $chassis_fee + $storage_fee
    }
  }

  response = {
    success      : true
    wm_reference : ```
      {
        rule: "1 CBM = 800 lbs"
        actual_cbm: $input.cbm|round:3
        weight_lbs: $weight_in_lbs|round:2
        weight_cbm_equiv: $weight_cbm_equiv|round:3
        chargeable_wm: $chargeable_wm|round:3
        charge_basis: $charge_basis
      }
      ```
    terminal_fees: ```
      {
        handling_fee: $handling_fee|round:2
        documentation_fee: $documentation_fee|round:2
        drayage_fee: $drayage_fee|round:2
        exam_fee: $exam_fee|round:2
        chassis_fee: $chassis_fee|round:2
        storage_fee: $storage_fee|round:2
        daily_storage_rate: $daily_storage_rate|round:2
        free_time_days: $free_time_days
        billable_storage_days: $billable_storage_days
        total_terminal_fees: $total_terminal_fees|round:2
      }
      ```
    inputs       : ```
      {
        port: $input.port
        stg_facility_id: $input.stg_facility_id
        estimated_storage_days: $input.estimated_storage_days
      }
      ```
  }
}