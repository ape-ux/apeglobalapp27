// API Endpoint: POST /customer-service-agent/conversation
// Handles chat conversations with the Customer Service Agent
// Matches demo-agent/conversation format for WeWeb compatibility
// Send a message to the Customer Service Agent for support inquiries. Supports multi-turn conversations.
query conversation verb=POST {
  api_group = "customer_service_agent"
  auth = "user"

  input {
    // The ID of the conversation from the conversation table.
    int conversation_id?
  
    // Message object with role and content array
    json message?
  }

  stack {
    var $message_text {
      value = ""
    }
  
    conditional {
      if ($input.message != null) {
        conditional {
          if ($input.message|is_array) {
            var $last_msg {
              value = $input.message|last
            }
          
            conditional {
              if ($last_msg.content|is_array) {
                var $message_text {
                  value = $last_msg.content
                    |first
                    |get:"text"
                    |first_notnull:""
                }
              }
            
              else {
                var $message_text {
                  value = $last_msg.content|first_notnull:""
                }
              }
            }
          }
        
          else {
            conditional {
              if ($input.message.content|is_array) {
                var $message_text {
                  value = $input.message.content
                    |first
                    |get:"text"
                    |first_notnull:""
                }
              }
            
              else {
                var $message_text {
                  value = $input.message.content
                    |first_notnull:$input.message
                    |first_notnull:""
                }
              }
            }
          }
        }
      }
    }
  
    var $history_messages {
      value = []
    }
  
    conditional {
      if ($input.conversation_id != null) {
        db.query message {
          where = $db.message.conversation == $input.conversation_id
          sort = {message.created_at: "asc"}
          return = {type: "list", paging: {page: 1, per_page: 10}}
        } as $history_messages
      }
    }
  
    var $history_context {
      value = ""
    }
  
    foreach ($history_messages.items) {
      each as $msg {
        var $role_label {
          value = "User"
        }
      
        conditional {
          if ($msg.role == "assistant") {
            var.update $role_label {
              value = "Customer Service Agent"
            }
          }
        }
      
        var $msg_content {
          value = $msg.content.text
            |first_notnull:$msg.content
            |first_notnull:""
        }
      
        var.update $history_context {
          value = $history_context ~ $role_label ~ ": " ~ $msg_content ~ "\n\n"
        }
      }
    }
  
    var $full_prompt {
      value = $message_text
    }
  
    conditional {
      if (($history_context|strlen) > 0) {
        var.update $full_prompt {
          value = "Previous conversation:\n" ~ $history_context ~ "\nNew message from user:\n" ~ $message_text
        }
      }
    }
  
    try_catch {
      try {
        ai.agent.run "Customer Service Agent" {
          args = {}|set:"prompt":$full_prompt
          allow_tool_execution = true
        } as $agent_response
      
        var $response_text {
          value = $agent_response.content
            |first_notnull:$agent_response.message
            |first_notnull:"I apologize, but I was unable to process your request. Please try again."
        }
      }
    
      catch {
        var $response_text {
          value = "I apologize, but an error occurred while processing your request. Please try again."
        }
      }
    }
  
    var $conv_id {
      value = $input.conversation_id
    }
  
    conditional {
      if ($input.conversation_id == null) {
        db.add conversation {
          data = {
            created_at     : now
            owner_user     : $auth.id
            title          : $message_text|slice:0:50
            last_message_at: now
          }
        } as $new_conv
      
        var.update $conv_id {
          value = $new_conv.id
        }
      }
    
      else {
        db.edit conversation {
          field_name = "id"
          field_value = $input.conversation_id
          data = {last_message_at: now}
        } as $updated_conv
      }
    }
  
    db.add message {
      data = {
        created_at  : now
        conversation: $conv_id
        role        : "user"
        content     : {text: $message_text, type: "text"}
      }
    } as $user_msg
  
    db.add message {
      data = {
        created_at  : now
        conversation: $conv_id
        role        : "assistant"
        content     : {text: $response_text, type: "text"}
      }
    } as $assistant_msg
  
    db.add agent_message {
      data = {
        created_at     : now
        conversation_id: $conv_id
        user_id        : $auth.id
        agent_type     : "customer"
        agent_name     : "Customer Service Agent"
        role           : "assistant"
        content        : $response_text
        status         : "success"
      }
    } as $log
  }

  response = {result: $response_text, conversation_id: $conv_id}
}