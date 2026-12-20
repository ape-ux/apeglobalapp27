// Create a shipment (LTL, TL, or PL) with Echo Global Logistics
function "echo/echo_create_shipment" {
  input {
    text shipment_type filters=trim
    text quote_id? filters=trim
    text customer_reference? filters=trim
    text bol_number? filters=trim
    text po_number? filters=trim
    json shipper
    json consignee
    json commodities
    json accessorials?
    text special_instructions? filters=trim
    json bill_to?
    text equipment_type?
    json temperature?
  }

  stack {
    precondition ($input.shipment_type == "LTL" || $input.shipment_type == "TL" || $input.shipment_type == "PL") {
      error_type = "inputerror"
      error = "Shipment type must be LTL, TL, or PL"
    }
  
    var $echo_username {
      value = $env.ECHO_USERNAME
    }
  
    var $echo_api_key {
      value = $env.ECHO_API_KEY
    }
  
    var $auth_header {
      value = "Basic " ~ (($echo_username ~ ":" ~ $echo_api_key)|base64_encode)
    }
  
    var $echo_shipper {
      value = {
        CompanyName: $input.shipper.companyName,
        Address1: $input.shipper.address1,
        Address2: ($input.shipper.address2|default:null),
        City: $input.shipper.city,
        State: $input.shipper.state,
        Zip: $input.shipper.zip,
        Country: ($input.shipper.country|default:"USA"),
        ContactName: ($input.shipper.contactName|default:null),
        ContactPhone: ($input.shipper.contactPhone|default:null),
        ContactEmail: ($input.shipper.contactEmail|default:null),
        LocationType: ($input.shipper.locationType|default:"Business"),
        PickupDate: $input.shipper.pickupDate,
        PickupReadyTime: ($input.shipper.pickupReadyTime|default:null),
        PickupCloseTime: ($input.shipper.pickupCloseTime|default:null),
        PickupInstructions: ($input.shipper.pickupInstructions|default:null)
      }
    }
  
    var $echo_consignee {
      value = {
        CompanyName: $input.consignee.companyName,
        Address1: $input.consignee.address1,
        Address2: ($input.consignee.address2|default:null),
        City: $input.consignee.city,
        State: $input.consignee.state,
        Zip: $input.consignee.zip,
        Country: ($input.consignee.country|default:"USA"),
        ContactName: ($input.consignee.contactName|default:null),
        ContactPhone: ($input.consignee.contactPhone|default:null),
        ContactEmail: ($input.consignee.contactEmail|default:null),
        LocationType: ($input.consignee.locationType|default:"Business"),
        DeliveryDate: ($input.consignee.deliveryDate|default:null),
        DeliveryReadyTime: ($input.consignee.deliveryReadyTime|default:null),
        DeliveryCloseTime: ($input.consignee.deliveryCloseTime|default:null),
        DeliveryInstructions: ($input.consignee.deliveryInstructions|default:null)
      }
    }
  
    var $echo_commodities {
      value = []
    }
  
    foreach ($input.commodities) {
      each as $item {
        var $commodity {
          value = {
            Description: $item.description,
            FreightClass: $item.freightClass,
            Weight: $item.weight,
            Pieces: $item.pieces,
            PackageType: ($item.packageType|default:"PLT"),
            Length: ($item.length|default:null),
            Width: ($item.width|default:null),
            Height: ($item.height|default:null),
            NMFCCode: ($item.nmfcCode|default:null),
            IsHazmat: ($item.isHazmat|default:false),
            HazmatClass: ($item.hazmatClass|default:null),
            HazmatUNNumber: ($item.hazmatUnNumber|default:null)
          }
        }
      
        array.push $echo_commodities {
          value = $commodity
        }
      }
    }
  
    var $request_body {
      value = {
        ShipmentType           : $input.shipment_type
        QuoteID                : $input.quote_id
        CustomerReferenceNumber: $input.customer_reference
        BOLNumber              : $input.bol_number
        PONumber               : $input.po_number
        Shipper                : $echo_shipper
        Consignee              : $echo_consignee
        Commodities            : $echo_commodities
        AccessorialCodes       : $input.accessorials
        SpecialInstructions    : $input.special_instructions
        EquipmentType          : $input.equipment_type
      }
    }
  
    conditional {
      if ($input.bill_to != null) {
        var $bill_to_obj {
          value = {
            Type: $input.bill_to.type,
            AccountNumber: ($input.bill_to.accountNumber|default:null)
          }
        }
      
        conditional {
          if ($input.bill_to.companyName != null) {
            var.update $bill_to_obj {
              value = $bill_to_obj
                |set:"Address":```
                  {
                    CompanyName: $input.bill_to.companyName,
                    Address1: ($input.bill_to.address1|default:""),
                    City: ($input.bill_to.city|default:""),
                    State: ($input.bill_to.state|default:""),
                    Zip: ($input.bill_to.zip|default:"")
                  }
                  ```
            }
          }
        }
      
        var.update $request_body {
          value = $request_body|set:"BillTo":$bill_to_obj
        }
      }
    }
  
    conditional {
      if ($input.temperature != null) {
        var.update $request_body {
          value = $request_body
            |set:"Temperature":```
              {
                Min: $input.temperature.min,
                Max: $input.temperature.max,
                Unit: ($input.temperature.unit|default:"F")
              }
              ```
        }
      }
    }
  
    var $endpoint {
      value = "https://restapi.echo.com/v2/Shipments/" ~ $input.shipment_type
    }
  
    api.request {
      url = $endpoint
      method = "POST"
      params = $request_body
      headers = []
        |push:"Authorization: " ~ $auth_header
        |push:"Content-Type: application/json"
        |push:"Accept: application/json"
      timeout = 60
    } as $echo_response
  
    var $result {
      value = {
        success: $echo_response.Success,
        echoLoadId: $echo_response.EchoLoadID,
        shipmentId: $echo_response.ShipmentID,
        bolNumber: $echo_response.BOLNumber,
        proNumber: ($echo_response.ProNumber|default:null),
        carrierName: $echo_response.CarrierName,
        carrierScac: $echo_response.CarrierSCAC,
        pickupNumber: ($echo_response.PickupNumber|default:null),
        estimatedPickupDate: $echo_response.EstimatedPickupDate,
        estimatedDeliveryDate: $echo_response.EstimatedDeliveryDate,
        totalCharge: $echo_response.TotalCharge,
        message: ($echo_response.Message|default:null)
      }
    }
  }

  response = $result
}