// Approve, edit-and-approve, or reject a queued Gemini extraction or quote draft, updating usage ledger and graduation counters.
query "gemini/review-queue/{review_id}/decision" verb=POST {
  auth = "user"
  description = "Human approval guardrail decision endpoint with strict tenant isolation and 50-approval graduation tracking."

  input {
    int review_id filters=min:1
    int tenant_id filters=min:1
    enum decision {
      values = ["approve", "edit_and_approve", "reject"]
    }

    json edited_payload?
    text edited_reply? filters=trim
    text review_notes? filters=trim
  }

  stack {
    db.query ai_review_queue {
      where = $db.ai_review_queue.id == $input.review_id && $db.ai_review_queue.tenant_id == $input.tenant_id
      return = {type: "single"}
    } as $item

    precondition ($item != null) {
      error_type = "notfound"
      error = "Review queue item not found for this tenant."
    }

    precondition ($item.status == "pending_review") {
      error_type = "inputerror"
      error = "Review queue item has already been processed."
    }

    var $new_status {
      value = "approved"
    }

    var $was_edited {
      value = false
    }

    var $final_payload {
      value = $item.extracted_payload
    }

    var $final_reply {
      value = $item.draft_reply
    }

    conditional {
      if ($input.decision == "edit_and_approve") {
        var.update $new_status {
          value = "edited_and_approved"
        }

        var.update $was_edited {
          value = true
        }

        conditional {
          if ($input.edited_payload != null) {
            var.update $final_payload {
              value = $input.edited_payload
            }
          }
        }

        conditional {
          if ($input.edited_reply != null && $input.edited_reply != "") {
            var.update $final_reply {
              value = $input.edited_reply
            }
          }
        }
      }

      elseif ($input.decision == "reject") {
        var.update $new_status {
          value = "rejected"
        }
      }
    }

    db.edit ai_review_queue {
      field_name = "id"
      field_value = $item.id
      data = {
        status          : $new_status
        approved_payload: $final_payload
        draft_reply     : $final_reply
        reviewed_by     : $auth.id
        reviewed_at     : now
        review_notes    : $input.review_notes
        was_edited      : $was_edited
        updated_at      : now
      }
    } as $updated_item

    conditional {
      if ($item.usage_ledger_id != null) {
        db.edit ai_usage_ledger {
          field_name = "id"
          field_value = $item.usage_ledger_id
          data = {
            outcome    : $new_status
            approver_id: $auth.id
          }
        } as $updated_ledger
      }
    }

    // Update consecutive no-edit approval counter toward the 50-approval graduation target
    db.query ai_tenant_policy {
      where = $db.ai_tenant_policy.tenant_id == $input.tenant_id
      return = {type: "single"}
    } as $policy

    conditional {
      if ($policy != null) {
        conditional {
          if ($item.feature == "document_extraction") {
            var $doc_streak {
              value = ($new_status == "approved") ? ($policy.consecutive_no_edit_doc_approvals + 1) : 0
            }

            db.edit ai_tenant_policy {
              field_name = "id"
              field_value = $policy.id
              data = {
                consecutive_no_edit_doc_approvals: $doc_streak
                updated_at                       : now
              }
            } as $policy_doc_updated
          }

          elseif ($item.feature == "quote_intake") {
            var $quote_streak {
              value = ($new_status == "approved") ? ($policy.consecutive_no_edit_quote_approvals + 1) : 0
            }

            db.edit ai_tenant_policy {
              field_name = "id"
              field_value = $policy.id
              data = {
                consecutive_no_edit_quote_approvals: $quote_streak
                updated_at                         : now
              }
            } as $policy_quote_updated
          }
        }
      }
    }
  }

  response = $updated_item
}
