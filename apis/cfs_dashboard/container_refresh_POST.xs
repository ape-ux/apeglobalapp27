// POST /cfs/containers/:container_number/refresh - Manual container refresh
api "POST /containers/:container_number/refresh" {
  metadata {
    description = "Manually refresh container data from STG API"
  }

  inputs {
    text container_number
    text customer_code?="5858L"
  }

  stack {
    // Call STG API to get container detail
    api.request {
      url     = "https://prodapi.stgusa.com/validation/container/" & $inputs.container_number & "?custCode=" & $inputs.customer_code
      method  = "GET"
      headers = {
        "STG-VALIDATION-API-KEY": $env.STG_VALIDATION_KEY
        "Accept"                : "application/json"
      }
    } as $stg_response

    // Check if API call was successful
    conditional {
      if ($stg_response.status_code != 200) {
        response.json {
          status_code = $stg_response.status_code
          error       = "STG API error"
          message     = "Failed to fetch container from STG API"
          details     = $stg_response.body
        }
      }
    }

    var $container_data {
      value = $stg_response.body
    }

    // Check if container exists in our database
    db.query stg_container_arrival {
      where  = $db.stg_container_arrival.container_number == $inputs.container_number
      return = {type: "single"}
    } as $existing_container

    // Determine lifecycle stage
    var $lifecycle_stage {
      value = "EN_ROUTE"
    }

    conditional {
      if ($container_data.dispatchedDate) {
        var.update $lifecycle_stage {
          value = "DISPATCHED"
        }
      }
      elseif ($container_data.stripDate) {
        var.update $lifecycle_stage {
          value = "STRIPPED"
        }
      }
      elseif ($container_data.availableAtSTG || $container_data.dateIn) {
        var.update $lifecycle_stage {
          value = "AT_CFS"
        }
      }
      elseif ($container_data.availableAtPier) {
        var.update $lifecycle_stage {
          value = "AT_PIER"
        }
      }
      elseif ($container_data.dischargDate) {
        var.update $lifecycle_stage {
          value = "DISCHARGED"
        }
      }
      elseif ($container_data.ata) {
        var.update $lifecycle_stage {
          value = "ARRIVED_PORT"
        }
      }
    }

    // Calculate LFD status using existing function
    function.run "stg/calculate_free_time_status" {
      input = {
        pier_lfd              : $container_data.pierLFD
        lcl_free_time_expires : $container_data.lclfreeTimeExpires
        outgated_date         : $container_data.outgatedDate
      }
    } as $lfd_status_result

    // Prepare upsert data
    var $upsert_data {
      value = {
        container_number       : $container_data.containerNumber
        master_bill_number     : $container_data.masterBillNumber
        job_number             : $container_data.jobNumber
        stg_customer_code      : $inputs.customer_code
        cfs_code               : $container_data.cfsCode
        vessel_name            : $container_data.vesselName
        vessel_eta             : $container_data.vesselETA ? ($container_data.vesselETA|timestamp) : null
        ata                    : $container_data.ata ? ($container_data.ata|timestamp) : null
        discharge_date         : $container_data.dischargDate ? ($container_data.dischargDate|timestamp) : null
        available_at_pier      : $container_data.availableAtPier ? ($container_data.availableAtPier|timestamp) : null
        available_at_cfs       : ($container_data.availableAtSTG || $container_data.dateIn) ? (($container_data.availableAtSTG || $container_data.dateIn)|timestamp) : null
        strip_date             : $container_data.stripDate ? ($container_data.stripDate|timestamp) : null
        go_date                : $container_data.goDate ? ($container_data.goDate|timestamp) : null
        appointment_date       : $container_data.appointmentDate ? ($container_data.appointmentDate|timestamp) : null
        dispatched_date        : $container_data.dispatchedDate ? ($container_data.dispatchedDate|timestamp) : null
        outgated_date          : $container_data.outgatedDate ? ($container_data.outgatedDate|timestamp) : null
        pier_lfd               : $container_data.pierLFD ? ($container_data.pierLFD|date) : null
        lcl_free_time_expires  : $container_data.lclfreeTimeExpires ? ($container_data.lclfreeTimeExpires|date) : null
        lifecycle_stage        : $lifecycle_stage
        days_until_pier_lfd    : $lfd_status_result.days_to_pier_lfd
        days_until_warehouse_lfd: $lfd_status_result.days_to_warehouse_lfd
        alert_status           : $lfd_status_result.lfd_status
        pier_lfd_exceeded      : $lfd_status_result.pier_lfd_exceeded
        warehouse_lfd_exceeded : $lfd_status_result.warehouse_lfd_exceeded
        location               : $container_data.location
        customer_reference     : $container_data.customerReference
        cfs_lot_details        : $container_data.cfsLotDetails
        raw_stg_response       : $container_data
        last_stg_sync          : now
        updated_at             : now
        is_active              : true
      }
    }

    var $container_id {
      value = null
    }

    // Upsert container
    conditional {
      if ($existing_container) {
        // Update existing
        db.patch stg_container_arrival {
          field_name  = "id"
          field_value = $existing_container.id
          data        = $upsert_data
        } as $updated_container

        var.update $container_id {
          value = $existing_container.id
        }

        // Log event if status changed
        conditional {
          if ($existing_container.alert_status != $lfd_status_result.lfd_status) {
            db.add stg_container_event {
              data = {
                stg_container_arrival_id: $container_id
                container_number        : $inputs.container_number
                event_type              : "LFD_STATUS_CHANGED"
                payload                 : {
                  old: $existing_container.alert_status
                  new: $lfd_status_result.lfd_status
                }
                event_at: now
              }
            }
          }
        }
      }
      else {
        // Create new
        var.update $upsert_data.created_at {
          value = now
        }

        db.add stg_container_arrival {
          data = $upsert_data
        } as $new_container

        var.update $container_id {
          value = $new_container.id
        }
      }
    }

    // Log manual refresh event
    db.add stg_container_event {
      data = {
        stg_container_arrival_id: $container_id
        container_number        : $inputs.container_number
        event_type              : "MANUAL_REFRESH"
        payload                 : {refreshed_at: now}
        event_at                : now
      }
    }

    // Return success response
    response.json {
      status_code = 200
      message     = "Container refreshed successfully"
      data        = {
        container_number: $inputs.container_number
        lifecycle_stage : $lifecycle_stage
        alert_status    : $lfd_status_result.lfd_status
        last_sync       : now
      }
    }
  }
}
