mcp_server_trigger message {
  mcp_server = "Freight Quoting MCP"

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
  actions = {connection: true}
}