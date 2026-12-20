// Get shipment documents (BOL, POD, Invoice) from Echo Global Logistics
function "echo/echo_get_documents" {
  input {
    text echo_load_id filters=trim
    text document_type?
  }

  stack {
    var $echo_username {
      value = $env.ECHO_USERNAME
    }
  
    var $echo_api_key {
      value = $env.ECHO_API_KEY
    }
  
    var $auth_header {
      value = "Basic " ~ (($echo_username ~ ":" ~ $echo_api_key)|base64_encode)
    }
  
    api.request {
      url = "https://restapi.echo.com/v2/Shipments/" ~ $input.echo_load_id ~ "/documents/"
      method = "GET"
      headers = []
        |push:"Authorization: " ~ $auth_header
        |push:"Accept: application/json"
      timeout = 30
    } as $echo_response
  
    var $documents {
      value = []
    }
  
    foreach ($echo_response.Documents) {
      each as $doc {
        var $should_include {
          value = true
        }
      
        conditional {
          if ($input.document_type != null && $input.document_type != "") {
            var.update $should_include {
              value = ($doc.DocumentType == $input.document_type)
            }
          }
        }
      
        conditional {
          if ($should_include) {
            var $transformed_doc {
              value = {
                type: $doc.DocumentType,
                name: $doc.DocumentName,
                url: $doc.DocumentURL,
                createdDate: $doc.CreatedDate,
                fileType: $doc.FileType,
                fileSize: ($doc.FileSize|default:null)
              }
            }
          
            array.push $documents {
              value = $transformed_doc
            }
          }
        }
      }
    }
  
    var $result {
      value = ```
        {
          echoLoadId: $echo_response.EchoLoadID,
          documents: $documents,
          hasBOL: ($documents|filter:"return $this.type == 'BOL';"|count) > 0,
          hasPOD: ($documents|filter:"return $this.type == 'POD';"|count) > 0,
          hasInvoice: ($documents|filter:"return $this.type == 'Invoice';"|count) > 0
        }
        ```
    }
  }

  response = $result
}