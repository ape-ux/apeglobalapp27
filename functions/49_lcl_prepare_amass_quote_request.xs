// Prepare Amass LCL Ocean Freight Quote Request
// For international shipments via ocean carriers
function lcl_prepare_amass_quote_request {
  input {
    text pol filters=trim
    text pod filters=trim
    decimal cbm?=1
    decimal weight_kg?=500
    int pieces?=1
    text commodity_description?="General Cargo"
    text hs_code?
    text packaging_type?=PALLET
    bool is_hazardous?
    text delivery_type?="CFS-CFS"
    text destination_zip?
    text destination_city?
    text destination_state?
    text customer_email?
  }

  stack {
    var $volumetric_weight {
      value = $input.cbm * 1000
    }
  
    var $actual_weight {
      value = $input.weight_kg
    }
  
    var $chargeable_weight {
      value = $actual_weight
    }
  
    conditional {
      if ($volumetric_weight > $actual_weight) {
        var.update $chargeable_weight {
          value = $volumetric_weight
        }
      }
    }
  
    var $pol_upper {
      value = $input.pol|to_upper
    }
  
    var $pod_upper {
      value = $input.pod|to_upper
    }
  
    var $pkg_upper {
      value = $input.packaging_type|to_upper
    }
  
    var $pol_code {
      value = $input.pol
    }
  
    var $pod_code {
      value = $input.pod
    }
  
    var $is_lax {
      value = false
    }
  
    conditional {
      if ($pol_upper|contains:"LOS ANGELES") {
        var.update $is_lax {
          value = true
        }
      }
    }
  
    conditional {
      if ($pol_upper|contains:"CARLSBAD") {
        var.update $is_lax {
          value = true
        }
      }
    }
  
    conditional {
      if ($pol_upper|contains:"SAN DIEGO") {
        var.update $is_lax {
          value = true
        }
      }
    }
  
    conditional {
      if ($pol_upper == "LAX") {
        var.update $is_lax {
          value = true
        }
      }
    }
  
    conditional {
      if ($is_lax) {
        var.update $pol_code {
          value = "LAX"
        }
      }
    }
  
    var $is_nyc {
      value = false
    }
  
    conditional {
      if ($pol_upper|contains:"NEW YORK") {
        var.update $is_nyc {
          value = true
        }
      }
    }
  
    conditional {
      if ($pol_upper|contains:"NEWARK") {
        var.update $is_nyc {
          value = true
        }
      }
    }
  
    conditional {
      if ($pol_upper|contains:"NEW JERSEY") {
        var.update $is_nyc {
          value = true
        }
      }
    }
  
    conditional {
      if ($pol_upper == "NYC") {
        var.update $is_nyc {
          value = true
        }
      }
    }
  
    conditional {
      if ($is_nyc) {
        var.update $pol_code {
          value = "NYC"
        }
      }
    }
  
    var $is_chi {
      value = false
    }
  
    conditional {
      if ($pol_upper|contains:"CHICAGO") {
        var.update $is_chi {
          value = true
        }
      }
    }
  
    conditional {
      if ($pol_upper == "CHI") {
        var.update $is_chi {
          value = true
        }
      }
    }
  
    conditional {
      if ($pol_upper == "ORD") {
        var.update $is_chi {
          value = true
        }
      }
    }
  
    conditional {
      if ($is_chi) {
        var.update $pol_code {
          value = "CHI"
        }
      }
    }
  
    var $is_mumbai {
      value = false
    }
  
    conditional {
      if ($pod_upper|contains:"MUMBAI") {
        var.update $is_mumbai {
          value = true
        }
      }
    }
  
    conditional {
      if ($pod_upper|contains:"NHAVA SHEVA") {
        var.update $is_mumbai {
          value = true
        }
      }
    }
  
    conditional {
      if ($pod_upper|contains:"JNPT") {
        var.update $is_mumbai {
          value = true
        }
      }
    }
  
    conditional {
      if ($pod_upper == "INNSA") {
        var.update $is_mumbai {
          value = true
        }
      }
    }
  
    conditional {
      if ($is_mumbai) {
        var.update $pod_code {
          value = "INNSA"
        }
      }
    }
  
    var $is_chennai {
      value = false
    }
  
    conditional {
      if ($pod_upper|contains:"CHENNAI") {
        var.update $is_chennai {
          value = true
        }
      }
    }
  
    conditional {
      if ($pod_upper|contains:"MADRAS") {
        var.update $is_chennai {
          value = true
        }
      }
    }
  
    conditional {
      if ($is_chennai) {
        var.update $pod_code {
          value = "INMAA"
        }
      }
    }
  
    var $is_shanghai {
      value = false
    }
  
    conditional {
      if ($pod_upper|contains:"SHANGHAI") {
        var.update $is_shanghai {
          value = true
        }
      }
    }
  
    conditional {
      if ($is_shanghai) {
        var.update $pod_code {
          value = "CNSHA"
        }
      }
    }
  
    var $is_hkg {
      value = false
    }
  
    conditional {
      if ($pod_upper|contains:"HONG KONG") {
        var.update $is_hkg {
          value = true
        }
      }
    }
  
    conditional {
      if ($is_hkg) {
        var.update $pod_code {
          value = "HKHKG"
        }
      }
    }
  
    var $pkg_code {
      value = "PLT"
    }
  
    conditional {
      if ($pkg_upper|contains:"CRATE") {
        var.update $pkg_code {
          value = "CRT"
        }
      }
    }
  
    conditional {
      if ($pkg_upper|contains:"CARTON") {
        var.update $pkg_code {
          value = "CTN"
        }
      }
    }
  
    conditional {
      if ($pkg_upper|contains:"BOX") {
        var.update $pkg_code {
          value = "CTN"
        }
      }
    }
  
    conditional {
      if ($pkg_upper|contains:"DRUM") {
        var.update $pkg_code {
          value = "DRM"
        }
      }
    }
  
    var $cargo {
      value = {
        description : $input.commodity_description
        hs_code     : $input.hs_code
        pieces      : $input.pieces
        packaging   : $pkg_code
        cbm         : $input.cbm
        weight_kg   : $input.weight_kg
        is_hazardous: $input.is_hazardous
      }
    }
  
    var $quote_request {
      value = {
        pol                 : $pol_code
        pod                 : $pod_code
        delivery_type       : $input.delivery_type
        cargo               : $cargo
        chargeable_weight_kg: $chargeable_weight
        destination         : {
          zip: $input.destination_zip,
          city: $input.destination_city,
          state: $input.destination_state
        }
        customer_email      : $input.customer_email
        created_at          : now
      }
    }
  
    var $errors {
      value = []
    }
  
    conditional {
      if ($pol_code == null || $pol_code == "") {
        var.update $errors {
          value = $errors
            |push:"POL (Port of Loading) is required"
        }
      }
    }
  
    conditional {
      if ($pod_code == null || $pod_code == "") {
        var.update $errors {
          value = $errors
            |push:"POD (Port of Discharge) is required"
        }
      }
    }
  
    var $has_errors {
      value = ($errors|count) > 0
    }
  
    var $result {
      value = {
        success      : true
        quote_request: $quote_request
        calculations : {
          cbm: $input.cbm,
          actual_weight_kg: $actual_weight,
          volumetric_weight_kg: $volumetric_weight,
          chargeable_weight_kg: $chargeable_weight
        }
        routing      : {
          pol: $pol_code,
          pod: $pod_code,
          service_type: "LCL",
          delivery_type: $input.delivery_type
        }
      }
    }
  
    conditional {
      if ($has_errors) {
        var.update $result {
          value = {
            success      : false
            error        : $errors|join:", "
            quote_request: null
          }
        }
      }
    }
  }

  response = $result
}