// Updates geographical coordinates for STG locations, partners, and facility fees.
function "tasks/update_stg_coordinates" {
  input {
  }

  stack {
    db.query stg_location {
      where = $db.stg_location.zip_code != ""
      return = {type: "list"}
    } as $stg_locations
  
    foreach ($stg_locations) {
      each as $location {
        function.run "api/geocode_zipcode" {
          input = {zipCode: $location.zip_code}
        } as $geo_result
      
        conditional {
          if ($geo_result) {
            db.edit stg_location {
              field_name = "id"
              field_value = $location.id
              data = {
                latitude : $geo_result.latitude
                longitude: $geo_result.longitude
              }
            }
          }
        }
      }
    }
  
    db.query stg_partner_locations {
      where = $db.stg_partner_locations.ZIP != ""
      return = {type: "list"}
    } as $partner_locations
  
    foreach ($partner_locations) {
      each as $partner {
        function.run "api/geocode_zipcode" {
          input = {zipCode: $partner.ZIP}
        } as $partner_geo
      
        conditional {
          if ($partner_geo) {
            db.edit stg_partner_locations {
              field_name = "id"
              field_value = $partner.id
              data = {
                latitude : $partner_geo.latitude
                longitude: $partner_geo.longitude
              }
            }
          }
        }
      }
    }
  
    db.query stg_facility_fees {
      return = {type: "list"}
    } as $facility_fees
  
    foreach ($facility_fees) {
      each as $fee {
        db.query stg_location {
          where = $db.stg_location.port_affiliation == $fee.port_affiliation
          return = {type: "single"}
        } as $matched_location
      
        conditional {
          if ($matched_location) {
            db.edit stg_facility_fees {
              field_name = "id"
              field_value = $fee.id
              data = {
                latitude : $matched_location.latitude
                longitude: $matched_location.longitude
              }
            }
          }
        }
      }
    }
  }

  response = {success: true}
}