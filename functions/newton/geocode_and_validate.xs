// Geocode and validate delivery ZIP code
// Uses existing api/geocode_zipcode function and validates response
function "newton/geocode_and_validate" {
  input {
    text zip_code filters=trim
    text city? filters=trim
    text state? filters=trim
  }

  stack {
    // Validate ZIP is provided
    precondition ($input.zip_code != null && ($input.zip_code|strlen) > 0) {
      error_type = "inputerror"
      error = {
        code: "MISSING_ZIP",
        message: "ZIP code is required"
      }
    }

    // Validate ZIP format (basic check - at least 5 characters)
    var $zip_len {
      value = $input.zip_code|strlen
    }

    precondition ($zip_len >= 5) {
      error_type = "inputerror"
      error = {
        code: "INVALID_ZIP_FORMAT",
        message: "ZIP code must be at least 5 digits"
      }
    }

    // Call geocode function
    function.run "api/geocode_zipcode" {
      input = {
        zipCode: $input.zip_code,
        country: "US"
      }
    } as $geo

    // Check if geocoding was successful
    precondition ($geo.valid == true) {
      error_type = "notfound"
      error = {
        code: "GEOCODE_FAILED",
        message: "Could not geocode ZIP code"
      }
    }

    // Use provided city/state or fall back to geocoded values
    var $city {
      value = $input.city
    }

    conditional {
      if ($city == null || ($city|strlen) == 0) {
        var.update $city {
          value = $geo.city
        }
      }
    }

    var $state {
      value = $input.state
    }

    conditional {
      if ($state == null || ($state|strlen) == 0) {
        var.update $state {
          value = $geo.state
        }
      }
    }

    // Validate we have all required data
    precondition ($city != null && ($city|strlen) > 0) {
      error_type = "notfound"
      error = {
        code: "MISSING_CITY",
        message: "Could not determine city for ZIP code"
      }
    }

    precondition ($state != null && ($state|strlen) > 0) {
      error_type = "notfound"
      error = {
        code: "MISSING_STATE",
        message: "Could not determine state for ZIP code"
      }
    }
  }

  response = {
    success: true,
    zip: $input.zip_code,
    city: $city,
    state: $state,
    latitude: $geo.latitude,
    longitude: $geo.longitude,
    country: $geo.country
  }
}
