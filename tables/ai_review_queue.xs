// Multi-tenant human approval queue for Gemini document extractions and EN/ES/PT quote intake drafts.
table ai_review_queue {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    timestamp updated_at?=now
    int tenant_id {
      table = "tenant"
    }

    int customer_id? {
      table = "customer"
    }

    int shipment_id? {
      table = "shipment"
    }

    int quote_id? {
      table = "quote"
    }

    enum feature {
      values = ["document_extraction", "quote_intake"]
    }

    enum channel {
      values = ["upload", "whatsapp", "web", "email"]
    }

    text external_contact? filters=trim
    enum detected_language? {
      values = ["en", "es", "pt", "other"]
    }

    enum status {
      values = ["pending_review", "approved", "edited_and_approved", "rejected", "expired"]
    }

    decimal overall_confidence?=0
    json low_confidence_fields?
    json missing_fields?
    json extracted_payload?
    json approved_payload?
    text draft_reply? filters=trim
    text source_file_name? filters=trim
    text source_mime_type? filters=trim
    text source_file_url? filters=trim
    text model_used? filters=trim
    int usage_ledger_id? {
      table = "ai_usage_ledger"
    }

    int reviewed_by? {
      table = "user"
    }

    timestamp reviewed_at?
    text review_notes? filters=trim
    bool was_edited?=false
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {type: "btree", field: [{name: "tenant_id", op: "asc"}]}
    {type: "btree", field: [{name: "status", op: "asc"}]}
    {type: "btree", field: [{name: "feature", op: "asc"}]}
    {type: "btree", field: [{name: "customer_id", op: "asc"}]}
  ]
}
