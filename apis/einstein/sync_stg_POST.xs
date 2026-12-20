query "sync_stg" verb=POST {
  description = "Sync containers from STG USA API to Supabase stg_shipments table. Fetches container data and synchronizes it with Supabase for tracking LFD status."
  api_group = "einstein"

  input {
    text customer_code?="5858L" filters=trim {
      description = "STG USA customer code (defaults to 5858L)"
    }
    text tenant_id?="00000000-0000-0000-0000-000000000001" filters=trim {
      description = "Tenant UUID for multi-tenancy"
    }
  }

  stack {
    // Fetch containers from STG USA API
    api.request {
      url = "https://devstgn.stgusa.com/validation/allcontainers/" ~ $input.customer_code
      method = "GET"
      headers = []
        |push:"accept: */*"
        |push:"STG-VALIDATION-API-KEY: " ~ $env.STG_Validation_API_KEY
      description = "Fetch all containers from STG USA API"
    } as $stg_response

    var $containers {
      value = $stg_response.response.result|safe_array
      description = "Raw containers from STG USA"
    }

    var $sync_results {
      value = {
        synced: 0,
        created: 0,
        updated: 0,
        errors: [],
        containers: []
      }
      description = "Track sync results"
    }

    // Supabase connection details
    var $supabase_url {
      value = "https://wfhknogcqupodvjtztgw.supabase.co"
    }

    var $supabase_key {
      value = $env.SUPABASE_SERVICE_KEY
      description = "Supabase service role key for write access"
    }

    foreach ($containers) {
      each as $container {
        try_catch {
          try {
            // Calculate LFD status
            var $lfd_status {
              value = "OK"
              description = "Calculate LFD status - default OK"
            }

            var $days_until_lfd {
              value = null
              description = "Days until LFD"
            }

            conditional {
              if ($container.goDate != null && $container.goDate != "") {
                var $go_date_ts {
                  value = $container.goDate|to_timestamp:"UTC"
                  description = "Go date as timestamp"
                }

                var $now_ts {
                  value = now
                  description = "Current timestamp"
                }

                var.update $days_until_lfd {
                  value = (($go_date_ts - $now_ts) / 86400000)|floor
                  description = "Calculate days remaining"
                }

                conditional {
                  if ($days_until_lfd < 0) {
                    var.update $lfd_status {
                      value = "OVERDUE"
                    }
                  }
                  elseif ($days_until_lfd <= 2) {
                    var.update $lfd_status {
                      value = "CRITICAL"
                    }
                  }
                  elseif ($days_until_lfd <= 5) {
                    var.update $lfd_status {
                      value = "WARNING"
                    }
                  }
                }
              }
            }

            // Map container data to Supabase stg_shipments schema
            var $shipment_data {
              value = {
                tenant_id: $input.tenant_id,
                job_lot_number: $container.jobNumber|first_notempty:"UNKNOWN",
                house_bill_number: $container.houseBL,
                master_bill_number: $container.masterBL,
                container_number: $container.containerNumber,
                cfs_station: $container.cfsStation,
                current_status: $container.status|first_notempty:"UNKNOWN",
                available_at_cfs_date: $container.availableAtCFS,
                free_time_expires_date: $container.goDate,
                customer_reference: $container.customerReference,
                lfd_status: $lfd_status,
                days_until_lfd: $days_until_lfd,
                lfd_alert_sent: false,
                customs_release: false,
                freight_release: false,
                has_holds: false,
                updated_at: now|format_timestamp:"Y-m-d\\TH:i:s.000\\Z":"UTC"
              }
              description = "Mapped shipment data for Supabase"
            }

            // Check if shipment exists in Supabase by job_lot_number
            api.request {
              url = $supabase_url ~ "/rest/v1/stg_shipments?job_lot_number=eq." ~ ($container.jobNumber|url_encode)
              method = "GET"
              headers = []
                |push:"apikey: " ~ $supabase_key
                |push:"Authorization: Bearer " ~ $supabase_key
                |push:"Content-Type: application/json"
              description = "Check if shipment exists in Supabase"
            } as $existing_check

            var $existing_records {
              value = $existing_check.response.result|safe_array
            }

            conditional {
              if (($existing_records|count) > 0) {
                // Update existing record
                var $existing_id {
                  value = $existing_records|first|get:"id"
                }

                api.request {
                  url = $supabase_url ~ "/rest/v1/stg_shipments?id=eq." ~ $existing_id
                  method = "PATCH"
                  params = $shipment_data
                  headers = []
                    |push:"apikey: " ~ $supabase_key
                    |push:"Authorization: Bearer " ~ $supabase_key
                    |push:"Content-Type: application/json"
                    |push:"Prefer: return=minimal"
                  description = "Update existing shipment in Supabase"
                } as $update_result

                math.add $sync_results.updated {
                  value = 1
                }
              }
              else {
                // Insert new record
                api.request {
                  url = $supabase_url ~ "/rest/v1/stg_shipments"
                  method = "POST"
                  params = $shipment_data
                  headers = []
                    |push:"apikey: " ~ $supabase_key
                    |push:"Authorization: Bearer " ~ $supabase_key
                    |push:"Content-Type: application/json"
                    |push:"Prefer: return=minimal"
                  description = "Insert new shipment to Supabase"
                } as $insert_result

                math.add $sync_results.created {
                  value = 1
                }
              }
            }

            math.add $sync_results.synced {
              value = 1
            }

            array.push $sync_results.containers {
              value = {
                container_number: $container.containerNumber,
                job_number: $container.jobNumber,
                lfd_status: $lfd_status,
                days_until_lfd: $days_until_lfd
              }
            }

            // Also sync to local Xano container_track table
            db.query "container_track" {
              where = $db.container_track.container_number == $container.containerNumber
              return = {type: "single"}
              description = "Check if container exists in Xano"
            } as $existing_xano

            var $xano_container_data {
              value = {
                container_number: $container.containerNumber,
                master_bl: $container.masterBL,
                job_number: $container.jobNumber,
                stg_reference: $container.stgReference,
                vessel_name: $container.vesselName,
                vessel_eta: $container.vesselETA,
                discharge_date: $container.dischargeDate,
                available_at_pier: $container.availableAtPier,
                available_at_cfs: $container.availableAtCFS,
                available_at_stg: $container.availableAtSTG,
                date_in: $container.dateIn,
                strip_date: $container.stripDate,
                dispatched_date: $container.dispatchedDate,
                outgated_date: $container.outgatedDate,
                return_empty_date: $container.returnEmptyDate,
                pier_lfd: $container.pierLFD,
                lcl_free_time_expires: $container.lclFreeTimeExpires,
                go_date: $container.goDate,
                appointment_date: $container.appointmentDate,
                location: $container.location,
                customer_reference: $container.customerReference,
                cfs_station: $container.cfsStation,
                cfs_location: $container.cfsLocation,
                days_until_lfd: $days_until_lfd,
                lfd_status: $lfd_status,
                lfd_exceeded: ($days_until_lfd != null && $days_until_lfd < 0),
                last_stg_sync: now,
                raw_stg_data: $container,
                stg_customer_code: $input.customer_code,
                updated_at: now,
                ata: $container.ata
              }
              description = "Mapped container data for Xano"
            }

            conditional {
              if ($existing_xano != null) {
                db.patch "container_track" {
                  field_name = "id"
                  field_value = $existing_xano.id
                  data = $xano_container_data
                  description = "Update existing container in Xano"
                } as $updated_xano
              }
              else {
                db.add "container_track" {
                  data = $xano_container_data
                  description = "Create new container in Xano"
                } as $created_xano
              }
            }
          }

          catch {
            array.push $sync_results.errors {
              value = {
                container: $container.containerNumber,
                job_number: $container.jobNumber,
                error: $error.message
              }
            }
          }
        }
      }
    }

    debug.log {
      value = {
        event: "stg_sync_complete",
        synced: $sync_results.synced,
        created: $sync_results.created,
        updated: $sync_results.updated,
        errors: $sync_results.errors|count,
        customer_code: $input.customer_code
      }
      description = "Log sync operation results"
    }
  }

  response = $sync_results
}
