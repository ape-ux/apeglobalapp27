// Retrieve multi-tenant Gemini usage ledger entries and tenant budget/graduation status.
query "gemini/usage-summary" verb=GET {
  auth = "user"
  description = "Retrieve tenant-scoped Gemini token usage, cost ledger, and approval graduation counters."

  input {
    int tenant_id filters=min:1
    int page?=1 filters=min:1
    int per_page?=50 filters=min:1|max:100
  }

  stack {
    db.query ai_tenant_policy {
      where = $db.ai_tenant_policy.tenant_id == $input.tenant_id
      return = {type: "single"}
    } as $policy

    db.query ai_usage_ledger {
      where = $db.ai_usage_ledger.tenant_id == $input.tenant_id
      sort = {ai_usage_ledger.created_at: "desc"}
      return = {
        type  : "list"
        paging: {
          page    : $input.page
          per_page: $input.per_page
          totals  : true
        }
      }
    } as $ledger

    var $summary {
      value = {
        tenant_id: $input.tenant_id
        policy   : $policy
        ledger   : $ledger
      }
    }
  }

  response = $summary
}
