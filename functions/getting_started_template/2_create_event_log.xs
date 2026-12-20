// Creates a record in the event log table
// 
function "Getting Started Template/create_event_log" {
  input {
    int user_id
    int account_id
    text action
    json metadata?
  }

  stack {
    db.add event_log {
      data = {
        created_at: "now"
        user_id   : $input.user_id
        account_id: $input.account_id
        action    : $input.action
        metadata  : $input.metadata
      }
    } as $new_log_entry
  }

  response = null
  tags = ["xano:quick-start"]
}