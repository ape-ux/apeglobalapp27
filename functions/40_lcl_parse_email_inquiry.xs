// Parses LCL freight inquiry emails to extract structured shipment data
function lcl_parse_email_inquiry {
  input {
    text email_body filters=trim
    text email_subject? filters=trim
  }

  stack {
    var $email_upper {
      value = $input.email_body|to_upper
    }
  
    var $email_lines {
      value = $input.email_body|split:"\n"
    }
  
    var $pol {
      value = null
    }
  
    var $pod {
      value = null
    }
  
    var $delivery_type {
      value = "CFS-CFS"
    }
  
    var $destination_zip {
      value = null
    }
  
    var $commodity_description {
      value = null
    }
  
    var $hs_code {
      value = null
    }
  
    var $length_cm {
      value = null
    }
  
    var $width_cm {
      value = null
    }
  
    var $height_cm {
      value = null
    }
  
    var $weight_kg {
      value = null
    }
  
    var $cbm {
      value = null
    }
  
    var $packaging_type {
      value = "Pallet"
    }
  
    var $pieces {
      value = 1
    }
  
    var $is_hazardous {
      value = false
    }
  
    var $cfs_zip_map {
      value = {
        "LOS ANGELES": "90744",
        "LA": "90744",
        "LAX": "90744",
        "LONG BEACH": "90744",
        "NEW YORK": "07114",
        "NYC": "07114",
        "NEWARK": "07114",
        "SAVANNAH": "31402",
        "SAV": "31402",
        "HOUSTON": "77029",
        "HOU": "77029",
        "SEATTLE": "98421",
        "SEA": "98421",
        "OAKLAND": "94607",
        "OAK": "94607",
        "MIAMI": "33166",
        "MIA": "33166",
        "CHICAGO": "60018",
        "CHI": "60018",
        "ORD": "60018",
        "CHARLESTON": "29405",
        "CHS": "29405",
        "NORFOLK": "23518",
        "ORF": "23518"
      }
    }
  
    foreach ($email_lines) {
      each as $line {
        var $line_upper {
          value = $line|to_upper|trim
        }
      
        conditional {
          if ($line_upper|contains:"POL:") {
            var $pol_parts {
              value = $line|split:":"
            }
          
            conditional {
              if (($pol_parts|count) > 1) {
                var.update $pol {
                  value = $pol_parts[1]|trim|to_upper
                }
              }
            }
          }
        }
      
        conditional {
          if ($line_upper|contains:"POD:") {
            var $pod_parts {
              value = $line|split:":"
            }
          
            conditional {
              if (($pod_parts|count) > 1) {
                var.update $pod {
                  value = $pod_parts[1]|trim|to_upper
                }
              }
            }
          }
        }
      
        conditional {
          if ($line_upper|contains:"CFS-DOOR") {
            var.update $delivery_type {
              value = "CFS-DOOR"
            }
          }
        
          elseif ($line_upper|contains:"DOOR-DOOR") {
            var.update $delivery_type {
              value = "DOOR-DOOR"
            }
          }
        
          elseif ($line_upper|contains:"DOOR-CFS") {
            var.update $delivery_type {
              value = "DOOR-CFS"
            }
          }
        }
      
        conditional {
          if ($line_upper|contains:"ZIP:") {
            var $zip_parts {
              value = $line|split:":"
            }
          
            conditional {
              if (($zip_parts|count) > 1) {
                var $zip_raw {
                  value = $zip_parts[1]|trim
                }
              
                var $zip_digits {
                  value = $zip_raw|substr:0:5
                }
              
                var.update $destination_zip {
                  value = $zip_digits
                }
              }
            }
          }
        }
      
        conditional {
          if ($line_upper|contains:"HS:") {
            var $hs_parts {
              value = $line|split:":"
            }
          
            conditional {
              if (($hs_parts|count) > 1) {
                var.update $hs_code {
                  value = $hs_parts[1]|trim
                }
              }
            }
          }
        }
      
        conditional {
          if ($line_upper|contains:"COMMODITY:") {
            var $comm_parts {
              value = $line|split:":"
            }
          
            conditional {
              if (($comm_parts|count) > 1) {
                var.update $commodity_description {
                  value = $comm_parts[1]|trim
                }
              }
            }
          }
        }
      
        conditional {
          if ($line_upper|contains:"KG") {
            var $weight_parts {
              value = $line|split:"KG"
            }
          
            conditional {
              if (($weight_parts|count) > 0) {
                var $weight_raw {
                  value = $weight_parts[0]|trim
                }
              
                var $weight_num {
                  value = $weight_raw|replace:" ":""|replace:",":""
                }
              
                var.update $weight_kg {
                  value = $weight_num
                }
              }
            }
          }
        }
      
        conditional {
          if ($line_upper|contains:"CBM") {
            var $cbm_parts {
              value = $line|split:"CBM"
            }
          
            conditional {
              if (($cbm_parts|count) > 0) {
                var $cbm_raw {
                  value = $cbm_parts[0]|trim
                }
              
                var.update $cbm {
                  value = $cbm_raw|replace:" ":""|replace:",":""
                }
              }
            }
          }
        }
      
        conditional {
          if ($line_upper|contains:"CRATE") {
            var.update $packaging_type {
              value = "Crate"
            }
          }
        
          elseif ($line_upper|contains:"CARTON") {
            var.update $packaging_type {
              value = "Carton"
            }
          }
        
          elseif ($line_upper|contains:"WOODEN") {
            var.update $packaging_type {
              value = "Wooden Case"
            }
          }
        }
      
        conditional {
          if ($line_upper|contains:"HAZMAT") {
            var.update $is_hazardous {
              value = true
            }
          }
        
          elseif ($line_upper|contains:"HAZARDOUS") {
            var.update $is_hazardous {
              value = true
            }
          }
        
          elseif ($line_upper|contains:"DG") {
            var.update $is_hazardous {
              value = true
            }
          }
        }
      }
    }
  
    var $cfs_zip {
      value = null
    }
  
    conditional {
      if ($pod != null) {
        var $mapped_zip {
          value = $cfs_zip_map|get:$pod:null
        }
      
        conditional {
          if ($mapped_zip != null) {
            var.update $cfs_zip {
              value = $mapped_zip
            }
          }
        }
      }
    }
  
    conditional {
      if ($delivery_type == "CFS-CFS") {
        conditional {
          if ($cfs_zip != null) {
            var.update $destination_zip {
              value = $cfs_zip
            }
          }
        }
      }
    }
  
    var $result {
      value = {
        pol            : $pol
        pod            : $pod
        delivery_type  : $delivery_type
        destination_zip: $destination_zip
        cfs_zip        : $cfs_zip
        commodity      : {
          description: $commodity_description,
          hs_code: $hs_code,
          packaging_type: $packaging_type,
          pieces: $pieces,
          is_hazardous: $is_hazardous
        }
        dimensions     : {
          length_cm: $length_cm,
          width_cm: $width_cm,
          height_cm: $height_cm,
          cbm: $cbm,
          weight_kg: $weight_kg
        }
        parsed_at      : "now"
      }
    }
  }

  response = $result
}