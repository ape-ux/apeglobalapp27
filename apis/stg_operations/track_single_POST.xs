// Track Single Container - STG Operations API
query "track/single" verb=POST {
  description = "Track a single container via STG USA API with automatic LFD monitoring and alert generation"

  input {
    text container_number {
      description = "Container number to track"
    }

    bool force_refresh? {
      description = "Force API call even if recently synced"
    }
  }

  stack {
    // Get existing record
    db.get container_track {
      field_name = "container_number"
      field_value = $input.container_number
    } as $existing

    // Check if we need to refresh (if last sync > 4 hours ago or forced)
    var $needs_refresh {
      value = true
    }

    conditional {
      if ($existing != null && !$input.force_refresh) {
        api.lambda {
          code = """
            const lastSync = new Date($var.existing.last_stg_sync);
            const now = new Date();
            const hoursSince = (now - lastSync) / (1000 * 60 * 60);
            return hoursSince < 4;
          """
        } as $recently_synced

        conditional {
          if ($recently_synced) {
            var.update $needs_refresh {
              value = false
            }
          }
        }
      }
    }

    conditional {
      if ($needs_refresh) {
        // Call STG API
        api.request {
          url = "https://devstgn.stgusa.com/validation/container/" ~ $input.container_number
          method = "GET"
          params = {custCode: $env.STG_CUSTOMER_CODE}
          headers = []|push:"accept: */*"|push:"STG-VALIDATION-API-KEY: " ~ $env.STG_VALIDATION_KEY
          timeout = 30
        } as $stg_response

        // Get CFS location details
        var $cfs_code {
          value = $stg_response.response.result.location
        }

        db.get stg_location {
          field_name = "code"
          field_value = $cfs_code
        } as $cfs_info

        // Calculate LFD status
        var $go_date {
          value = $stg_response.response.result.goDate
        }

        var $lfd_calc {
          value = null
        }

        conditional {
          if ($go_date != null && $go_date != "") {
            api.lambda {
              code = """
                const goDate = new Date($var.go_date);
                const now = new Date();
                const diffMs = goDate - now;
                const daysUntil = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
                
                let status = "OK";
                let exceeded = false;
                
                if (daysUntil < 0) {
                  status = "OVERDUE";
                  exceeded = true;
                } else if (daysUntil === 0) {
                  status = "CRITICAL";
                } else if (daysUntil <= 2) {
                  status = "CRITICAL";
                } else if (daysUntil <= 5) {
                  status = "WARNING";
                }
                
                return {
                  lfd_date: $var.go_date,
                  days_until: daysUntil,
                  status: status,
                  exceeded: exceeded
                };
              """
            } as $lfd_calc
          }
        }

        // Build update data
        var $update_data {
          value = {
            mbl_number: $stg_response.response.result.masterBillNumber
            vessel_name: $stg_response.response.result.vesselName
            eta: $stg_response.response.result.vesselETA
            ata: $stg_response.response.result.ata
            cfs_location: $cfs_code
            cfs_code: $cfs_code
            freight_status: $stg_response.response.result.status
            last_stg_sync: "now"
            updated_at: "now"
            status: "active"
          }
        }

        conditional {
          if ($lfd_calc != null) {
            var.update $update_data {
              value = $update_data|set:"lfd_date":$lfd_calc.lfd_date|set:"days_until_lfd":$lfd_calc.days_until|set:"lfd_status":$lfd_calc.status|set:"lfd_exceeded":$lfd_calc.exceeded
            }
          }
        }

        // Create or update record
        db.add_or_edit container_track {
          field_name = "container_number"
          field_value = $input.container_number
          data = $update_data
        } as $container_record

        // Create shipment event
        db.add shipment_event {
          data = {
            created_at: "now"
            shipment_id: $container_record.id
            event_type: "stg_tracking_update"
            event_description: "Container status: " ~ $update_data.freight_status
            event_date: "now"
          }
        }

        // Check if alert needed
        conditional {
          if ($lfd_calc != null && ($lfd_calc.status == "WARNING" || $lfd_calc.status == "CRITICAL" || $lfd_calc.status == "OVERDUE")) {
            // Create LFD alert
            db.add lfd_alert {
              data = {
                created_at: "now"
                container_number: $input.container_number
                alert_type: "PIER_LFD"
                severity: ($lfd_calc.status == "OVERDUE" || $lfd_calc.days_until <= 1) ? "URGENT" : "CRITICAL"
                title: $lfd_calc.status ~ ": " ~ $input.container_number
                message: "LFD expires in " ~ $lfd_calc.days_until ~ " days"
                days_remaining: $lfd_calc.days_until
                expiration_date: $lfd_calc.lfd_date
                acknowledged: false
                resolved: false
              }
            }
          }
        }
      }
    }

    // Return updated record
    db.get container_track {
      field_name = "container_number"
      field_value = $input.container_number
    } as $final_record
  }

  response = {
    success: true
    container: $final_record
    refreshed: $needs_refresh
  }

  history = 100
}
