// Parse and populate STG Facility Fees decimal columns from text columns
// This function extracts numeric values from text fields like "$11.00/CBM or $1.38/CWT"
// Run this once to populate all decimal columns from the existing text data
function "admin/parse_stg_facility_fees" {
  input {
    bool dry_run?=true {
      description = "If true, only show what would be updated without saving"
    }
    text single_code? {
      description = "If provided, only update this specific facility code"
    }
  }

  stack {
    // Get all facility records (or single one if specified)
    conditional {
      if ($input.single_code != null && $input.single_code != "") {
        db.query stg_facility_fees {
          where = $db.stg_facility_fees.CODE == $input.single_code
          return = {type: "list"}
        } as $facilities
      } else {
        db.query stg_facility_fees {
          return = {type: "list"}
        } as $facilities
      }
    }

    var $results {
      value = []
    }
    
    var $updated_count {
      value = 0
    }

    // Process each facility
    foreach ($facilities) {
      each as $facility {
      
      // ═══════════════════════════════════════════════════════════════
      // PARSE TERMINAL_IN_OUT: "$11.00/CBM or $1.38/CWT"
      // ═══════════════════════════════════════════════════════════════
      var $terminal_in_out_text {
        value = $facility.TERMINAL_IN_OUT ?: ""
      }
      
      // Extract CBM rate (look for number before /CBM)
      var $tio_cbm_rate {
        value = 11.00
      }
      regex.match $terminal_in_out_text {
        pattern = "\\$?([0-9]+\\.?[0-9]*)/CBM"
        flags = "i"
      } as $tio_cbm_match
      conditional {
        if ($tio_cbm_match != null && $tio_cbm_match.1 != null) {
          var.update $tio_cbm_rate {
            value = $tio_cbm_match.1|number
          }
        }
      }
      
      // Extract CWT rate (look for number before /CWT)
      var $tio_cwt_rate {
        value = 1.38
      }
      regex.match $terminal_in_out_text {
        pattern = "\\$?([0-9]+\\.?[0-9]*)/CWT"
        flags = "i"
      } as $tio_cwt_match
      conditional {
        if ($tio_cwt_match != null && $tio_cwt_match.1 != null) {
          var.update $tio_cwt_rate {
            value = $tio_cwt_match.1|number
          }
        }
      }
      
      // Get MIN from min_in_out_numeric or parse MIN_In_Out text
      var $tio_min {
        value = $facility.min_in_out_numeric ?: 52.50
      }
      conditional {
        if ($tio_min == null || $tio_min == 0) {
          regex.match ($facility.MIN_In_Out ?: "") {
            pattern = "\\$?([0-9]+\\.?[0-9]*)"
            flags = "i"
          } as $min_match
          conditional {
            if ($min_match != null && $min_match.1 != null) {
              var.update $tio_min {
                value = $min_match.1|number
              }
            }
          }
        }
      }
      
      // ═══════════════════════════════════════════════════════════════
      // PARSE TERMINAL_HANDLING: "$6.00/CBM or $0.75/CWT"
      // ═══════════════════════════════════════════════════════════════
      var $handling_text {
        value = $facility.TERMINAL_HANDLING ?: ""
      }
      
      var $th_cbm_rate {
        value = $facility.terminal_handling_numeric ?: 6.00
      }
      regex.match $handling_text {
        pattern = "\\$?([0-9]+\\.?[0-9]*)/CBM"
        flags = "i"
      } as $th_cbm_match
      conditional {
        if ($th_cbm_match != null && $th_cbm_match.1 != null) {
          var.update $th_cbm_rate {
            value = $th_cbm_match.1|number
          }
        }
      }
      
      var $th_cwt_rate {
        value = 0.75
      }
      regex.match $handling_text {
        pattern = "\\$?([0-9]+\\.?[0-9]*)/CWT"
        flags = "i"
      } as $th_cwt_match
      conditional {
        if ($th_cwt_match != null && $th_cwt_match.1 != null) {
          var.update $th_cwt_rate {
            value = $th_cwt_match.1|number
          }
        }
      }
      
      // MIN handling
      var $th_min {
        value = 60.00
      }
      regex.match $handling_text {
        pattern = "MIN\\s*\\$?([0-9]+\\.?[0-9]*)"
        flags = "i"
      } as $th_min_match
      conditional {
        if ($th_min_match != null && $th_min_match.1 != null) {
          var.update $th_min {
            value = $th_min_match.1|number
          }
        }
      }
      
      // MAX handling from MAX column
      var $th_max {
        value = 250.00
      }
      conditional {
        if ($facility.MAX != null && $facility.MAX != "") {
          regex.match $facility.MAX {
            pattern = "\\$?([0-9]+\\.?[0-9]*)"
            flags = "i"
          } as $max_match
          conditional {
            if ($max_match != null && $max_match.1 != null) {
              var.update $th_max {
                value = $max_match.1|number
              }
            }
          }
        }
      }
      
      // Also check MAX_HANDLING_PER_PIECE
      conditional {
        if ($facility.MAX_HANDLING_PER_PIECE != null && $facility.MAX_HANDLING_PER_PIECE != "") {
          regex.match $facility.MAX_HANDLING_PER_PIECE {
            pattern = "\\$?([0-9]+\\.?[0-9]*)"
            flags = "i"
          } as $max_piece_match
          conditional {
            if ($max_piece_match != null && $max_piece_match.1 != null) {
              var.update $th_max {
                value = $max_piece_match.1|number
              }
            }
          }
        }
      }
      
      // ═══════════════════════════════════════════════════════════════
      // PARSE FSC: "$3.00/CBM or $0.38/CWT"
      // ═══════════════════════════════════════════════════════════════
      var $fsc_text {
        value = $facility.FSC ?: ""
      }
      
      var $fsc_cbm_rate {
        value = $facility.fsc_numeric ?: 3.00
      }
      regex.match $fsc_text {
        pattern = "\\$?([0-9]+\\.?[0-9]*)/CBM"
        flags = "i"
      } as $fsc_cbm_match
      conditional {
        if ($fsc_cbm_match != null && $fsc_cbm_match.1 != null) {
          var.update $fsc_cbm_rate {
            value = $fsc_cbm_match.1|number
          }
        }
      }
      
      var $fsc_cwt_rate {
        value = 0.38
      }
      regex.match $fsc_text {
        pattern = "\\$?([0-9]+\\.?[0-9]*)/CWT"
        flags = "i"
      } as $fsc_cwt_match
      conditional {
        if ($fsc_cwt_match != null && $fsc_cwt_match.1 != null) {
          var.update $fsc_cwt_rate {
            value = $fsc_cwt_match.1|number
          }
        }
      }
      
      var $fsc_min {
        value = 20.00
      }
      regex.match $fsc_text {
        pattern = "MIN\\s*\\$?([0-9]+\\.?[0-9]*)"
        flags = "i"
      } as $fsc_min_match
      conditional {
        if ($fsc_min_match != null && $fsc_min_match.1 != null) {
          var.update $fsc_min {
            value = $fsc_min_match.1|number
          }
        }
      }
      
      // ═══════════════════════════════════════════════════════════════
      // PARSE LABOR_TRANSPORTATION_FEE: "$13.00/CBM"
      // ═══════════════════════════════════════════════════════════════
      var $labor_text {
        value = $facility.LABOR_TRANSPORTATION_FEE ?: ""
      }
      
      var $labor_cbm_rate {
        value = 13.00
      }
      regex.match $labor_text {
        pattern = "\\$?([0-9]+\\.?[0-9]*)"
        flags = "i"
      } as $labor_match
      conditional {
        if ($labor_match != null && $labor_match.1 != null) {
          var.update $labor_cbm_rate {
            value = $labor_match.1|number
          }
        }
      }
      
      // ═══════════════════════════════════════════════════════════════
      // PARSE FACILITY_FEE
      // ═══════════════════════════════════════════════════════════════
      var $facility_fee_val {
        value = $facility.facility_fee_numeric ?: 125.00
      }
      conditional {
        if ($facility_fee_val == null || $facility_fee_val == 0) {
          regex.match ($facility.FACILITY_FEE ?: "") {
            pattern = "\\$?([0-9]+\\.?[0-9]*)"
            flags = "i"
          } as $ff_match
          conditional {
            if ($ff_match != null && $ff_match.1 != null) {
              var.update $facility_fee_val {
                value = $ff_match.1|number
              }
            }
          }
        }
      }
      
      // ═══════════════════════════════════════════════════════════════
      // PARSE DOC_FEE
      // ═══════════════════════════════════════════════════════════════
      var $doc_fee_val {
        value = $facility.documentation_fee ?: 10.00
      }
      conditional {
        if ($doc_fee_val == null || $doc_fee_val == 0 || $doc_fee_val == 75) {
          regex.match ($facility.DOC_FEE ?: "") {
            pattern = "\\$?([0-9]+\\.?[0-9]*)"
            flags = "i"
          } as $doc_match
          conditional {
            if ($doc_match != null && $doc_match.1 != null) {
              var.update $doc_fee_val {
                value = $doc_match.1|number
              }
            }
          }
        }
      }
      // Force $10 if still $75 (known wrong value)
      conditional {
        if ($doc_fee_val == 75) {
          var.update $doc_fee_val {
            value = 10.00
          }
        }
      }
      
      // ═══════════════════════════════════════════════════════════════
      // PARSE FREE_TIME
      // ═══════════════════════════════════════════════════════════════
      var $free_time_val {
        value = $facility.free_time_days ?: 4
      }
      conditional {
        if ($free_time_val == null || $free_time_val == 0) {
          regex.match ($facility.FREE_TIME ?: "") {
            pattern = "([0-9]+)"
            flags = "i"
          } as $ft_match
          conditional {
            if ($ft_match != null && $ft_match.1 != null) {
              var.update $free_time_val {
                value = $ft_match.1|number
              }
            }
          }
        }
      }
      
      // ═══════════════════════════════════════════════════════════════
      // PARSE HAZ_WINDOW_FEE (Hazmat only)
      // ═══════════════════════════════════════════════════════════════
      var $hazmat_fee_val {
        value = $facility.hazmat_fee ?: 0
      }
      conditional {
        if ($hazmat_fee_val == null || $hazmat_fee_val == 0) {
          regex.match ($facility.HAZ_WINDOW_FEE ?: "") {
            pattern = "\\$?([0-9]+\\.?[0-9]*)"
            flags = "i"
          } as $haz_match
          conditional {
            if ($haz_match != null && $haz_match.1 != null) {
              var.update $hazmat_fee_val {
                value = $haz_match.1|number
              }
            }
          }
        }
      }
      
      // ═══════════════════════════════════════════════════════════════
      // BUILD UPDATE OBJECT
      // ═══════════════════════════════════════════════════════════════
      var $update_data {
        value = {
          terminal_in_out_per_cbm: $tio_cbm_rate
          terminal_in_out_per_cwt: $tio_cwt_rate
          terminal_in_out_min: $tio_min
          terminal_handling_per_cbm: $th_cbm_rate
          terminal_handling_per_cwt: $th_cwt_rate
          terminal_handling_min: $th_min
          terminal_handling_max: $th_max
          fsc_per_cbm: $fsc_cbm_rate
          fsc_per_cwt: $fsc_cwt_rate
          fsc_min: $fsc_min
          labor_transport_per_cbm: $labor_cbm_rate
          facility_fee: $facility_fee_val
          documentation_fee: $doc_fee_val
          free_time_days: $free_time_val
          hazmat_fee: $hazmat_fee_val
          updated_at: $now
        }
      }
      
      // ═══════════════════════════════════════════════════════════════
      // UPDATE RECORD (if not dry run)
      // ═══════════════════════════════════════════════════════════════
      conditional {
        if ($input.dry_run == false) {
          db.update stg_facility_fees {
            where = $db.stg_facility_fees.id == $facility.id
            data = $update_data
          }
          
          var.update $updated_count {
            value = $updated_count + 1
          }
        }
      }
      
      // Add to results
      list.push $results {
        value = {
          id: $facility.id
          code: $facility.CODE
          destination: $facility.DESTINATION
          source_text: {
            TERMINAL_IN_OUT: $terminal_in_out_text
            TERMINAL_HANDLING: $handling_text
            FSC: $fsc_text
            LABOR_TRANSPORTATION_FEE: $labor_text
          }
          parsed_values: $update_data
        }
      }
    }
  }

  response = {
    success: true
    dry_run: $input.dry_run
    message: $input.dry_run == true 
      ? "DRY RUN - No changes made. Review parsed values below."
      : "Updated " + $updated_count + " records successfully."
    total_records: $facilities|length
    updated_count: $updated_count
    results: $results
  }
}
