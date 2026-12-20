// MCP Server Trigger for Freight Quoting MCP (Server #7)
// Purpose: Executes when a client connects to the MCP server
// Can be used to: filter tools based on user permissions, log connections, or initialize context

mcp_server_trigger freight_quoting_on_connect {
  description = "Trigger that fires when a client connects to the Freight Quoting MCP server. Used for connection logging, permission filtering, and context initialization."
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
    var $connection_time {
      value = "now"
    }
    db.add "agent_conversation" {
      data = {
        created_at: $connection_time,
        agent_id: 5,
        status: "mcp_connected",
        metadata: {
          source: "mcp_server_trigger",
          mcp_server_id: 7,
          mcp_server_name: "Freight Quoting MCP",
          toolset_name: $toolset.name,
          tools_count: $tools|count,
          connection_time: $connection_time
        }
      }
    } as $connection_log
    conditional {
      if ($auth != null && $auth.id != null) {
        db.get "user" {
          field_name = "id"
          field_value = $auth.id
        } as $user
        conditional {
          if ($user != null && $user.role != "admin") {
            var $filtered_tools {
              value = $tools|filter:{expression: "$this.name != 'shipment_book'"}
            }
            var.update $tools {
              value = $filtered_tools
            }
            db.edit "agent_conversation" {
              field_name = "id"
              field_value = $connection_log.id
              data = {
                metadata = $connection_log.metadata|set:{key: "tools_filtered", value: true}|set:{key: "user_role", value: $user.role}
              }
            }
          }
        }
      }
    }
    var $context {
      value = {
        workspace: "Freight Flow Ai",
        version: "1.0",
        capabilities: ["lcl_quoting", "trucking_rates", "terminal_fees", "ipi_calculation"],
        connection_id: $connection_log.id
      }
    }
    var $enhanced_toolset {
      value = $toolset|set:{key: "context", value: $context}
    }

    var.update $toolset {
      value = $enhanced_toolset
    }
  }
  response {
    value = {
      toolset: $toolset,
      tools: $tools
    }
  }
  actions = {connection: true}
}
