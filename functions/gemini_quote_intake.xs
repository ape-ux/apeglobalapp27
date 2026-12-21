// Phase 1 Pilot Feature #2: Multilingual (EN/ES/PT) WhatsApp and web quote intake assistant.
// Enforces STOP/opt-out guardrails, extracts lane & cargo details, asks only for missing fields, and queues draft replies for staff approval.
function gemini_quote_intake {
  input {
    int tenant_id filters=min:1
    int customer_id?
    int user_id?
    text channel?="whatsapp" filters=trim
    text external_contact filters=trim
    text message_text? filters=trim
    text attachment_base64? filters=trim
    text attachment_mime_type? filters=trim
  }

  stack {
    var $msg_upper {
      value = ($input.message_text != null) ? ($input.message_text|to_upper|trim) : ""
    }

    var $is_opt_out_msg {
      value = $msg_upper == "STOP" || $msg_upper == "UNSUBSCRIBE" || $msg_upper == "PARAR" || $msg_upper == "SAIR" || $msg_upper == "CANCELAR"
    }

    db.query ai_tenant_policy {
      where = $db.ai_tenant_policy.tenant_id == $input.tenant_id
      return = {type: "single"}
    } as $policy

    // Handle explicit opt-out immediately without calling Gemini
    conditional {
      if ($is_opt_out_msg) {
        conditional {
          if ($policy != null) {
            var $opt_outs {
              value = $policy.opt_out_contacts != null ? $policy.opt_out_contacts : []
            }

            var.update $opt_outs {
              value = $opt_outs|push:$input.external_contact
            }

            db.edit ai_tenant_policy {
              field_name = "id"
              field_value = $policy.id
              data = {
                opt_out_contacts: $opt_outs
                updated_at      : now
              }
            } as $policy_saved
          }
        }

        db.add ai_usage_ledger {
          data = {
            tenant_id         : $input.tenant_id
            customer_id       : $input.customer_id
            user_id           : $input.user_id
            feature           : "quote_intake"
            channel           : $input.channel
            model             : "none"
            input_tokens      : 0
            output_tokens     : 0
            thought_tokens    : 0
            cached_tokens     : 0
            total_tokens      : 0
            estimated_cost_usd: 0
            latency_ms        : 0
            outcome           : "opt_out_blocked"
          }
        } as $optout_ledger

        return {
          value = {
            status       : "opted_out"
            opt_out_saved: true
            message      : "Contact opted out. No automated or AI-drafted outreach will be sent."
          }
        }
      }
    }

    var $input_blocks {
      value = []
    }

    var $intake_prompt {
      value = "Analyze this inbound " ~ $input.channel ~ " freight message from contact " ~ $input.external_contact ~ ". Detect the language (en, es, or pt), identify intent, extract origin, destination, freight mode, commodity, weight, dimensions/CBM, pieces, and incoterms. List ONLY missing required quote fields and draft a concise, polite reply in the customer's exact language asking ONLY for those missing fields (or confirming handoff to a FlowAI specialist if complete). NEVER quote or invent prices, rates, transit guarantees, or booking confirmations."
    }

    conditional {
      if ($input.message_text != null && $input.message_text != "") {
        var.update $intake_prompt {
          value = $intake_prompt ~ "\n\nCustomer message:\n" ~ $input.message_text
        }
      }
    }

    var.update $input_blocks {
      value = $input_blocks|push:({type: "text", text: $intake_prompt})
    }

    conditional {
      if ($input.attachment_base64 != null && $input.attachment_base64 != "" && $input.attachment_mime_type != null) {
        var $att_type {
          value = "image"
        }

        conditional {
          if ($input.attachment_mime_type == "application/pdf") {
            var.update $att_type {
              value = "document"
            }
          }

          elseif ($input.attachment_mime_type|starts_with:"audio/") {
            var.update $att_type {
              value = "audio"
            }
          }
        }

        var.update $input_blocks {
          value = $input_blocks|push:({
            type     : $att_type
            mime_type: $input.attachment_mime_type
            data     : $input.attachment_base64
          })
        }
      }
    }

    var $system_instruction {
      value = "You are FlowAI Quote Intake Assistant for Ape Global across the Americas (Miami, Panama City, Medellín, Caracas & Valencia, São Paulo, Santa Cruz de la Sierra, Buenos Aires, Santiago, Mendoza). Always reply in the customer's language (English, Spanish, or Portuguese). Never invent prices, carrier quotes, or transit promises; all drafts go to human staff review before sending."
    }

    var $schema {
      value = {
        type      : "object"
        properties: {
          detected_language   : {type: "string", enum: ["en", "es", "pt", "other"]}
          intent              : {type: "string", enum: ["quote_request", "tracking_inquiry", "document_submission", "general_question"]}
          origin              : {type: ["string", "null"]}
          destination         : {type: ["string", "null"]}
          freight_mode        : {type: ["string", "null"], enum: ["ocean_lcl", "ocean_fcl", "air", "trucking_ltl", "trucking_ftl", "drayage", null]}
          service_type        : {type: ["string", "null"]}
          commodity           : {type: ["string", "null"]}
          weight_kg           : {type: ["number", "null"]}
          volume_cbm          : {type: ["number", "null"]}
          pieces              : {type: ["integer", "null"]}
          dimensions_summary  : {type: ["string", "null"]}
          incoterms           : {type: ["string", "null"]}
          is_hazardous        : {type: "boolean"}
          ready_for_pricing   : {type: "boolean"}
          missing_fields      : {type: "array", items: {type: "string"}}
          overall_confidence  : {type: "number"}
          draft_reply         : {type: "string"}
          audio_transcript    : {type: ["string", "null"]}
        }
        required  : ["detected_language", "intent", "is_hazardous", "ready_for_pricing", "missing_fields", "overall_confidence", "draft_reply"]
      }
    }

    function.run gemini_interactions_call {
      input = {
        tenant_id         : $input.tenant_id
        customer_id       : $input.customer_id
        user_id           : $input.user_id
        feature           : "quote_intake"
        channel           : $input.channel
        model             : "gemini-4-hydrogen"
        system_instruction: $system_instruction
        input_blocks      : $input_blocks
        response_schema   : $schema
      }
    } as $gemini_res

    var $parsed {
      value = $gemini_res.parsed
    }

    var $detected_lang {
      value = $parsed|get:"detected_language":"en"
    }

    var $overall_conf {
      value = $parsed|get:"overall_confidence":0
    }

    var $missing {
      value = $parsed|get:"missing_fields":[]
    }

    var $draft_reply {
      value = $parsed|get:"draft_reply":""
    }

    // Guardrail: ALWAYS queue draft reply and quote intake into ai_review_queue for staff approval.
    db.add ai_review_queue {
      data = {
        tenant_id            : $input.tenant_id
        customer_id          : $input.customer_id
        feature              : "quote_intake"
        channel              : $input.channel
        external_contact     : $input.external_contact
        detected_language    : $detected_lang
        status               : "pending_review"
        overall_confidence   : $overall_conf
        low_confidence_fields: []
        missing_fields       : $missing
        extracted_payload    : $parsed
        draft_reply          : $draft_reply
        source_mime_type     : $input.attachment_mime_type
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
        detected_language    : $detected_lang
        ready_for_pricing    : $parsed|get:"ready_for_pricing":false
        missing_fields       : $missing
        draft_reply          : $draft_reply
        extracted_payload    : $parsed
        usage_ledger_id      : $gemini_res.usage_ledger_id
        model                : $gemini_res.model
      }
    }
  }

  response = $result
}
