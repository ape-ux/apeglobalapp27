// Get detailed container information from STG API
// Calls /validation/container/{containerNumber}?custCode=...
function "stg/get_container_detail" {
  inputs {
    text container_number
    text customer_code?="5858L"
  }

  stack {
    // Call STG API
    api.request {
      url     = "https://prodapi.stgusa.com/validation/container/" & $inputs.container_number & "?custCode=" & $inputs.customer_code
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
          success: false
          error  : "STG API returned status " & $stg_response.status_code
          data   : null
        }
      }
    }

    // Return container details
    return {
      success: true
      error  : null
      data   : $stg_response.body
    }
  }
}
