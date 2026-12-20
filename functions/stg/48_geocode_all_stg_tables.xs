// Geocode all STG tables and update lat/long in database
// Processes: stg_location, stg_partner_locations, stg_facility_fees
function "stg/geocode_all_stg_tables" {
  input {
    bool only_missing?=true
  }

  stack {
    var $tables_to_process {
      value = ["stg_location", "stg_partner_locations", "stg_facility_fees"]
    }
  
    var $all_results {
      value = []
    }
  
    var $total_updated {
      value = 0
    }
  
    var $total_failed {
      value = 0
    }
  
    var $total_skipped {
      value = 0
    }
  
    foreach ($tables_to_process) {
      each as $table_name {
        function.call "" {
          input = {
            table_name  : $table_name
            only_missing: $input.only_missing
          }
        } as $table_result
      
        var.update $total_updated {
          value = $total_updated + ($table_result.updated ?? 0)
        }
      
        var.update $total_failed {
          value = $total_failed + ($table_result.failed ?? 0)
        }
      
        var.update $total_skipped {
          value = $total_skipped + ($table_result.skipped ?? 0)
        }
      
        var.update $all_results {
          value = $all_results
            |push:```
              {
                table: $table_name,
                total: $table_result.total_locations,
                updated: $table_result.updated,
                failed: $table_result.failed,
                skipped: $table_result.skipped,
                details: $table_result.details
              }
              ```
        }
      }
    }
  }

  response = {
    success      : true
    total_updated: $total_updated
    total_failed : $total_failed
    total_skipped: $total_skipped
    tables       : $all_results
  }
}