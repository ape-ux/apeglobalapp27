"""
FreightFlow Pro Orchestrator Agent - Python

A multi-purpose orchestrator agent that coordinates the FreightFlow Pro
agent ecosystem: Email Parser, Pricing, Booking, Dispatch, and Customer Service.

Built with the Claude Agent SDK.
"""

import sys
import anyio
from typing import Optional

from claude_agent_sdk import (
    query,
    ClaudeSDKClient,
    ClaudeAgentOptions,
    AssistantMessage,
    TextBlock,
    ToolUseBlock
)

from config import (
    load_config,
    SYSTEM_PROMPT,
    AGENT_REGISTRY,
    OrchestratorConfig
)
from tools import (
    create_freightflow_mcp_server,
    analyze_intent
)


def print_banner() -> None:
    """Print the orchestrator banner."""
    print("\n" + "=" * 60)
    print("FreightFlow Pro Orchestrator Agent")
    print("=" * 60)


def print_agents() -> None:
    """Print available agents."""
    print("\nAvailable Agents:")
    for agent_id, agent in AGENT_REGISTRY.items():
        print(f"  - {agent.name} (ID: {agent.id}): {agent.description}")


async def process_request_simple(prompt: str, config: OrchestratorConfig) -> None:
    """
    Process a user request using the simple query() function.
    Good for one-off requests.
    """
    print(f'\nProcessing: "{prompt}"\n')

    # Analyze intent first
    route = analyze_intent(prompt)
    agent = AGENT_REGISTRY.get(route.agent_id)

    print(f"[Orchestrator] Routing to {agent.name} (ID: {agent.id})")
    print(f"[Orchestrator] Intent: {route.intent}, Priority: {route.priority}\n")

    # Create options
    options = ClaudeAgentOptions(
        system_prompt=SYSTEM_PROMPT,
        max_turns=config.max_turns,
        permission_mode=config.permission_mode,
        allowed_tools=["Read", "Write", "Bash"]
    )

    # Create the full prompt with context
    full_prompt = f"""
Based on the following user request and agent routing:

User Request: "{prompt}"
Routed to: {agent.name} (Xano ID: {agent.id})
Intent: {route.intent}
Priority: {route.priority}
Available Tools: {', '.join(agent.tools)}

Please provide a helpful response that:
1. Acknowledges the request
2. Explains what actions are being taken
3. Provides any relevant information from your freight domain knowledge
4. Sets expectations for next steps
"""

    print("[Orchestrator] Engaging Claude for response generation...\n")

    try:
        async for message in query(prompt=full_prompt, options=options):
            if isinstance(message, AssistantMessage):
                for block in message.content:
                    if isinstance(block, TextBlock):
                        print(block.text)
                    elif isinstance(block, ToolUseBlock):
                        print(f"[Tool Use] {block.name}: {block.input}")

        print("\n[Orchestrator] Response complete.")

    except Exception as e:
        print(f"[Orchestrator] Error: {e}")


async def process_request_interactive(
    prompt: str,
    config: OrchestratorConfig
) -> None:
    """
    Process a user request using ClaudeSDKClient for interactive sessions.
    Supports custom MCP tools and hooks.
    """
    print(f'\nProcessing: "{prompt}"\n')

    # Create the FreightFlow MCP server with custom tools
    mcp_server = create_freightflow_mcp_server()

    # Create options with MCP server
    options = ClaudeAgentOptions(
        system_prompt=SYSTEM_PROMPT,
        max_turns=config.max_turns,
        permission_mode=config.permission_mode,
        allowed_tools=[
            "Read",
            "Write",
            "Bash",
            # Custom FreightFlow tools (mcp__{server_name}__{tool_name})
            "mcp__freightflow-orchestrator__route_request",
            "mcp__freightflow-orchestrator__call_agent",
            "mcp__freightflow-orchestrator__handle_escalation",
            "mcp__freightflow-orchestrator__log_message"
        ],
        mcp_servers={"freightflow-orchestrator": mcp_server}
    )

    print("[Orchestrator] Starting interactive session with custom tools...\n")

    try:
        async with ClaudeSDKClient(options=options) as client:
            # Send the query
            await client.query(prompt)

            # Receive streaming responses
            async for message in client.receive_response():
                if isinstance(message, AssistantMessage):
                    for block in message.content:
                        if isinstance(block, TextBlock):
                            print(block.text)
                        elif isinstance(block, ToolUseBlock):
                            print(f"\n[Tool Use] {block.name}")
                            print(f"  Input: {block.input}\n")

        print("\n[Orchestrator] Session complete.")

    except Exception as e:
        print(f"[Orchestrator] Error: {e}")


async def demo_mode(config: OrchestratorConfig) -> None:
    """Run demonstration with sample requests."""
    print_banner()
    print_agents()
    print("\nDemo Mode: Processing sample requests...\n")

    sample_requests = [
        "I need a quote for 2 pallets, 48x40x48 inches, 500 lbs each, from Los Angeles to New York",
        "Track shipment SF-2024-001234",
        "Book the accepted quote with TAI carrier"
    ]

    for request in sample_requests:
        print("\n" + "-" * 50)
        await process_request_simple(request, config)
        print()


async def interactive_mode(config: OrchestratorConfig) -> None:
    """Run interactive mode with custom tools."""
    print_banner()
    print_agents()
    print("\nInteractive Mode: Enter your requests (type 'exit' to quit)\n")

    # For demonstration, process one sample request with full MCP support
    sample_request = (
        "I need a door-to-door quote for shipping electronics from Shanghai to Chicago. "
        "The cargo is 5 pallets, each 48x40x48 inches, weighing 800 lbs. "
        "Please route this to the appropriate agent and provide a complete quote."
    )

    print(f"Demo request: {sample_request}\n")
    await process_request_interactive(sample_request, config)


async def main() -> None:
    """Main entry point."""
    try:
        config = load_config()
    except ValueError as e:
        print(f"Configuration Error: {e}")
        sys.exit(1)

    # Get command line arguments
    args = sys.argv[1:]

    if args:
        if args[0] == "--demo":
            await demo_mode(config)
        elif args[0] == "--interactive":
            await interactive_mode(config)
        else:
            # Process single request from command line
            prompt = " ".join(args)
            print_banner()
            await process_request_simple(prompt, config)
    else:
        # Default to demo mode
        await demo_mode(config)


if __name__ == "__main__":
    anyio.run(main)
