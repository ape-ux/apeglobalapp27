// Auto-create or update tasks based on container status
// Called by sync task after container upsert
function "stg/upsert_task_from_container" {
  inputs {
    int container_id
    text container_number
    text alert_status
    text lifecycle_stage
    json cfs_lot_details?
    int days_until_lfd?
  }

  stack {
    var $tasks_created {
      value = 0
    }

    // Rule 1: OVERDUE containers need URGENT_RECOVERY task
    conditional {
      if ($inputs.alert_status == "OVERDUE") {
        // Check if task already exists
        db.query stg_task {
          where = (
            $db.stg_task.stg_container_arrival_id == $inputs.container_id &&
            $db.stg_task.task_type == "URGENT_RECOVERY" &&
            $db.stg_task.status != "DONE" &&
            $db.stg_task.status != "CANCELLED"
          )
          return = {type: "single"}
        } as $existing_urgent_task

        conditional {
          if (!$existing_urgent_task) {
            db.add stg_task {
              data = {
                stg_container_arrival_id: $inputs.container_id
                container_number        : $inputs.container_number
                task_type               : "URGENT_RECOVERY"
                priority                : 5
                status                  : "OPEN"
                title                   : "URGENT: LFD Exceeded - " & $inputs.container_number
                description             : "Last Free Day has passed. Immediate action required to avoid demurrage charges."
                due_at                  : now
                created_at              : now
              }
            }

            math.add $tasks_created {
              value = $tasks_created + 1
            }
          }
        }
      }
    }

    // Rule 2: CRITICAL status needs SCHEDULE_PICKUP task
    conditional {
      if ($inputs.alert_status == "CRITICAL" && $inputs.lifecycle_stage != "DISPATCHED") {
        // Check if task already exists
        db.query stg_task {
          where = (
            $db.stg_task.stg_container_arrival_id == $inputs.container_id &&
            $db.stg_task.task_type == "SCHEDULE_PICKUP" &&
            $db.stg_task.status != "DONE" &&
            $db.stg_task.status != "CANCELLED"
          )
          return = {type: "single"}
        } as $existing_pickup_task

        conditional {
          if (!$existing_pickup_task) {
            var $due_date {
              value = now|timestamp_add_days:1
            }

            db.add stg_task {
              data = {
                stg_container_arrival_id: $inputs.container_id
                container_number        : $inputs.container_number
                task_type               : "SCHEDULE_PICKUP"
                priority                : 4
                status                  : "OPEN"
                title                   : "CRITICAL: Schedule Pickup - " & $inputs.container_number
                description             : "Container has " & $inputs.days_until_lfd & " day(s) until LFD. Schedule pickup immediately."
                due_at                  : $due_date
                created_at              : now
              }
            }

            math.add $tasks_created {
              value = $tasks_created + 1
            }
          }
        }
      }
    }

    // Rule 3: WARNING status needs BOOK_TRUCKER task
    conditional {
      if ($inputs.alert_status == "WARNING" && $inputs.lifecycle_stage == "AT_CFS") {
        db.query stg_task {
          where = (
            $db.stg_task.stg_container_arrival_id == $inputs.container_id &&
            $db.stg_task.task_type == "BOOK_TRUCKER" &&
            $db.stg_task.status != "DONE" &&
            $db.stg_task.status != "CANCELLED"
          )
          return = {type: "single"}
        } as $existing_trucker_task

        conditional {
          if (!$existing_trucker_task) {
            var $due_date {
              value = now|timestamp_add_days:2
            }

            db.add stg_task {
              data = {
                stg_container_arrival_id: $inputs.container_id
                container_number        : $inputs.container_number
                task_type               : "BOOK_TRUCKER"
                priority                : 3
                status                  : "OPEN"
                title                   : "Book Trucker - " & $inputs.container_number
                description             : "Container available at CFS. " & $inputs.days_until_lfd & " day(s) until LFD. Book trucker."
                due_at                  : $due_date
                created_at              : now
              }
            }

            math.add $tasks_created {
              value = $tasks_created + 1
            }
          }
        }
      }
    }

    // Rule 4: Check for holds in cfsLotDetails
    conditional {
      if ($inputs.cfs_lot_details) {
        foreach ($inputs.cfs_lot_details as $lot) {
          // Check if lot has cargo hold
          conditional {
            if ($lot.pickUpRequirements && $lot.pickUpRequirements.cargoOnHold == "Y") {
              // Check if RESOLVE_HOLD task exists
              db.query stg_task {
                where = (
                  $db.stg_task.stg_container_arrival_id == $inputs.container_id &&
                  $db.stg_task.task_type == "RESOLVE_HOLD" &&
                  $db.stg_task.status != "DONE" &&
                  $db.stg_task.status != "CANCELLED"
                )
                return = {type: "single"}
              } as $existing_hold_task

              conditional {
                if (!$existing_hold_task) {
                  var $hold_reason {
                    value = $lot.pickUpRequirements.holdReason || "Unknown hold"
                  }

                  db.add stg_task {
                    data = {
                      stg_container_arrival_id: $inputs.container_id
                      container_number        : $inputs.container_number
                      task_type               : "RESOLVE_HOLD"
                      priority                : 4
                      status                  : "OPEN"
                      title                   : "Resolve Hold - " & $inputs.container_number
                      description             : "Cargo hold detected: " & $hold_reason
                      due_at                  : now|timestamp_add_days:1
                      metadata                : {
                        lot_number : $lot.lotNumber
                        hold_reason: $hold_reason
                      }
                      created_at: now
                    }
                  }

                  math.add $tasks_created {
                    value = $tasks_created + 1
                  }
                }
              }
            }
          }

          // Check for customs hold
          conditional {
            if ($lot.pickUpRequirements && !$lot.pickUpRequirements.customsReleaseFlag) {
              db.query stg_task {
                where = (
                  $db.stg_task.stg_container_arrival_id == $inputs.container_id &&
                  $db.stg_task.task_type == "CUSTOMS_HOLD" &&
                  $db.stg_task.status != "DONE" &&
                  $db.stg_task.status != "CANCELLED"
                )
                return = {type: "single"}
              } as $existing_customs_task

              conditional {
                if (!$existing_customs_task) {
                  db.add stg_task {
                    data = {
                      stg_container_arrival_id: $inputs.container_id
                      container_number        : $inputs.container_number
                      task_type               : "CUSTOMS_HOLD"
                      priority                : 4
                      status                  : "OPEN"
                      title                   : "Customs Release Pending - " & $inputs.container_number
                      description             : "Customs release not yet received. Follow up required."
                      due_at                  : now|timestamp_add_days:1
                      metadata                : {lot_number: $lot.lotNumber}
                      created_at              : now
                    }
                  }

                  math.add $tasks_created {
                    value = $tasks_created + 1
                  }
                }
              }
            }
          }
        }
      }
    }

    // Return summary
    return {
      tasks_created: $tasks_created
      container_id : $inputs.container_id
    }
  }
}
