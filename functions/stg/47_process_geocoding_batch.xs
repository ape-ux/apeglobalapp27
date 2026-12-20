// Process geocoding for multiple tables in batches
function "stg/process_geocoding_batch" {
  input {
    int batch_limit?
  }

  stack {
    var $limit {
      value = ($input.batch_limit == null) ? 50 : $input.batch_limit
    }
  
    var $tables {
      value = ["stg_location", "stg_partner_locations", "stg_facility_fees"]
    }
  
    var $all_results {
      value = []
    }
  
    var $total_failed {
      value = 0
    }
  
    foreach ($tables) {
      each as $table_name {
        try_catch {
          try {
            function.run "" {
              input = {table_name: $table_name, batch_limit: $limit}
            } as $worker_result
          
            array.push $all_results {
              value = $worker_result
            }
          
            util.sleep {
              value = 1
            }
          }
        
          catch {
            math.add $total_failed {
              value = 1
            }
          
            array.push $all_results {
              value = {
                table : $table_name
                error : $error.message
                status: "failed"
              }
            }
          }
        }
      }
    }
  
    db.add event_log {
      data = {
        user_id : $auth.id
        action  : "geocoding_batch"
        metadata: $all_results
      }
    }
  }

  response = $all_results
}