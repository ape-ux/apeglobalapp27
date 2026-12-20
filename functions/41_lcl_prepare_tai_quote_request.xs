// Prepare TAI Cloud API LTL Quote Request
// For domestic US trucking via TAI carriers
function ltl_prepare_tai_quote_request {
  input {
    text origin_zip filters=trim
    text destination_zip filters=trim
    decimal length_in?=48
    decimal width_in?=40
    decimal height_in?=48
    decimal weight_lbs?=500
    int pieces?=1
    int handling_units?=1
    text commodity_description?=Freight
    int freight_class?
    text nmfc?
    bool is_hazardous?
    int packaging_type?=120
    text customer_reference?=10325638
    json accessorial_codes?
  }

  stack {
    var $errors {
      value = []
    }
  
    conditional {
      if ($input.origin_zip == null || $input.origin_zip == "") {
        var.update $errors {
          value = $errors
            |push:"Origin ZIP code is required"
        }
      }
    }
  
    conditional {
      if ($input.destination_zip == null || $input.destination_zip == "") {
        var.update $errors {
          value = $errors
            |push:"Destination ZIP code is required"
        }
      }
    }
  
    var $commodity {
      value = {
        HandlingQuantity : $input.handling_units
        PackagingType    : $input.packaging_type
        Length           : $input.length_in
        Width            : $input.width_in
        Height           : $input.height_in
        WeightTotal      : $input.weight_lbs
        PiecesTotal      : $input.pieces
        HazardousMaterial: $input.is_hazardous
        Description      : $input.commodity_description
        FreightClass     : $input.freight_class
        NMFC             : $input.nmfc
      }
    }
  
    var $tai_request {
      value = {
        AuthenticationKey      : $env.TAI_CLOUD_BROKER_KEY
        CustomerReferenceNumber: $input.customer_reference
        OriginZipCode          : $input.origin_zip
        OriginCountry          : 1
        DestinationZipCode     : $input.destination_zip
        DestinationCountry     : 1
        Commodities            : []|push:$commodity
        WeightUnits            : "lb"
        DimensionUnits         : "in"
        AccessorialCodes       : $input.accessorial_codes
        LegacySupport          : false
      }
    }
  
    var $cubic_inches {
      value = $input.length_in * $input.width_in * $input.height_in
    }
  
    var $dim_weight {
      value = $cubic_inches / 139
    }
  
    var $chargeable {
      value = $input.weight_lbs
    }
  
    conditional {
      if ($dim_weight > $input.weight_lbs) {
        var.update $chargeable {
          value = $dim_weight
        }
      }
    }
  
    var $dim_string {
      value = $input.length_in ~ "x" ~ $input.width_in ~ "x" ~ $input.height_in ~ " in"
    }
  
    var $has_errors {
      value = ($errors|count) > 0
    }
  
    var $result {
      value = {
        success        : true
        tai_request    : $tai_request
        summary        : {
          origin_zip: $input.origin_zip,
          destination_zip: $input.destination_zip,
          weight_lbs: $input.weight_lbs,
          dim_weight_lbs: $dim_weight,
          chargeable_lbs: $chargeable,
          pieces: $input.pieces,
          dimensions: $dim_string,
          freight_class: $input.freight_class,
          hazmat: $input.is_hazardous
        }
        ready_to_submit: true
      }
    }
  
    conditional {
      if ($has_errors) {
        var.update $result {
          value = {
            success    : false
            error      : $errors|join:", "
            tai_request: null
          }
        }
      }
    }
  }

  response = $result
}