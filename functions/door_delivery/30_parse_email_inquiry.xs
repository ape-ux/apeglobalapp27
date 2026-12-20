// Parse door delivery inquiry email to extract customer and vehicle information
// Parses email body text to extract delivery ZIP code, customer info, and vehicle details for door delivery quotes
function "door_delivery/parse_email_inquiry" {
  input {
    text email_body filters=trim
    text email_from? filters=trim
  }

  stack {
    var $zip_pattern {
      value = "/zip(?:\\s+code)?:\\s*(\\d{5})/i"
    }
  
    var $zip_matches {
      value = $zip_pattern
        |regex_get_all_matches:$input.email_body
    }
  
    var $delivery_zip {
      value = (($zip_matches|count) > 0) ? $zip_matches[1][0] : null
    }
  
    var $address_pattern {
      value = "/address:\\s*([^\\n]+)/i"
    }
  
    var $address_matches {
      value = $address_pattern
        |regex_get_all_matches:$input.email_body
    }
  
    var $delivery_address {
      value = (($address_matches|count) > 0) ? ($address_matches[1][0]|trim) : null
    }
  
    var $name_pattern {
      value = "/name:\\s*([^\\n]+)/i"
    }
  
    var $name_matches {
      value = $name_pattern
        |regex_get_all_matches:$input.email_body
    }
  
    var $customer_name {
      value = (($name_matches|count) > 0) ? ($name_matches[1][0]|trim) : null
    }
  
    var $email_pattern {
      value = "/email:\\s*([^\\s\\n]+)/i"
    }
  
    var $email_matches {
      value = $email_pattern
        |regex_get_all_matches:$input.email_body
    }
  
    var $customer_email {
      value = (($email_matches|count) > 0) ? ($email_matches[1][0]|trim|to_lower) : $input.email_from
    }
  
    var $phone_pattern {
      value = "/phone:\\s*([^\\n]+)/i"
    }
  
    var $phone_matches {
      value = $phone_pattern
        |regex_get_all_matches:$input.email_body
    }
  
    var $customer_phone {
      value = (($phone_matches|count) > 0) ? ($phone_matches[1][0]|trim) : null
    }
  
    var $vin_pattern {
      value = "/vin:\\s*([A-HJ-NPR-Z0-9]{17})/i"
    }
  
    var $vin_matches {
      value = $vin_pattern
        |regex_get_all_matches:$input.email_body
    }
  
    var $vehicle_vin {
      value = (($vin_matches|count) > 0) ? ($vin_matches[1][0]|to_upper) : null
    }
  
    var $year_pattern {
      value = "/year:\\s*(\\d{4})/i"
    }
  
    var $year_matches {
      value = $year_pattern
        |regex_get_all_matches:$input.email_body
    }
  
    var $vehicle_year {
      value = (($year_matches|count) > 0) ? ($year_matches[1][0]|to_int) : null
    }
  
    var $make_pattern {
      value = "/make:\\s*([^\\n]+)/i"
    }
  
    var $make_matches {
      value = $make_pattern
        |regex_get_all_matches:$input.email_body
    }
  
    var $vehicle_make {
      value = (($make_matches|count) > 0) ? ($make_matches[1][0]|trim) : null
    }
  
    var $model_pattern {
      value = "/model:\\s*([^\\n]+)/i"
    }
  
    var $model_matches {
      value = $model_pattern
        |regex_get_all_matches:$input.email_body
    }
  
    var $vehicle_model {
      value = (($model_matches|count) > 0) ? ($model_matches[1][0]|trim) : null
    }
  
    var $type_pattern {
      value = "/type:\\s*([^\\n]+)/i"
    }
  
    var $type_matches {
      value = $type_pattern
        |regex_get_all_matches:$input.email_body
    }
  
    var $vehicle_type {
      value = (($type_matches|count) > 0) ? ($type_matches[1][0]|trim|to_lower) : "sedan"
    }
  
    var $is_valid {
      value = ($delivery_zip != null && $customer_email != null)
    }
  
    var $validation_errors {
      value = []
    }
  
    conditional {
      if ($delivery_zip == null) {
        array.push $validation_errors {
          value = "Missing delivery ZIP code"
        }
      }
    }
  
    conditional {
      if ($customer_email == null) {
        array.push $validation_errors {
          value = "Missing customer email"
        }
      }
    }
  }

  response = {
    is_valid         : $is_valid
    validation_errors: $validation_errors
    parsed_data      : ```
      {
        delivery_zip_code: $delivery_zip
        delivery_address : $delivery_address
        customer_name    : $customer_name
        customer_email   : $customer_email
        customer_phone   : $customer_phone
        vehicle_vin      : $vehicle_vin
        vehicle_year     : $vehicle_year
        vehicle_make     : $vehicle_make
        vehicle_model    : $vehicle_model
        vehicle_type     : $vehicle_type
      }
      ```
  }
}