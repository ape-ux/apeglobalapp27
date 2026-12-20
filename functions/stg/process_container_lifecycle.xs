// Process container lifecycle and calculate days in current stage
function "stg/process_container_lifecycle" {
  description = "Calculate lifecycle stage and days spent in current stage"

  input {
    int container_id {
      table = "stg_container_arrival"
      description = "Container arrival record ID"
    }
  }

  stack {
    // Get container record
    db.get stg_container_arrival {
      field_name = "id"
      field_value = $input.container_id
    } as $container

    var $lifecycle_stage {
      value = "EN_ROUTE"
      description = "Current lifecycle stage"
    }

    var $stage_start_date {
      value = $container.created_at
      description = "When container entered current stage"
    }

    var $is_complete {
      value = false
      description = "Whether container journey is complete"
    }

    // Determine lifecycle stage based on most recent milestone
    conditional {
      if ($container.dispatched_date) {
        var.update $lifecycle_stage {
          value = "DISPATCHED"
        }

        var.update $stage_start_date {
          value = $container.dispatched_date
        }

        var.update $is_complete {
          value = true
        }
      }

      elseif ($container.outgated_date) {
        var.update $lifecycle_stage {
          value = "AVAILABLE_PICKUP"
        }

        var.update $stage_start_date {
          value = $container.outgated_date
        }
      }

      elseif ($container.strip_date) {
        var.update $lifecycle_stage {
          value = "STRIPPED"
        }

        var.update $stage_start_date {
          value = $container.strip_date
        }
      }

      elseif ($container.available_at_cfs) {
        var.update $lifecycle_stage {
          value = "AT_CFS"
        }

        var.update $stage_start_date {
          value = $container.available_at_cfs
        }
      }

      elseif ($container.available_at_pier) {
        var.update $lifecycle_stage {
          value = "AT_PIER"
        }

        var.update $stage_start_date {
          value = $container.available_at_pier
        }
      }

      elseif ($container.discharge_date) {
        var.update $lifecycle_stage {
          value = "DISCHARGED"
        }

        var.update $stage_start_date {
          value = $container.discharge_date
        }
      }

      else_if ($container.ata) {
        var.update $lifecycle_stage {
          value = "ARRIVED_PORT"
        }

        var.update $stage_start_date {
          value = $container.ata
        }
      }
    }

    // Calculate days in current stage
    var $now_timestamp {
      value = now|timestamp
    }

    var $stage_start_timestamp {
      value = $stage_start_date|timestamp
    }

    var $seconds_in_stage {
      value = $now_timestamp - $stage_start_timestamp
    }

    var $days_in_stage {
      value = ($seconds_in_stage / 86400)|round
    }

    // Determine if stuck in stage
    var $is_stuck {
      value = false
      description = "Whether container is stuck in current stage"
    }

    var $expected_days_in_stage {
      value = 999
      description = "Expected max days in this stage"
    }

    // Set expected days based on stage
    conditional {
      if ($lifecycle_stage == "ARRIVED_PORT") {
        var.update $expected_days_in_stage {
          value = 2
        }
      }

      else_if ($lifecycle_stage == "DISCHARGED") {
        var.update $expected_days_in_stage {
          value = 1
        }
      }

      else_if ($lifecycle_stage == "AT_PIER") {
        var.update $expected_days_in_stage {
          value = 3
        }
      }

      else_if ($lifecycle_stage == "AT_CFS") {
        var.update $expected_days_in_stage {
          value = 5
        }
      }

      else_if ($lifecycle_stage == "STRIPPED") {
        var.update $expected_days_in_stage {
          value = 2
        }
      }

      else_if ($lifecycle_stage == "AVAILABLE_PICKUP") {
        var.update $expected_days_in_stage {
          value = 3
        }
      }
    }

    conditional {
      if ($days_in_stage > $expected_days_in_stage && $is_complete == false) {
        var.update $is_stuck {
          value = true
        }
      }
    }

    // Update container record
    db.patch stg_container_arrival {
      field_name = "id"
      field_value = $input.container_id
      data = {
        lifecycle_stage: $lifecycle_stage
        days_in_current_stage: $days_in_stage
        updated_at: now
      }
    } as $updated_container

    var $result {
      value = {
        lifecycle_stage: $lifecycle_stage
        days_in_stage: $days_in_stage
        is_stuck: $is_stuck
        is_complete: $is_complete
        expected_days: $expected_days_in_stage
      }
    }
  }

  response = $result
}
