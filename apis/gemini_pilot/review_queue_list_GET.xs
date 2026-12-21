// List human-approval queue items strictly scoped to a single tenant workspace.
query "gemini/review-queue" verb=GET {
  auth = "user"
  description = "List AI review queue items filtered strictly by tenant_id and optional status or feature."

  input {
    int tenant_id filters=min:1
    text status?="pending_review" filters=trim
    text feature? filters=trim
    int page?=1 filters=min:1
    int per_page?=25 filters=min:1|max:100
  }

  stack {
    conditional {
      if ($input.feature != null && $input.feature != "") {
        db.query ai_review_queue {
          where = $db.ai_review_queue.tenant_id == $input.tenant_id && $db.ai_review_queue.status == $input.status && $db.ai_review_queue.feature == $input.feature
          sort = {ai_review_queue.created_at: "desc"}
          return = {
            type  : "list"
            paging: {
              page    : $input.page
              per_page: $input.per_page
              totals  : true
            }
          }
        } as $items
      }

      else {
        db.query ai_review_queue {
          where = $db.ai_review_queue.tenant_id == $input.tenant_id && $db.ai_review_queue.status == $input.status
          sort = {ai_review_queue.created_at: "desc"}
          return = {
            type  : "list"
            paging: {
              page    : $input.page
              per_page: $input.per_page
              totals  : true
            }
          }
        } as $items
      }
    }
  }

  response = $items
}
