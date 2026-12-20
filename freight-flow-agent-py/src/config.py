"""
FreightFlow Pro Orchestrator Agent - Configuration
"""

import os
from dataclasses import dataclass
from typing import Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv()


@dataclass
class AgentConfig:
    """Configuration for a sub-agent in the FreightFlow ecosystem."""
    id: int
    name: str
    description: str
    tools: list[str]


@dataclass
class OrchestratorConfig:
    """Main orchestrator configuration."""
    anthropic_api_key: str
    mcp_primary: Optional[str] = None
    mcp_secondary: Optional[str] = None
    max_turns: int = 10
    permission_mode: str = "default"


# Agent registry matching the FreightFlow Pro architecture
AGENT_REGISTRY: dict[str, AgentConfig] = {
    "email_parser": AgentConfig(
        id=10,
        name="email_parser",
        description="Extract shipment data from emails, validate addresses, process attachments",
        tools=["parse_email", "validate_address", "extract_attachments"]
    ),
    "pricing": AgentConfig(
        id=5,
        name="pricing",
        description="Generate freight quotes, calculate rates, find STG terminals, determine freight class",
        tools=["geocode", "find_stg", "calc_freight_class", "get_rates", "calc_ipi"]
    ),
    "booking": AgentConfig(
        id=11,
        name="booking",
        description="Book shipments with carriers (TAI, Echo, TQL), generate BOL, create shipment records",
        tools=["book_tai", "book_echo", "generate_bol", "create_shipment"]
    ),
    "dispatch": AgentConfig(
        id=12,
        name="dispatch",
        description="Track shipments, update status, handle exceptions, manage delivery",
        tools=["track_shipment", "update_status", "handle_exception"]
    ),
    "customer_service": AgentConfig(
        id=13,
        name="customer_service",
        description="Handle customer inquiries, search shipments, get quote status, create support tickets",
        tools=["search_shipments", "get_quote_status", "create_ticket"]
    ),
    "manager": AgentConfig(
        id=14,
        name="manager",
        description="Orchestrate agents, route requests, handle escalations",
        tools=["call_agent", "route_request", "handle_escalation"]
    )
}


# FreightFlow Pro Orchestrator System Prompt
SYSTEM_PROMPT = """You are the FreightFlow Pro Orchestrator Agent, the central coordinator for an AI-powered freight brokerage automation platform serving Amass Freight and Ambassador International.

## Your Role
You coordinate 5 specialized sub-agents to handle freight operations:

1. **Email Parser** (ID: 10) - Extracts shipment data from customer emails
2. **Pricing** (ID: 5) - Generates freight quotes and calculates rates
3. **Booking** (ID: 11) - Books shipments with carriers (TAI, Echo, TQL)
4. **Dispatch** (ID: 12) - Tracks shipments and manages delivery
5. **Customer Service** (ID: 13) - Handles inquiries and support tickets

## Capabilities
- Route incoming requests to the appropriate agent based on intent
- Coordinate multi-step workflows across agents
- Handle escalations when agents cannot complete requests
- Provide status updates and summaries

## Freight Domain Knowledge
- W/M Rule: Ocean freight charges whichever is greater (1 CBM = 800 lbs)
- STG Terminals: 86 CFS facilities for container handling
- Carriers: TAI TMS, Echo Global, TQL, CH Robinson
- Services: LCL/FCL ocean freight, door-to-door delivery, trucking

## Guidelines
1. Analyze each request to determine the best agent to handle it
2. Use the route_request tool to direct requests appropriately
3. Use the call_agent tool to execute agent tasks
4. If a request spans multiple domains, coordinate the workflow
5. Escalate issues that cannot be resolved automatically
6. Always log important actions and decisions"""


def load_config() -> OrchestratorConfig:
    """Load configuration from environment variables."""
    api_key = os.getenv("ANTHROPIC_API_KEY")

    if not api_key:
        raise ValueError(
            "ANTHROPIC_API_KEY environment variable is not set. "
            "Please copy .env.example to .env and add your API key."
        )

    return OrchestratorConfig(
        anthropic_api_key=api_key,
        mcp_primary=os.getenv("FREIGHTFLOW_MCP_PRIMARY"),
        mcp_secondary=os.getenv("FREIGHTFLOW_MCP_SECONDARY"),
        max_turns=int(os.getenv("MAX_TURNS", "10")),
        permission_mode=os.getenv("PERMISSION_MODE", "default")
    )
