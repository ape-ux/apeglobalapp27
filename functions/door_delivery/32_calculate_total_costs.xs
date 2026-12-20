// Calculate total door delivery costs including STG and IPI fees
// Calculates total door delivery quote including ocean freight, inland transport, STG storage costs, and IPI processing fees
function "door_delivery/calculate_total_costs" {
  input {
    text vehicle_type filters=trim
    text port_of_entry filters=trim
    decimal ocean_freight
    decimal inland_transport
    decimal stg_daily_rate?
    int estimated_storage_days?
  }

  stack {
    var $daily_rate {
      value = ($input.stg_daily_rate != null) ? $input.stg_daily_rate : 25.00
    }
  
    var $storage_days {
      value = ($input.estimated_storage_days != null) ? $input.estimated_storage_days : 3
    }
  
    var $stg_cost {
      value = $daily_rate * $storage_days
    }
  
    var $ipi_cost {
      value = 150
    }
  
    var $vehicle_lower {
      value = $input.vehicle_type|to_lower
    }
  
    var $port_upper {
      value = $input.port_of_entry|to_upper
    }
  
    conditional {
      if ($port_upper == "LAX") {
        switch ($vehicle_lower) {
          case ("sedan") {
            var.update $ipi_cost {
              value = 125
            }
          } break
        
          case ("suv") {
            var.update $ipi_cost {
              value = 150
            }
          } break
        
          case ("truck") {
            var.update $ipi_cost {
              value = 175
            }
          } break
        
          case ("van") {
            var.update $ipi_cost {
              value = 160
            }
          } break
        
          case ("motorcycle") {
            var.update $ipi_cost {
              value = 75
            }
          } break
        
          default {
            var.update $ipi_cost {
              value = 150
            }
          }
        }
      }
    
      elseif ($port_upper == "NYC") {
        switch ($vehicle_lower) {
          case ("sedan") {
            var.update $ipi_cost {
              value = 135
            }
          } break
        
          case ("suv") {
            var.update $ipi_cost {
              value = 165
            }
          } break
        
          case ("truck") {
            var.update $ipi_cost {
              value = 195
            }
          } break
        
          case ("van") {
            var.update $ipi_cost {
              value = 175
            }
          } break
        
          case ("motorcycle") {
            var.update $ipi_cost {
              value = 85
            }
          } break
        
          default {
            var.update $ipi_cost {
              value = 165
            }
          }
        }
      }
    }
  
    var $total_quote {
      value = $input.ocean_freight + $input.inland_transport + $stg_cost + $ipi_cost
    }
  }

  response = {
    stg_cost           : $stg_cost
    ipi_cost           : $ipi_cost
    total_quote        : $total_quote
    breakdown          : ```
      {
        ocean_freight: $input.ocean_freight
        inland_transport: $input.inland_transport
        storage: $stg_cost
        ipi: $ipi_cost
        total: $total_quote
      }
      ```
    calculation_details: ```
      {
        stg_daily_rate: $daily_rate
        estimated_storage_days: $storage_days
        vehicle_type: $vehicle_lower
        port_of_entry: $port_upper
      }
      ```
  }
}