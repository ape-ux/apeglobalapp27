// Multi-tenant Gemini AI token, cost, and outcome ledger for FlowAI workspaces.
table ai_usage_ledger {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    int tenant_id {
      table = "tenant"
    }

    int customer_id? {
      table = "customer"
    }

    int user_id? {
      table = "user"
    }

    enum feature {
      values = ["document_extraction", "quote_intake", "voice_transcription", "ops_copilot", "email_triage", "analytics_narration"]
    }

    enum channel? {
      values = ["upload", "whatsapp", "web", "email", "api"]
    }

    text model filters=trim
    text interaction_id? filters=trim
    int input_tokens?=0
    int output_tokens?=0
    int thought_tokens?=0
    int cached_tokens?=0
    int total_tokens?=0
    decimal estimated_cost_usd?=0
    int latency_ms?=0
    enum outcome {
      values = ["queued_for_review", "approved", "edited_and_approved", "rejected", "failed", "opt_out_blocked"]
    }

    int approver_id? {
      table = "user"
    }

    text error_message? filters=trim
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {type: "btree", field: [{name: "created_at", op: "desc"}]}
    {type: "btree", field: [{name: "tenant_id", op: "asc"}]}
    {type: "btree", field: [{name: "customer_id", op: "asc"}]}
    {type: "btree", field: [{name: "feature", op: "asc"}]}
    {type: "btree", field: [{name: "outcome", op: "asc"}]}
  ]
}
