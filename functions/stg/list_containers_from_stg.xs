// Fetch container list from STG API
// Wrapper for /allcontainerswcfs or /allcontainers endpoints
function "stg/list_containers_from_stg" {
  inputs {
    text customer_code?="5858L"
    text cfs_code?
  }

  stack {
    // Determine which endpoint to call
    var $endpoint_url {
      value = "https://prodapi.stgusa.com/validation/"
    }

    conditional {
      if ($inputs.cfs_code) {
        var.update $endpoint_url {
          value = $endpoint_url & "allcontainerswcfs/" & $inputs.customer_code & "/" & $inputs.cfs_code
        }
      }
      else {
        var.update $endpoint_url {
          value = $endpoint_url & "allcontainers/" & $inputs.customer_code
        }
      }
    }

    // Call STG API
    api.request {
      url     = $endpoint_url
      method  = "GET"
      headers = {
        "STG-VALIDATION-API-KEY": $env.STG_VALIDATION_KEY
        "Accept"                : "application/json"
      }
    } as $stg_response

    // Check response
    conditional {
      if ($stg_response.status_code != 200) {
        return {
          success   : false
          error     : "STG API returned status " & $stg_response.status_code
          containers: []
          count     : 0
        }
      }
    }

    var $containers {
      value = $stg_response.body || []
    }

    // Return container list
    return {
      success   : true
      error     : null
      containers: $containers
      count     : $containers|count
      cfs_code  : $inputs.cfs_code
    }
  }
}
