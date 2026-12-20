// Find nearest CFS (Container Freight Station) facility to delivery coordinates
// Wrapper around newton/find_closest_stg with additional validation
function "newton/find_nearest_cfs" {
  input {
    decimal latitude
    decimal longitude
  }

  stack {
    // Validate coordinates are provided
    precondition ($input.latitude != null && $input.longitude != null) {
      error_type = "inputerror"
      error = {
        code: "MISSING_COORDINATES",
        message: "Latitude and longitude are required"
      }
    }

    // Validate latitude range (US continental)
    precondition ($input.latitude >= 24 && $input.latitude <= 50) {
      error_type = "inputerror"
      error = {
        code: "INVALID_LATITUDE",
        message: "Latitude out of US continental range (24-50)"
      }
    }

    // Validate longitude range (US continental)
    precondition ($input.longitude >= -125 && $input.longitude <= -65) {
      error_type = "inputerror"
      error = {
        code: "INVALID_LONGITUDE",
        message: "Longitude out of US continental range (-125 to -65)"
      }
    }

    // Find closest CFS using existing function
    function.run "newton/find_closest_stg" {
      input = {
        delivery_lat: $input.latitude,
        delivery_lng: $input.longitude
      }
    } as $closest

    // Validate result
    precondition ($closest.location != null) {
      error_type = "notfound"
      error = {
        code: "NO_CFS_FOUND",
        message: "No CFS facility found near coordinates"
      }
    }

    var $cfs {
      value = $closest.location
    }

    var $distance {
      value = $closest.distance_miles
    }

    // Validate CFS has required fields
    var $cfs_code {
      value = $cfs|get:"code":null
    }

    precondition ($cfs_code != null && ($cfs_code|strlen) > 0) {
      error_type = "standard"
      error = {
        code: "INVALID_CFS_DATA",
        message: "CFS facility missing required code"
      }
    }

    var $port_affiliation {
      value = $cfs|get:"port_affiliation":null
    }

    precondition ($port_affiliation != null && ($port_affiliation|strlen) > 0) {
      error_type = "standard"
      error = {
        code: "INVALID_CFS_DATA",
        message: "CFS facility missing port affiliation"
      }
    }
  }

  response = {
    success: true,
    cfs: {
      id: $cfs|get:"id":null,
      code: $cfs|get:"code":null,
      name: $cfs|get:"name":null,
      address: $cfs|get:"address":null,
      city: $cfs|get:"city":null,
      state: $cfs|get:"state":null,
      zip_code: $cfs|get:"zip_code":null,
      gateway: $port_affiliation,
      latitude: $cfs|get:"latitude":null,
      longitude: $cfs|get:"longitude":null,
      free_time_days: $cfs|get:"free_time_days":3,
      daily_storage_rate: $cfs|get:"daily_storage_rate":25
    },
    distance_miles: $distance|round:2
  }
}
