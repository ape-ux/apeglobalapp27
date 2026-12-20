// STG Terminal Fee Calculator - FIXED VERSION
// Updated: 2025-12-27
// CRITICAL FIX: Added missing fee components (Terminal In/Out, FSC, Labor & Transportation)
// W/M calculation: Weight/Measure - uses whichever is GREATER
// Reference: Official STG Rate Sheet
function "door_delivery/calculate_stg_terminal_fees_v2" {
  input {
    text port filters=trim
    int stg_facility_id?
    decimal cbm?=1
    decimal weight_kg?=500
    decimal weight_lbs?
    int estimated_storage_days?=3
    bool is_hazmat?=false
  }

  stack {
    // ═══════════════════════════════════════════════════════════════
    // STEP 1: WEIGHT CONVERSIONS
    // ═══════════════════════════════════════════════════════════════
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
  
    // CWT = weight in 100 lbs (for per-CWT calculations)
    var $weight_cwt {
      value = $weight_in_lbs / 100
    }
    
    // W/M equivalent (1 CBM = 800 lbs for comparison only)
    var $weight_cbm_equiv {
      value = $weight_in_lbs / 800
    }
  
    // Chargeable W/M (for reference)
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
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 2: DEFAULT FEE RATES (LAX defaults)
    // ═══════════════════════════════════════════════════════════════
    
    // Terminal In/Out (Devanning)
    var $terminal_in_out_per_cbm { value = 11.00 }
    var $terminal_in_out_per_cwt { value = 1.38 }
    var $terminal_in_out_min { value = 52.50 }
    
    // Terminal Handling (Forklift)
    var $terminal_handling_per_cbm { value = 6.00 }
    var $terminal_handling_per_cwt { value = 0.75 }
    var $terminal_handling_min { value = 60.00 }
    var $terminal_handling_max { value = 250.00 }
    
    // FSC (Fuel Surcharge)
    var $fsc_per_cbm { value = 3.00 }
    var $fsc_per_cwt { value = 0.38 }
    var $fsc_min { value = 20.00 }
    
    // Labor & Transportation
    var $labor_transport_per_cbm { value = 13.00 }
    
    // Fixed Fees
    var $facility_fee { value = 125.00 }
    var $documentation_fee { value = 10.00 }  // FIXED: Was $75, should be $10
    
    // Storage
    var $daily_storage_rate { value = 25.00 }
    var $free_time_days { value = 4 }
    
    // Special Fees
    var $drayage_fee { value = 0 }
    var $exam_fee { value = 0 }
    var $chassis_fee { value = 0 }
    var $hazmat_fee { value = 0 }
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 3: LOAD FACILITY-SPECIFIC RATES FROM DATABASE
    // ═══════════════════════════════════════════════════════════════
    
    // Try by facility ID first
    conditional {
      if ($input.stg_facility_id != null && $input.stg_facility_id > 0) {
        db.query stg_facility_fees {
          where = $db.stg_facility_fees.id == $input.stg_facility_id
          return = {type: "single"}
        } as $facility_fees
      
        conditional {
          if ($facility_fees != null) {
            // Terminal In/Out
            var.update $terminal_in_out_per_cbm {
              value = $facility_fees.terminal_in_out_per_cbm ?: $terminal_in_out_per_cbm
            }
            var.update $terminal_in_out_per_cwt {
              value = $facility_fees.terminal_in_out_per_cwt ?: $terminal_in_out_per_cwt
            }
            var.update $terminal_in_out_min {
              value = $facility_fees.terminal_in_out_min ?: $terminal_in_out_min
            }
            
            // Terminal Handling
            var.update $terminal_handling_per_cbm {
              value = $facility_fees.terminal_handling_per_cbm ?: $terminal_handling_per_cbm
            }
            var.update $terminal_handling_per_cwt {
              value = $facility_fees.terminal_handling_per_cwt ?: $terminal_handling_per_cwt
            }
            var.update $terminal_handling_min {
              value = $facility_fees.terminal_handling_min ?: $terminal_handling_min
            }
            var.update $terminal_handling_max {
              value = $facility_fees.terminal_handling_max ?: $terminal_handling_max
            }
            
            // FSC
            var.update $fsc_per_cbm {
              value = $facility_fees.fsc_per_cbm ?: $fsc_per_cbm
            }
            var.update $fsc_per_cwt {
              value = $facility_fees.fsc_per_cwt ?: $fsc_per_cwt
            }
            var.update $fsc_min {
              value = $facility_fees.fsc_min ?: $fsc_min
            }
            
            // Labor & Transportation
            var.update $labor_transport_per_cbm {
              value = $facility_fees.labor_transport_per_cbm ?: $labor_transport_per_cbm
            }
            
            // Fixed Fees
            var.update $facility_fee {
              value = $facility_fees.facility_fee ?: $facility_fee
            }
            var.update $documentation_fee {
              value = $facility_fees.documentation_fee ?: $documentation_fee
            }
            
            // Storage
            var.update $daily_storage_rate {
              value = $facility_fees.daily_storage_rate ?: $daily_storage_rate
            }
            var.update $free_time_days {
              value = $facility_fees.free_time_days ?: $free_time_days
            }
            
            // Special Fees
            var.update $drayage_fee {
              value = $facility_fees.drayage_fee ?: $drayage_fee
            }
            var.update $exam_fee {
              value = $facility_fees.exam_fee ?: $exam_fee
            }
            var.update $chassis_fee {
              value = $facility_fees.chassis_fee ?: $chassis_fee
            }
            var.update $hazmat_fee {
              value = $facility_fees.hazmat_fee ?: $hazmat_fee
            }
          }
        }
      }
    }
    
    // Try by port code if no facility ID
    conditional {
      if ($input.stg_facility_id == null || $input.stg_facility_id == 0) {
        db.query stg_facility_fees {
          where = $db.stg_facility_fees.CODE == $input.port
          return = {type: "single"}
        } as $port_fees
      
        conditional {
          if ($port_fees != null) {
            // Terminal In/Out
            var.update $terminal_in_out_per_cbm {
              value = $port_fees.terminal_in_out_per_cbm ?: $terminal_in_out_per_cbm
            }
            var.update $terminal_in_out_per_cwt {
              value = $port_fees.terminal_in_out_per_cwt ?: $terminal_in_out_per_cwt
            }
            var.update $terminal_in_out_min {
              value = $port_fees.terminal_in_out_min ?: $terminal_in_out_min
            }
            
            // Terminal Handling
            var.update $terminal_handling_per_cbm {
              value = $port_fees.terminal_handling_per_cbm ?: $terminal_handling_per_cbm
            }
            var.update $terminal_handling_per_cwt {
              value = $port_fees.terminal_handling_per_cwt ?: $terminal_handling_per_cwt
            }
            var.update $terminal_handling_min {
              value = $port_fees.terminal_handling_min ?: $terminal_handling_min
            }
            var.update $terminal_handling_max {
              value = $port_fees.terminal_handling_max ?: $terminal_handling_max
            }
            
            // FSC
            var.update $fsc_per_cbm {
              value = $port_fees.fsc_per_cbm ?: $fsc_per_cbm
            }
            var.update $fsc_per_cwt {
              value = $port_fees.fsc_per_cwt ?: $fsc_per_cwt
            }
            var.update $fsc_min {
              value = $port_fees.fsc_min ?: $fsc_min
            }
            
            // Labor & Transportation
            var.update $labor_transport_per_cbm {
              value = $port_fees.labor_transport_per_cbm ?: $labor_transport_per_cbm
            }
            
            // Fixed Fees
            var.update $facility_fee {
              value = $port_fees.facility_fee ?: $facility_fee
            }
            var.update $documentation_fee {
              value = $port_fees.documentation_fee ?: $documentation_fee
            }
            
            // Storage
            var.update $daily_storage_rate {
              value = $port_fees.daily_storage_rate ?: $daily_storage_rate
            }
            var.update $free_time_days {
              value = $port_fees.free_time_days ?: $free_time_days
            }
            
            // Special Fees
            var.update $drayage_fee {
              value = $port_fees.drayage_fee ?: $drayage_fee
            }
            var.update $exam_fee {
              value = $port_fees.exam_fee ?: $exam_fee
            }
            var.update $chassis_fee {
              value = $port_fees.chassis_fee ?: $chassis_fee
            }
            var.update $hazmat_fee {
              value = $port_fees.hazmat_fee ?: $hazmat_fee
            }
          }
        }
      }
    }
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 4: CALCULATE EACH FEE COMPONENT
    // ═══════════════════════════════════════════════════════════════
    
    // 1. TERMINAL IN/OUT (Devanning) - W/M greater of CBM or CWT, with minimum
    var $terminal_in_out_by_cbm {
      value = $input.cbm * $terminal_in_out_per_cbm
    }
    var $terminal_in_out_by_cwt {
      value = $weight_cwt * $terminal_in_out_per_cwt
    }
    var $terminal_in_out_calc {
      value = $terminal_in_out_by_cbm
    }
    conditional {
      if ($terminal_in_out_by_cwt > $terminal_in_out_by_cbm) {
        var.update $terminal_in_out_calc {
          value = $terminal_in_out_by_cwt
        }
      }
    }
    var $terminal_in_out {
      value = $terminal_in_out_calc
    }
    conditional {
      if ($terminal_in_out_min > $terminal_in_out_calc) {
        var.update $terminal_in_out {
          value = $terminal_in_out_min
        }
      }
    }
    
    // 2. TERMINAL HANDLING (Forklift) - W/M with MIN and MAX cap
    var $terminal_handling_by_cbm {
      value = $input.cbm * $terminal_handling_per_cbm
    }
    var $terminal_handling_by_cwt {
      value = $weight_cwt * $terminal_handling_per_cwt
    }
    var $terminal_handling_calc {
      value = $terminal_handling_by_cbm
    }
    conditional {
      if ($terminal_handling_by_cwt > $terminal_handling_by_cbm) {
        var.update $terminal_handling_calc {
          value = $terminal_handling_by_cwt
        }
      }
    }
    // Apply minimum
    var $terminal_handling {
      value = $terminal_handling_calc
    }
    conditional {
      if ($terminal_handling_min > $terminal_handling_calc) {
        var.update $terminal_handling {
          value = $terminal_handling_min
        }
      }
    }
    // Apply maximum cap
    conditional {
      if ($terminal_handling_max > 0 && $terminal_handling > $terminal_handling_max) {
        var.update $terminal_handling {
          value = $terminal_handling_max
        }
      }
    }
    
    // 3. FSC (Fuel Surcharge) - W/M with minimum
    var $fsc_by_cbm {
      value = $input.cbm * $fsc_per_cbm
    }
    var $fsc_by_cwt {
      value = $weight_cwt * $fsc_per_cwt
    }
    var $fsc_calc {
      value = $fsc_by_cbm
    }
    conditional {
      if ($fsc_by_cwt > $fsc_by_cbm) {
        var.update $fsc_calc {
          value = $fsc_by_cwt
        }
      }
    }
    var $fsc {
      value = $fsc_calc
    }
    conditional {
      if ($fsc_min > $fsc_calc) {
        var.update $fsc {
          value = $fsc_min
        }
      }
    }
    
    // 4. LABOR & TRANSPORTATION - Simple CBM-based
    var $labor_transport {
      value = $input.cbm * $labor_transport_per_cbm
    }
    
    // 5. STORAGE CALCULATION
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
    
    // 6. HAZMAT FEE (if applicable)
    var $calculated_hazmat_fee {
      value = 0
    }
    conditional {
      if ($input.is_hazmat == true) {
        var.update $calculated_hazmat_fee {
          value = $hazmat_fee
        }
      }
    }
    
    // ═══════════════════════════════════════════════════════════════
    // STEP 5: CALCULATE TOTALS
    // ═══════════════════════════════════════════════════════════════
    
    var $subtotal_variable_fees {
      value = $terminal_in_out + $terminal_handling + $fsc + $labor_transport
    }
    
    var $subtotal_fixed_fees {
      value = $facility_fee + $documentation_fee
    }
    
    var $subtotal_special_fees {
      value = $drayage_fee + $exam_fee + $chassis_fee + $calculated_hazmat_fee
    }
    
    var $total_terminal_fees {
      value = $subtotal_variable_fees + $subtotal_fixed_fees + $subtotal_special_fees + $storage_fee
    }
  }

  response = {
    success: true
    version: "2.0.0"
    fix_applied: "2025-12-27 - Added missing Terminal In/Out, FSC, Labor fees"
    
    wm_reference: ```
      {
        rule: "W/M - Greater of CBM or Weight-equivalent",
        actual_cbm: $input.cbm|round:3,
        weight_kg: $input.weight_kg|round:2,
        weight_lbs: $weight_in_lbs|round:2,
        weight_cwt: $weight_cwt|round:3,
        weight_cbm_equiv: $weight_cbm_equiv|round:3,
        chargeable_wm: $chargeable_wm|round:3,
        charge_basis: $charge_basis
      }
      ```
    
    fee_breakdown: ```
      {
        variable_fees: {
          terminal_in_out: {
            description: "Devanning Fee",
            by_cbm: $terminal_in_out_by_cbm|round:2,
            by_cwt: $terminal_in_out_by_cwt|round:2,
            minimum: $terminal_in_out_min|round:2,
            calculated: $terminal_in_out|round:2
          },
          terminal_handling: {
            description: "Forklift Fee",
            by_cbm: $terminal_handling_by_cbm|round:2,
            by_cwt: $terminal_handling_by_cwt|round:2,
            minimum: $terminal_handling_min|round:2,
            maximum: $terminal_handling_max|round:2,
            calculated: $terminal_handling|round:2
          },
          fsc: {
            description: "Fuel Surcharge",
            by_cbm: $fsc_by_cbm|round:2,
            by_cwt: $fsc_by_cwt|round:2,
            minimum: $fsc_min|round:2,
            calculated: $fsc|round:2
          },
          labor_transport: {
            description: "Labor & Transportation",
            rate_per_cbm: $labor_transport_per_cbm|round:2,
            calculated: $labor_transport|round:2
          },
          subtotal: $subtotal_variable_fees|round:2
        },
        fixed_fees: {
          facility_fee: $facility_fee|round:2,
          documentation_fee: $documentation_fee|round:2,
          subtotal: $subtotal_fixed_fees|round:2
        },
        special_fees: {
          drayage_fee: $drayage_fee|round:2,
          exam_fee: $exam_fee|round:2,
          chassis_fee: $chassis_fee|round:2,
          hazmat_fee: $calculated_hazmat_fee|round:2,
          subtotal: $subtotal_special_fees|round:2
        },
        storage: {
          daily_rate: $daily_storage_rate|round:2,
          free_days: $free_time_days,
          estimated_days: $input.estimated_storage_days,
          billable_days: $billable_storage_days,
          storage_fee: $storage_fee|round:2
        }
      }
      ```
    
    terminal_fees: ```
      {
        terminal_in_out: $terminal_in_out|round:2,
        terminal_handling: $terminal_handling|round:2,
        fsc: $fsc|round:2,
        labor_transport: $labor_transport|round:2,
        facility_fee: $facility_fee|round:2,
        documentation_fee: $documentation_fee|round:2,
        storage_fee: $storage_fee|round:2,
        total_terminal_fees: $total_terminal_fees|round:2
      }
      ```
    
    inputs: ```
      {
        port: $input.port,
        stg_facility_id: $input.stg_facility_id,
        cbm: $input.cbm,
        weight_kg: $input.weight_kg,
        estimated_storage_days: $input.estimated_storage_days,
        is_hazmat: $input.is_hazmat
      }
      ```
  }
}
