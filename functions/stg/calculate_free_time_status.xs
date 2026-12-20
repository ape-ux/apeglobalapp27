// Calculate free time status and days remaining for a container
function "stg/calculate_free_time_status" {
  description = "Calculate warehouse/pier LFD status and days remaining"

  input {
    date lfd_date? {
      description = "Last Free Day date"
    }

    timestamp reference_date?=now {
      description = "Reference date for calculation (defaults to now)"
    }
  }

  stack {
    var $result {
      value = {
        days_remaining: null
        status: "OK"
        is_exceeded: false
        message: null
      }
      description = "Calculation result"
    }

    conditional {
      if ($input.lfd_date) {
        // Calculate days remaining
        var $today {
          value = $input.reference_date|date
        }

        var $lfd_timestamp {
          value = $input.lfd_date|timestamp
        }

        var $today_timestamp {
          value = $today|timestamp
        }

        var $days_diff {
          value = ($lfd_timestamp - $today_timestamp) / 86400
          description = "Days difference in seconds converted to days"
        }

        var $days_remaining {
          value = $days_diff|round
        }

        var.update $result.days_remaining {
          value = $days_remaining
        }

        // Determine status
        conditional {
          if ($days_remaining < 0) {
            var.update $result.status {
              value = "OVERDUE"
            }

            var.update $result.is_exceeded {
              value = true
            }

            var $days_overdue {
              value = ($days_remaining * -1)|to_text
            }

            var.update $result.message {
              value = "LFD exceeded by " ~ $days_overdue ~ " days"
            }
          }

          elseif ($days_remaining == 0) {
            var.update $result.status {
              value = "CRITICAL"
            }

            var.update $result.message {
              value = "LFD is today - immediate action required"
            }
          }

          elseif ($days_remaining == 1) {
            var.update $result.status {
              value = "CRITICAL"
            }

            var.update $result.message {
              value = "LFD is tomorrow - urgent action required"
            }
          }

          elseif ($days_remaining <= 3) {
            var.update $result.status {
              value = "WARNING"
            }

            var $days_str {
              value = $days_remaining|to_string
            }

            var.update $result.message {
              value = $days_str & " days until LFD - schedule pickup soon"
            }
          }

          else {
            var.update $result.status {
              value = "OK"
            }

            var $days_str {
              value = $days_remaining|to_string
            }

            var.update $result.message {
              value = $days_str & " days until LFD"
            }
          }
        }
      }

      else {
        var.update $result.message {
          value = "No LFD date available"
        }
      }
    }
  }

  response = $result
}
