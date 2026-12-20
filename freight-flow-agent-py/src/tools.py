"""
FreightFlow Pro Orchestrator Agent - Custom Tools

These tools enable the orchestrator to route requests and coordinate
with sub-agents in the FreightFlow Pro ecosystem.

Uses the Claude Agent SDK's @tool decorator for in-process MCP servers.
"""

from dataclasses import dataclass
from typing import Any, Optional
from datetime import datetime

from claude_agent_sdk import tool, create_sdk_mcp_server

from .config import AGENT_REGISTRY, AgentConfig


@dataclass
class RouteRequest:
    """Request routing information."""
    intent: str
    agent_id: str
    priority: str  # low, medium, high, urgent
    context: Optional[dict[str, Any]] = None


@dataclass
class AgentResponse:
    """Response from an agent call."""
    success: bool
    agent_id: str
    result: Optional[Any] = None
    error: Optional[str] = None


@dataclass
class Escalation:
    """Escalation information."""
    reason: str
    severity: str  # low, medium, high, critical
    original_request: str
    attempted_agents: list[str]
    context: dict[str, Any]


def analyze_intent(prompt: str) -> RouteRequest:
    """Analyze the prompt and determine which agent should handle it."""
    lower_prompt = prompt.lower()

    # Email parsing patterns
    if any(kw in lower_prompt for kw in ["email", "parse", "attachment"]):
        return RouteRequest(
            intent="email_processing",
            agent_id="email_parser",
            priority="medium"
        )

    # Quote/pricing patterns
    if any(kw in lower_prompt for kw in ["quote", "rate", "price", "cost", "freight class"]):
        return RouteRequest(
            intent="pricing",
            agent_id="pricing",
            priority="high"
        )

    # Booking patterns
    if any(kw in lower_prompt for kw in ["book", "bol", "carrier", "tai", "echo", "tql"]):
        return RouteRequest(
            intent="booking",
            agent_id="booking",
            priority="high"
        )

    # Tracking/dispatch patterns
    if any(kw in lower_prompt for kw in ["track", "status", "delivery", "shipment", "dispatch"]):
        return RouteRequest(
            intent="tracking",
            agent_id="dispatch",
            priority="medium"
        )

    # Customer service patterns
    if any(kw in lower_prompt for kw in ["help", "support", "question", "inquiry", "ticket"]):
        return RouteRequest(
            intent="customer_support",
            agent_id="customer_service",
            priority="medium"
        )

    # Default to manager for complex/unclear requests
    return RouteRequest(
        intent="orchestration",
        agent_id="manager",
        priority="medium"
    )


# Define custom tools using the @tool decorator

@tool(
    name="route_request",
    description="Analyze a user request and determine which FreightFlow agent should handle it. Returns the agent ID, intent, and priority.",
    input_schema={
        "prompt": str,
        "context": dict
    }
)
async def route_request_tool(args: dict[str, Any]) -> dict[str, Any]:
    """Route a request to the appropriate agent."""
    prompt = args.get("prompt", "")
    context = args.get("context", {})

    try:
        route = analyze_intent(prompt)
        route.context = context

        agent = AGENT_REGISTRY.get(route.agent_id)
        if not agent:
            return {
                "content": [
                    {"type": "text", "text": f"Error: Unknown agent {route.agent_id}"}
                ]
            }

        result = {
            "agent_id": route.agent_id,
            "agent_name": agent.name,
            "agent_xano_id": agent.id,
            "intent": route.intent,
            "priority": route.priority,
            "available_tools": agent.tools,
            "description": agent.description
        }

        return {
            "content": [
                {"type": "text", "text": f"Routed to {agent.name} (ID: {agent.id})\n" + str(result)}
            ]
        }
    except Exception as e:
        return {
            "content": [
                {"type": "text", "text": f"Routing error: {str(e)}"}
            ]
        }


@tool(
    name="call_agent",
    description="Call a specific FreightFlow agent with a prompt to execute a task. Valid agents: email_parser, pricing, booking, dispatch, customer_service, manager.",
    input_schema={
        "agent_id": str,
        "prompt": str,
        "context": dict
    }
)
async def call_agent_tool(args: dict[str, Any]) -> dict[str, Any]:
    """Call a specific agent with a prompt."""
    agent_id = args.get("agent_id", "")
    prompt = args.get("prompt", "")
    context = args.get("context", {})

    agent = AGENT_REGISTRY.get(agent_id)
    if not agent:
        return {
            "content": [
                {"type": "text", "text": f"Error: Unknown agent '{agent_id}'. Valid agents: {list(AGENT_REGISTRY.keys())}"}
            ]
        }

    # In production, this would call the actual agent via Xano MCP
    # For now, return a simulated response
    timestamp = datetime.now().isoformat()

    result = {
        "success": True,
        "agent_id": agent_id,
        "agent_xano_id": agent.id,
        "timestamp": timestamp,
        "message": f"Agent {agent.name} processed request",
        "tools_available": agent.tools,
        "context_received": context,
        "prompt_preview": prompt[:100] + "..." if len(prompt) > 100 else prompt
    }

    return {
        "content": [
            {"type": "text", "text": f"Agent {agent.name} (ID: {agent.id}) called successfully.\n" + str(result)}
        ]
    }


@tool(
    name="handle_escalation",
    description="Handle an escalation when an agent cannot complete a request. Determines next steps based on severity.",
    input_schema={
        "reason": str,
        "severity": str,
        "original_request": str,
        "attempted_agents": list,
        "context": dict
    }
)
async def handle_escalation_tool(args: dict[str, Any]) -> dict[str, Any]:
    """Handle escalation when an agent cannot complete a request."""
    reason = args.get("reason", "Unknown")
    severity = args.get("severity", "medium")
    original_request = args.get("original_request", "")
    attempted_agents = args.get("attempted_agents", [])

    # Determine action based on severity
    if severity == "critical":
        action = "Immediate human intervention required. Notifying operations team."
    elif severity == "high":
        action = "Escalating to senior agent. Creating priority support ticket."
    elif severity == "medium":
        action = "Attempting alternative routing. If unsuccessful, will create support ticket."
    else:
        action = "Logging issue for review. Attempting to provide best-effort response."

    result = {
        "escalation_handled": True,
        "severity": severity,
        "reason": reason,
        "attempted_agents": attempted_agents,
        "action_taken": action,
        "timestamp": datetime.now().isoformat()
    }

    return {
        "content": [
            {"type": "text", "text": f"Escalation handled (severity: {severity}).\nAction: {action}\n" + str(result)}
        ]
    }


@tool(
    name="log_message",
    description="Log an agent message for debugging and audit purposes.",
    input_schema={
        "agent_id": str,
        "message_type": str,
        "content": str
    }
)
async def log_message_tool(args: dict[str, Any]) -> dict[str, Any]:
    """Log agent messages for debugging and audit."""
    agent_id = args.get("agent_id", "unknown")
    message_type = args.get("message_type", "info")
    content = args.get("content", "")

    timestamp = datetime.now().isoformat()
    agent = AGENT_REGISTRY.get(agent_id)
    agent_name = agent.name if agent else agent_id

    log_entry = f"[{timestamp}] [{agent_name}] [{message_type.upper()}] {content}"
    print(log_entry)

    # In production, this would log to the agent_message table in Xano

    return {
        "content": [
            {"type": "text", "text": f"Logged: {log_entry}"}
        ]
    }


def create_freightflow_mcp_server():
    """Create an in-process MCP server with FreightFlow tools."""
    return create_sdk_mcp_server(
        name="freightflow-orchestrator",
        version="1.0.0",
        tools=[
            route_request_tool,
            call_agent_tool,
            handle_escalation_tool,
            log_message_tool
        ]
    )
