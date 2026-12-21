// Phase 1 Pilot Feature #1: Multimodal freight document intelligence (BOL, commercial invoice, packing list, POD photo).
// Extracts structured fields with per-field confidence scores and ALWAYS queues into ai_review_queue for human review.
function gemini_extract_freight_document {
  input {
    int tenant_id filters=min:1
    int customer_id?
    int shipment_id?
    int user_id?
    text channel?="upload" filters=trim
    text file_name filters=trim
    text mime_type filters=trim
    text file_base64 filters=trim
    text file_url? filters=trim
    text notes? filters=trim
  }

  stack {
    var $is_pdf {
      value = $input.mime_type == "application/pdf"
    }

    var $is_image {
      value = $input.mime_type == "image/jpeg" || $input.mime_type == "image/png" || $input.mime_type == "image/webp"
    }

    precondition ($is_pdf || $is_image) {
      error_type = "inputerror"
      error = "Unsupported document MIME type. Accepted types: application/pdf, image/jpeg, image/png, image/webp."
    }

    db.query ai_tenant_policy {
      where = $db.ai_tenant_policy.tenant_id == $input.tenant_id
      return = {type: "single"}
    } as $policy

    var $confidence_threshold {
      value = ($policy != null && $policy.doc_confidence_threshold != null) ? $policy.doc_confidence_threshold : 0.85
    }

    var $media_block_type {
      value = $is_pdf ? "document" : "image"
    }

    var $prompt_text {
      value = "Extract all freight document fields from the attached file (" ~ $input.file_name ~ "). Return null for any field not clearly present. Never invent rates, HS codes, weights, or dates. Assign an honest confidence score from 0.0 to 1.0 for every extracted field."
    }

    conditional {
      if ($input.notes != null && $input.notes != "") {
        var.update $prompt_text {
          value = $prompt_text ~ " Operator notes: " ~ $input.notes
        }
      }
    }

    var $input_blocks {
      value = [
        {type: "text", text: $prompt_text}
        {
          type     : $media_block_type
          mime_type: $input.mime_type
          data     : $input.file_base64
        }
      ]
    }

    var $system_instruction {
      value = "You are FlowAI Freight Document Intelligence for Ape Global. Extract structured logistics data from bills of lading, commercial invoices, packing lists, airway bills, and delivery photos. Return valid JSON matching the schema. Never fabricate missing values; set unknown fields to null with confidence 0.0."
    }

    var $schema {
      value = {
        type      : "object"
        properties: {
          document_type     : {
            type: "string"
            enum: ["bill_of_lading", "commercial_invoice", "packing_list", "air_waybill", "delivery_receipt", "other"]
          }
          document_number   : {type: ["string", "null"]}
          hbl_number        : {type: ["string", "null"]}
          mbl_number        : {type: ["string", "null"]}
          shipper_name      : {type: ["string", "null"]}
          shipper_address   : {type: ["string", "null"]}
          consignee_name    : {type: ["string", "null"]}
          consignee_address : {type: ["string", "null"]}
          origin_port       : {type: ["string", "null"]}
          destination_port  : {type: ["string", "null"]}
          incoterms         : {type: ["string", "null"]}
          commodity         : {type: ["string", "null"]}
          hs_codes          : {type: "array", items: {type: "string"}}
          pieces            : {type: ["integer", "null"]}
          gross_weight_kg   : {type: ["number", "null"]}
          volume_cbm        : {type: ["number", "null"]}
          dimensions_summary: {type: ["string", "null"]}
          ship_date         : {type: ["string", "null"]}
          eta_date          : {type: ["string", "null"]}
          is_hazardous      : {type: "boolean"}
          overall_confidence: {type: "number"}
          field_confidences : {
            type      : "object"
            properties: {
              document_number  : {type: "number"}
              shipper_name     : {type: "number"}
              consignee_name   : {type: "number"}
              origin_port      : {type: "number"}
              destination_port : {type: "number"}
              commodity        : {type: "number"}
              hs_codes         : {type: "number"}
              pieces           : {type: "number"}
              gross_weight_kg  : {type: "number"}
              volume_cbm       : {type: "number"}
              ship_date        : {type: "number"}
            }
          }
          warnings          : {type: "array", items: {type: "string"}}
        }
        required  : ["document_type", "is_hazardous", "overall_confidence", "field_confidences", "warnings"]
      }
    }

    function.run gemini_interactions_call {
      input = {
        tenant_id         : $input.tenant_id
        customer_id       : $input.customer_id
        user_id           : $input.user_id
        feature           : "document_extraction"
        channel           : $input.channel
        model             : "gemini-4-hydrogen"
        system_instruction: $system_instruction
        input_blocks      : $input_blocks
        response_schema   : $schema
      }
    } as $gemini_res

    var $extracted {
      value = $gemini_res.parsed
    }

    var $overall_conf {
      value = $extracted|get:"overall_confidence":0
    }

    var $field_confs {
      value = $extracted|get:"field_confidences":{}
    }

    var $low_conf_fields {
      value = []
    }

    var $checked_keys {
      value = ["document_number", "shipper_name", "consignee_name", "origin_port", "destination_port", "commodity", "hs_codes", "pieces", "gross_weight_kg", "volume_cbm", "ship_date"]
    }

    foreach ($checked_keys) {
      each as $k {
        var $score {
          value = $field_confs|get:$k:0
        }

        conditional {
          if ($score < $confidence_threshold) {
            var.update $low_conf_fields {
              value = $low_conf_fields|push:({field: $k, confidence: $score})
            }
          }
        }
      }
    }

    // Guardrail: ALWAYS enqueue in ai_review_queue; never write directly into bookings or quotes.
    db.add ai_review_queue {
      data = {
        tenant_id            : $input.tenant_id
        customer_id          : $input.customer_id
        shipment_id          : $input.shipment_id
        feature              : "document_extraction"
        channel              : $input.channel
        status               : "pending_review"
        overall_confidence   : $overall_conf
        low_confidence_fields: $low_conf_fields
        missing_fields       : []
        extracted_payload    : $extracted
        source_file_name     : $input.file_name
        source_mime_type     : $input.mime_type
        source_file_url      : $input.file_url
        model_used           : $gemini_res.model
        usage_ledger_id      : $gemini_res.usage_ledger_id
        was_edited           : false
      }
    } as $review_item

    var $result {
      value = {
        review_id            : $review_item.id
        status               : "pending_review"
        requires_human_review: true
        confidence_threshold : $confidence_threshold
        overall_confidence   : $overall_conf
        low_confidence_fields: $low_conf_fields
        extracted_payload    : $extracted
        usage_ledger_id      : $gemini_res.usage_ledger_id
        model                : $gemini_res.model
      }
    }
  }

  response = $result
}
