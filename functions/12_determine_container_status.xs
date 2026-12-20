// Determine container status based on milestone dates
function determine_container_status {
  input {
    timestamp dispatched_date?
    timestamp strip_date?
    timestamp go_date?
    timestamp available_at_stg?
    timestamp date_in?
    timestamp available_at_pier?
    timestamp ata?
    timestamp vessel_eta?
    timestamp delivered_date?
    text cargo_on_hold?
  }

  stack {
    var $status {
      value = "PENDING"
    }
  
    conditional {
      if ($input.delivered_date != null) {
        var.update $status {
          value = "DELIVERED"
        }
      }
    
      elseif ($input.cargo_on_hold == "Y") {
        var.update $status {
          value = "ON_HOLD"
        }
      }
    
      elseif ($input.dispatched_date != null) {
        var.update $status {
          value = "IN_TRANSIT_DOOR"
        }
      }
    
      elseif ($input.strip_date != null && $input.go_date != null) {
        var.update $status {
          value = "AVAILABLE"
        }
      }
    
      elseif ($input.strip_date != null) {
        var.update $status {
          value = "STRIPPED"
        }
      }
    
      elseif ($input.available_at_stg != null || $input.date_in != null) {
        var.update $status {
          value = "AT_CFS"
        }
      }
    
      elseif ($input.available_at_pier != null) {
        var.update $status {
          value = "AT_PIER"
        }
      }
    
      elseif ($input.ata != null) {
        var.update $status {
          value = "ARRIVED"
        }
      }
    
      elseif ($input.vessel_eta != null) {
        var.update $status {
          value = "EN_ROUTE"
        }
      }
    }
  }

  response = $status
}