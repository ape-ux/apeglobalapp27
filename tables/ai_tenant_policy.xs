// Per-tenant Gemini AI guardrails, monthly spend caps, confidence thresholds, and approval graduation counters.
table ai_tenant_policy {
  auth = false

  schema {
    int id
    timestamp created_at?=now
    timestamp updated_at?=now
    int tenant_id {
      table = "tenant"
    }

    bool is_enabled?=true
    decimal monthly_budget_usd?=250
    decimal month_spend_usd?=0
    decimal doc_confidence_threshold?=0.85
    decimal quote_confidence_threshold?=0.85
    bool require_human_approval?=true
    int consecutive_no_edit_doc_approvals?=0
    int consecutive_no_edit_quote_approvals?=0
    int graduation_target?=50
    text default_model?="gemini-4-hydrogen" filters=trim
    text fast_model?="gemini-3.5-flash-lite" filters=trim
    json opt_out_contacts?
  }

  index = [
    {type: "primary", field: [{name: "id"}]}
    {
      type : "btree|unique"
      field: [{name: "tenant_id", op: "asc"}]
    }
  ]
}
