// Email received at equotes@amas-amb.com
agent_trigger "Sendgrid Inbound Webhook" {
  agent = "Email Parser Agent"

  input {
    object toolset {
      schema {
        int id
        text name
        text instructions
      }
    }
  
    object[] tools {
      schema {
        int id
        text name
        text instructions
      }
    }
  }

  stack {
    var $toolset {
      value = $input.toolset
    }
  
    var $tools {
      value = $input.tools
    }
  }

  response = {toolset: $var.toolset, tools: $tools}
  tags = ["email ", "sendgrid"]
  actions = {connection: true}
}