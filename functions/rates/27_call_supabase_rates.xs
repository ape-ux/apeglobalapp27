// tai for TAI Network, echo for Echo Global Logistics
function "rates/call_supabase_rates" {
  input {
    text rate_provider
    text origin_zip filters=trim
    text origin_city? filters=trim
    text origin_state? filters=trim
    text destination_zip filters=trim
    text destination_city? filters=trim
    text destination_state? filters=trim
    int weight
    text freight_class?=70 filters=trim
    int pieces?=1
    text description?="General Freight" filters=trim
    int length?=48
    int width?=40
    int height?=48
    text pickup_date?="12/20/2025" filters=trim
  }

  stack {
    var $supabase_url {
      value = $env.SUPABASE_URL
    }
  
    conditional {
      if ($supabase_url == null) {
        var.update $supabase_url {
          value = "https://pgmzkwstjbsqnltgostu.supabase.co"
        }
      }
    }
  
    var $supabase_anon_key {
      value = $env.SUPABASE_ANON_KEY
    }
  
    precondition ($supabase_anon_key != null) {
      error = "Missing env.SUPABASE_ANON_KEY"
    }
  
    var $result {
      value = {
        success         : false
        provider        : $input.rate_provider
        quotes          : []
        quotes_count    : 0
        cheapest_rate   : null
        cheapest_carrier: null
        transit_days    : null
        error           : null
      }
    }
  
    var $auth_header {
      value = "Authorization: Bearer "|concat:$supabase_anon_key
    }
  
    var $apikey_header {
      value = "apikey: "|concat:$supabase_anon_key
    }
  
    var $request_headers {
      value = []
    }
  
    array.push $request_headers {
      value = "Content-Type: application/json"
    }
  
    array.push $request_headers {
      value = $auth_header
    }
  
    array.push $request_headers {
      value = $apikey_header
    }
  
    var $origin_city_val {
      value = ""
    }
  
    conditional {
      if ($input.origin_city != null) {
        var.update $origin_city_val {
          value = $input.origin_city
        }
      }
    }
  
    var $origin_state_val {
      value = ""
    }
  
    conditional {
      if ($input.origin_state != null) {
        var.update $origin_state_val {
          value = $input.origin_state
        }
      }
    }
  
    var $dest_city_val {
      value = ""
    }
  
    conditional {
      if ($input.destination_city != null) {
        var.update $dest_city_val {
          value = $input.destination_city
        }
      }
    }
  
    var $dest_state_val {
      value = ""
    }
  
    conditional {
      if ($input.destination_state != null) {
        var.update $dest_state_val {
          value = $input.destination_state
        }
      }
    }
  
    conditional {
      if ($input.rate_provider == "tai") {
        var $tai_url {
          value = $supabase_url
            |concat:"/functions/v1/tai-v1-shipping-get-rate-quote"
        }
      
        var $freight_class_num {
          value = $input.freight_class|to_decimal
        }
      
        var $tai_payload {
          value = {
            CustomerReferenceNumber: "XANO-QUOTE"
            OriginZipCode          : $input.origin_zip
            OriginCountry          : "USA"
            DestinationZipCode     : $input.destination_zip
            DestinationCountry     : "USA"
            WeightUnits            : "lbs"
            DimensionUnits         : "in"
            Commodities            : [{Description: $input.description, WeightTotal: $input.weight, FreightClass: $freight_class_num, PiecesTotal: $input.pieces, HandlingQuantity: $input.pieces, PackagingType: 120, HazardousMaterial: false, NMFC: "000000", Length: $input.length, Width: $input.width, Height: $input.height}]
          }
        }
      
        try_catch {
          try {
            api.request {
              url = $tai_url
              method = "PUT"
              params = $tai_payload
              headers = $request_headers
              timeout = 60
            } as $tai_response
          
            var $tai_quotes {
              value = `$tai_response.response`
            }
          
            var $tai_count {
              value = 0
            }
          
            conditional {
              if ($tai_quotes != null) {
                var.update $tai_count {
                  value = $tai_quotes|count
                }
              }
            }
          
            conditional {
              if ($tai_count > 0) {
                var $cheapest_rate {
                  value = 999999999
                }
              
                var $cheapest_carrier {
                  value = ""
                }
              
                var $cheapest_transit {
                  value = 0
                }
              
                foreach ($tai_quotes) {
                  each as $quote {
                    var $quote_price {
                      value = `$quote.priceTotal`
                    }
                  
                    conditional {
                      if ($quote_price < $cheapest_rate) {
                        var.update $cheapest_rate {
                          value = $quote_price
                        }
                      
                        var $carrier_name {
                          value = `$quote.carrierName`
                        }
                      
                        conditional {
                          if ($carrier_name != null) {
                            var.update $cheapest_carrier {
                              value = $carrier_name
                            }
                          }
                        
                          else {
                            var.update $cheapest_carrier {
                              value = `$quote.carrierSCAC`
                            }
                          }
                        }
                      
                        var.update $cheapest_transit {
                          value = `$quote.transitTime`
                        }
                      }
                    }
                  }
                }
              
                var.update $result {
                  value = {
                    success         : true
                    provider        : "tai"
                    quotes          : $tai_quotes
                    quotes_count    : $tai_count
                    cheapest_rate   : $cheapest_rate
                    cheapest_carrier: $cheapest_carrier
                    transit_days    : $cheapest_transit
                    error           : null
                  }
                }
              }
            
              else {
                var.update $result {
                  value = $result
                    |set:"error":"No quotes returned from TAI"
                }
              }
            }
          }
        
          catch {
            var.update $result {
              value = $result|set:"error":"TAI API error"
            }
          }
        }
      }
    }
  
    conditional {
      if ($input.rate_provider == "echo") {
        var $echo_url {
          value = $supabase_url
            |concat:"/functions/v1/echo-rates"
        }
      
        var $echo_payload {
          value = {
            Shipper    : {City: $origin_city_val, State: $origin_state_val, Zip: $input.origin_zip, Country: "US", LocationType: "Business"}
            Consignee  : {City: $dest_city_val, State: $dest_state_val, Zip: $input.destination_zip, Country: "US", LocationType: "Business"}
            PickupDate : $input.pickup_date
            Commodities: [{Description: $input.description, FreightClass: $input.freight_class, Weight: $input.weight, Pieces: $input.pieces, PackageType: "PLT", Length: $input.length, Width: $input.width, Height: $input.height, IsHazmat: false}]
            QuoteType  : "LTL"
          }
        }
      
        try_catch {
          try {
            api.request {
              url = $echo_url
              method = "POST"
              params = $echo_payload
              headers = $request_headers
              timeout = 60
            } as $echo_response
          
            var $echo_success {
              value = `$echo_response.response.result.Success`
            }
          
            conditional {
              if ($echo_success) {
                var $echo_quotes {
                  value = `$echo_response.response.result.Rates`
                }
              
                conditional {
                  if ($echo_quotes == null) {
                    var.update $echo_quotes {
                      value = `$echo_response.response.result.Quotes`
                    }
                  }
                }
              
                conditional {
                  if ($echo_quotes == null) {
                    var.update $echo_quotes {
                      value = []
                    }
                  }
                }
              
                var $echo_count {
                  value = $echo_quotes|count
                }
              
                conditional {
                  if ($echo_count > 0) {
                    var $cheapest_rate {
                      value = 999999999
                    }
                  
                    var $cheapest_carrier {
                      value = ""
                    }
                  
                    var $cheapest_transit {
                      value = 0
                    }
                  
                    foreach ($echo_quotes) {
                      each as $quote {
                        var $quote_price {
                          value = `$quote.TotalCharge`
                        }
                      
                        conditional {
                          if ($quote_price < $cheapest_rate) {
                            var.update $cheapest_rate {
                              value = $quote_price
                            }
                          
                            var.update $cheapest_carrier {
                              value = `$quote.CarrierName`
                            }
                          
                            var.update $cheapest_transit {
                              value = `$quote.CarrierTransitDays`
                            }
                          }
                        }
                      }
                    }
                  
                    var.update $result {
                      value = {
                        success         : true
                        provider        : "echo"
                        quotes          : $echo_quotes
                        quotes_count    : $echo_count
                        cheapest_rate   : $cheapest_rate
                        cheapest_carrier: $cheapest_carrier
                        transit_days    : $cheapest_transit
                        error           : null
                      }
                    }
                  }
                
                  else {
                    var.update $result {
                      value = $result
                        |set:"error":"No quotes returned from Echo"
                    }
                  }
                }
              }
            
              else {
                var.update $result {
                  value = $result
                    |set:"error":"Echo API returned failure"
                }
              }
            }
          }
        
          catch {
            var.update $result {
              value = $result|set:"error":"Echo API error"
            }
          }
        }
      }
    }
  
    conditional {
      if ($input.rate_provider != "tai" && $input.rate_provider != "echo") {
        var.update $result {
          value = $result
            |set:"error":"Invalid rate_provider. Use tai or echo"
        }
      }
    }
  }

  response = $result
}