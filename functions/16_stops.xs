function Stops {
  input {
    text place_id? filters=trim
    text Type?=1 filters=trim
    text Required?=1 filters=trim
  }

  stack {
    function.run "" as $func1
    api.request {
      url = "https://places.googleapis.com/v1/places/PLACE_ID_HERE"
      method = "GET"
      headers = []
        |push:"Authorization: Bearer YOUR_API_TOKEN"
        |push:"X-Goog-FieldMask: addressComponents,formattedAddress"
        |push:"Accept: application/json"
    } as $api1
  
    debug.stop {
      value = ""
    }
  
    var $address_components {
      value = ```
        Create Variable: address_components
        = var:place_response.result.addressComponents
        Return as: address_components
        ```
    }
  
    var $street_number {
      value = ```
        Create Variable: street_number
        = {{filter(address_components, item.types[0] == "street_number")[0].longText}}
        Return as: street_number
        ```
    }
  
    var $parse_street_name {
      value = ```
        Create Variable: street_name  
        = {{filter(address_components, item.types[0] == "route")[0].longText}}
        Return as: street_name
        ```
    }
  
    var $parse_city {
      value = ```
        Create Variable: city
        = {{filter(address_components, item.types[0] == "locality")[0].longText}}
        Return as: city
        ```
    }
  
    var $parse_state {
      value = ```
        Create Variable: state
        = {{filter(address_components, item.types[0] == "administrative_area_level_1")[0].shortText}}
        Return as: state
        ```
    }
  
    var $zipcode {
      value = ```
        Create Variable: zip_code
        = {{filter(address_components, item.types[0] == "zip_code")[0].longText}}
        Return as: zip_code
        ```
    }
  
    var $parse_country {
      value = ```
        Create Variable: country
        = {{filter(address_components, item.types[0] == "country")[0].shortText}}
        Return as: country
        ```
    }
  
    var $structured_address_object {
      value = ```
        Create Variable: structured_address
        = {
            "street": "{{concat(street_number, ' ', street_name)}}",
            "city": "{{city}}",
            "state": "{{state}}",
            "postalCode": "{{postal_code}}",
            "country": "{{country}}",
            "formattedAddress": "{{place_response.result.formattedAddress}}"
          }
        Return as: structured_address
        ```
    }
  
    var $validate_address {
      value = ```
        Create Variable: validated_address
        = {
            "street": "{{if(empty(street_number), street_name, concat(street_number, ' ', street_name))}}",
            "city": "{{if(empty(city), 'Unknown', city)}}",
            "state": "{{if(empty(state), '', state)}}",
            "postalCode": "{{if(empty(postal_code), '', postal_code)}}",
            "country": "{{if(empty(country), 'US', country)}}",
            "isValid": "{{and(not(empty(city)), not(empty(postal_code)))}}"
          }
        ```
    }
  
    var $freight_address {
      value = ```
        Create Variable: freight_address
        = {
            "pickup": {
              "street": "{{validated_address.street}}",
              "city": "{{validated_address.city}}",
              "state": "{{validated_address.state}}",
              "postal": "{{validated_address.postalCode}}",
              "country": "{{validated_address.country}}"
            },
            "addressType": "commercial", // or determine from place types
            "validated": "{{validated_address.isValid}}"
          }
        ```
    }
  }

  response = {result1: $func1, api1: $api1}
}