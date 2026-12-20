function update_stg_location_latlng {
  input {
  }

  stack {
    db.query stg_location {
      where = ($db.stg_location.latitude == null || $db.stg_location.longitude == null)
      return = {type: "list"}
    } as $missing_coords
  
    foreach ($missing_coords.items) {
      each as $loc {
        function.run "api/geocode_zipcode" {
          input = {
            zipCode: $loc.zip_code
            country: ($loc.state == "PR" ? "PR" : "US")
          }
        } as $geo_result
      
        conditional {
          if ($geo_result.response && $geo_result.response.result) {
            var $g {
              value = $geo_result.response.result
            }
          
            db.edit stg_location {
              field_name = "id"
              field_value = $loc.id
              data = {
                latitude : $g.lat
                longitude: $g.lng
                city     : $g.city
                state    : $g.state
                country  : $g.country
              }
            }
          }
        }
      }
    }
  }

  response = {success: true, updated: $missing_coords.items|count}
}