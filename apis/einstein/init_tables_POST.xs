// Initialize and validate Einstein database schema
// Validates that required database tables exist and have proper schema. Optionally creates sample data for testing.
query init_tables verb=POST {
  api_group = "einstein"

  input {
    bool create_sample?
  }

  stack {
    var $tables_status {
      value = {
        container_track: {exists: false, record_count: 0}
        lfd_alert      : {exists: false, record_count: 0}
        shipment_event : {exists: false, record_count: 0}
      }
    }
  
    try_catch {
      try {
        db.query container_track {
          return = {type: "count"}
        } as $container_count
      
        var.update $tables_status.container_track {
          value = {exists: true, record_count: $container_count}
        }
      }
    
      catch {
        debug.log {
          value = "container_track table check failed: " ~ $error.message
        }
      }
    }
  
    try_catch {
      try {
        db.query lfd_alert {
          return = {type: "count"}
        } as $alert_count
      
        var.update $tables_status.lfd_alert {
          value = {exists: true, record_count: $alert_count}
        }
      }
    
      catch {
        debug.log {
          value = "lfd_alert table check failed: " ~ $error.message
        }
      }
    }
  
    try_catch {
      try {
        db.query shipment_event {
          return = {type: "count"}
        } as $event_count
      
        var.update $tables_status.shipment_event {
          value = {exists: true, record_count: $event_count}
        }
      }
    
      catch {
        debug.log {
          value = "shipment_event table check failed: " ~ $error.message
        }
      }
    }
  
    var $sample_data_created {
      value = false
    }
  
    conditional {
      if ($input.create_sample) {
        try_catch {
          try {
            db.add container_track {
              data = {
                container_number : "SAMPLE001"
                master_bl        : "MBLSAMPLE001"
                job_number       : "JOB-SAMPLE-001"
                vessel_name      : "MSC Test Vessel"
                vessel_eta       : "2025-12-28"
                go_date          : "2025-12-27"
                pier_lfd         : "2025-12-26"
                days_until_lfd   : 2
                lfd_status       : "CRITICAL"
                lfd_exceeded     : false
                status           : "AT_PIER"
                location         : "Los Angeles Port"
                cfs_station      : "LAX-CFS"
                stg_customer_code: "5858L"
                last_stg_sync    : now
              }
            } as $sample_container
          
            db.add lfd_alert {
              data = {
                container_number: "SAMPLE001"
                alert_type      : "PIER_LFD"
                severity        : "URGENT"
                title           : "Sample LFD Alert"
                message         : "Sample container SAMPLE001 has 2 days until LFD"
                days_remaining  : 2
                expiration_date : "2025-12-27"
                acknowledged    : false
                resolved        : false
              }
            } as $sample_alert
          
            db.add shipment_event {
              data = {
                shipment_id : "SAMPLE001"
                event_type  : "StatusChange"
                event_code  : "ARRIVED"
                old_status  : "EN_ROUTE"
                new_status  : "AT_PIER"
                triggered_by: "System"
                provider    : "Einstein"
                metadata    : {source: "init_tables", test: true}
              }
            } as $sample_event
          
            var.update $sample_data_created {
              value = true
            }
          }
        
          catch {
            debug.log {
              value = "Sample data creation failed: " ~ $error.message
            }
          }
        }
      }
    }
  
    var $all_tables_exist {
      value = ($tables_status.container_track.exists == true && $tables_status.lfd_alert.exists == true && $tables_status.shipment_event.exists == true)
    }
  
    debug.log {
      value = {
        event           : "einstein_init_tables"
        all_tables_exist: $all_tables_exist
        sample_created  : $sample_data_created
      }
    }
  }

  response = {
    status             : ($all_tables_exist == true) ? "ready" : "incomplete"
    tables             : $tables_status
    sample_data_created: $sample_data_created
    message            : ($all_tables_exist == true) ? "All Einstein tables are configured and ready." : "Some tables are missing. Please check the schema."
    timestamp          : now
  }
}