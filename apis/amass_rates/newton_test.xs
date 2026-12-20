// Newton Test Endpoint - Test individual functions
// Use this to validate each Newton function works correctly
query newton_test verb=POST {
  description = "Test Newton workflow functions individually"
  api_group = "amass_rates"

  input {
    text test_function filters=trim {
      description = "Function to test: parse, geocode, cfs, inland, trucking, book, store, email, full"
    }
    text email_body? filters=trim
    text zip_code? filters=trim
    decimal latitude?
    decimal longitude?
    text gateway? filters=trim
    decimal cbm?=1
    decimal weight_kg?=500
  }

  stack {
    var $result {
      value = null
    }

    var $test_name {
      value = $input.test_function
    }

    var $error {
      value = null
    }

    // ═══════════════════════════════════════════════════════════
    // TEST: PARSE EMAIL
    // ═══════════════════════════════════════════════════════════
    conditional {
      if ($test_name == "parse") {
        var $test_body {
          value = $input.email_body
        }

        conditional {
          if ($test_body == null || ($test_body|strlen) < 10) {
            var.update $test_body {
              value = "Quote request for 5 CBM, 2000 kg, delivering to 33126 Miami FL. Commodity: Electronics. Consignee: ABC Corp"
            }
          }
        }

        try_catch {
          try {
            function.run "newton/parse_email_with_fallback" {
              input = {
                email_body: $test_body,
                email_from: "test@example.com",
                email_subject: "Quote Request"
              }
            } as $result
          }

          catch {
            var.update $error {
              value = "Parse function threw exception"
            }
          }
        }
      }
    }

    // ═══════════════════════════════════════════════════════════
    // TEST: GEOCODE
    // ═══════════════════════════════════════════════════════════
    conditional {
      if ($test_name == "geocode") {
        var $test_zip {
          value = $input.zip_code
        }

        conditional {
          if ($test_zip == null || ($test_zip|strlen) < 5) {
            var.update $test_zip {
              value = "33126"
            }
          }
        }

        try_catch {
          try {
            function.run "newton/geocode_and_validate" {
              input = {
                zip_code: $test_zip
              }
            } as $result
          }

          catch {
            var.update $error {
              value = "Geocode function threw exception"
            }
          }
        }
      }
    }

    // ═══════════════════════════════════════════════════════════
    // TEST: FIND CFS
    // ═══════════════════════════════════════════════════════════
    conditional {
      if ($test_name == "cfs") {
        var $test_lat {
          value = $input.latitude
        }

        var $test_lng {
          value = $input.longitude
        }

        conditional {
          if ($test_lat == null || $test_lng == null) {
            // Default to Miami coordinates
            var.update $test_lat {
              value = 25.7617
            }

            var.update $test_lng {
              value = -80.1918
            }
          }
        }

        try_catch {
          try {
            function.run "newton/find_nearest_cfs" {
              input = {
                latitude: $test_lat,
                longitude: $test_lng
              }
            } as $result
          }

          catch {
            var.update $error {
              value = "Find CFS function threw exception"
            }
          }
        }
      }
    }

    // ═══════════════════════════════════════════════════════════
    // TEST: CALCULATE INLAND
    // ═══════════════════════════════════════════════════════════
    conditional {
      if ($test_name == "inland") {
        var $test_gateway {
          value = $input.gateway
        }

        conditional {
          if ($test_gateway == null || ($test_gateway|strlen) == 0) {
            var.update $test_gateway {
              value = "MIA"
            }
          }
        }

        var $test_zip {
          value = $input.zip_code
        }

        conditional {
          if ($test_zip == null || ($test_zip|strlen) < 5) {
            var.update $test_zip {
              value = "30301"
            }
          }
        }

        try_catch {
          try {
            function.run "newton/calculate_door_delivery_quote" {
              input = {
                gateway: $test_gateway,
                destination_zip: $test_zip,
                cbm: $input.cbm,
                weight_kg: $input.weight_kg,
                distance_from_cfs_miles: 300
              }
            } as $result
          }

          catch {
            var.update $error {
              value = "Calculate inland function threw exception"
            }
          }
        }
      }
    }

    // ═══════════════════════════════════════════════════════════
    // TEST: GET TRUCKING QUOTES
    // ═══════════════════════════════════════════════════════════
    conditional {
      if ($test_name == "trucking") {
        try_catch {
          try {
            function.run "newton/get_tai_trucking_quotes" {
              input = {
                origin_zip: "33126",
                destination_zip: "30301",
                quantity: 1,
                weight_kg: $input.weight_kg,
                commodity: "General Cargo",
                customer_ref: "TEST-001"
              }
            } as $result
          }

          catch {
            var.update $error {
              value = "Get trucking quotes function threw exception"
            }
          }
        }
      }
    }

    // ═══════════════════════════════════════════════════════════
    // DEFAULT: LIST AVAILABLE TESTS
    // ═══════════════════════════════════════════════════════════
    conditional {
      if ($result == null && $error == null) {
        var.update $result {
          value = {
            message: "Please specify a test_function parameter",
            available_tests: [
              "parse - Test email parsing",
              "geocode - Test ZIP geocoding",
              "cfs - Test CFS lookup",
              "inland - Test inland cost calculation",
              "trucking - Test TAI trucking quotes"
            ],
            example: {
              test_function: "parse",
              email_body: "Quote for 5 CBM to Miami FL 33126"
            }
          }
        }
      }
    }
  }

  response = {
    test: $test_name,
    success: ($error == null && $result != null),
    error: $error,
    result: $result
  }
}
