// Populate STG Facility Fees Decimal Columns
// This function uses Direct Database Query to UPDATE all records
// Can be run by Xano AI since it's a function, not raw SQL
function "admin/populate_stg_decimal_columns" {
  input {
    bool confirm?=false {
      description = "Set to true to confirm you want to update all records"
    }
  }

  stack {
    // Safety check
    conditional {
      if ($input.confirm != true) {
        return {
          value = {
            success: false,
            error: "Please set confirm=true to execute this update",
            message: "This will update all stg_facility_fees records to populate decimal columns from existing numeric columns"
          }
        }
      }
    }

    // ═══════════════════════════════════════════════════════════════
    // STEP 1: Update all records to populate decimal columns
    // ═══════════════════════════════════════════════════════════════
    db.query.direct {
      query = """
        UPDATE stg_facility_fees SET
          terminal_in_out_per_cbm = COALESCE(NULLIF(terminal_in_out_per_cbm, 0), 11.00),
          terminal_in_out_per_cwt = COALESCE(NULLIF(terminal_in_out_per_cwt, 0), 1.38),
          terminal_in_out_min = COALESCE(NULLIF(terminal_in_out_min, 0), NULLIF(min_in_out_numeric, 0), 52.50),
          terminal_handling_per_cbm = COALESCE(NULLIF(terminal_handling_per_cbm, 0), NULLIF(terminal_handling_numeric, 0), 6.00),
          terminal_handling_per_cwt = COALESCE(NULLIF(terminal_handling_per_cwt, 0), 0.75),
          terminal_handling_min = COALESCE(NULLIF(terminal_handling_min, 0), NULLIF(handling_fee, 0), 60.00),
          terminal_handling_max = COALESCE(NULLIF(terminal_handling_max, 0), 250.00),
          fsc_per_cbm = COALESCE(NULLIF(fsc_per_cbm, 0), NULLIF(fsc_numeric, 0), 3.00),
          fsc_per_cwt = COALESCE(NULLIF(fsc_per_cwt, 0), 0.38),
          fsc_min = COALESCE(NULLIF(fsc_min, 0), 20.00),
          labor_transport_per_cbm = COALESCE(NULLIF(labor_transport_per_cbm, 0), 13.00),
          facility_fee = COALESCE(NULLIF(facility_fee, 0), NULLIF(facility_fee_numeric, 0), 125.00),
          documentation_fee = CASE 
            WHEN documentation_fee = 75 THEN 10.00
            WHEN documentation_fee IS NULL OR documentation_fee = 0 THEN 10.00
            ELSE documentation_fee
          END,
          daily_storage_rate = COALESCE(NULLIF(daily_storage_rate, 0), 25.00),
          free_time_days = COALESCE(NULLIF(free_time_days, 0), 4),
          hazmat_fee = COALESCE(NULLIF(hazmat_fee, 0), NULLIF(window_fee, 0), 0),
          updated_at = NOW()
        RETURNING id, "CODE"
      """
      return = {type: "list"}
    } as $updated_records

    // ═══════════════════════════════════════════════════════════════
    // STEP 2: Get sample of updated records for verification
    // ═══════════════════════════════════════════════════════════════
    db.query.direct {
      query = """
        SELECT 
          "CODE",
          "DESTINATION",
          terminal_in_out_per_cbm,
          terminal_in_out_min,
          terminal_handling_per_cbm,
          terminal_handling_min,
          fsc_per_cbm,
          fsc_min,
          labor_transport_per_cbm,
          facility_fee,
          documentation_fee,
          free_time_days
        FROM stg_facility_fees
        ORDER BY "CODE"
        LIMIT 10
      """
      return = {type: "list"}
    } as $sample_records
  }

  response = {
    success: true
    message: "Successfully updated decimal columns for all stg_facility_fees records"
    records_updated: $updated_records|length
    sample_verification: $sample_records
  }
}
