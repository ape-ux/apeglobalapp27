/**
 * FreightFlow Pro Orchestrator Agent - TypeScript
 *
 * A multi-purpose orchestrator agent that coordinates the FreightFlow Pro
 * agent ecosystem: Email Parser, Pricing, Booking, Dispatch, and Customer Service.
 *
 * Built with the Claude Agent SDK.
 */

import { query, type Options, type SDKMessage } from '@anthropic-ai/claude-agent-sdk';
import 'dotenv/config';

import {
  routeRequest,
  callAgent,
  handleEscalation,
  logAgentMessage,
  AGENT_REGISTRY
} from './tools.js';
import type { AgentId, Escalation } from './types.js';

// FreightFlow Pro Orchestrator System Prompt
const SYSTEM_PROMPT = `You are the FreightFlow Pro Orchestrator Agent, the central coordinator for an AI-powered freight brokerage automation platform serving Amass Freight and Ambassador International.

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
6. Always log important actions and decisions`;

// Agent options configuration
const agentOptions: Options = {
  systemPrompt: SYSTEM_PROMPT,
  maxTurns: 10,
  permissionMode: 'default',
  allowedTools: ['Read', 'Write', 'Bash']
};

/**
 * Process a user request through the orchestrator
 */
async function processRequest(userPrompt: string): Promise<void> {
  console.log('\n' + '='.repeat(60));
  console.log('FreightFlow Pro Orchestrator Agent');
  console.log('='.repeat(60));
  console.log(`\nProcessing: "${userPrompt}"\n`);

  // Step 1: Route the request
  const routeResult = routeRequest(userPrompt);

  if (!routeResult.success || !routeResult.data) {
    console.error('Failed to route request:', routeResult.error);
    return;
  }

  const route = routeResult.data;
  logAgentMessage('manager', 'request', `Routed to ${route.agentId}: ${route.intent}`);

  // Step 2: Call the appropriate agent
  const agentResult = await callAgent({
    agentId: route.agentId,
    prompt: userPrompt,
    context: route.context
  });

  if (!agentResult.success || !agentResult.data) {
    // Handle escalation
    const escalation: Escalation = {
      reason: agentResult.error || 'Agent call failed',
      severity: 'medium',
      originalRequest: userPrompt,
      attemptedAgents: [route.agentId],
      context: route.context || {}
    };

    handleEscalation(escalation);
    return;
  }

  logAgentMessage(route.agentId, 'response', 'Request processed successfully');

  // Step 3: Use Claude Agent SDK for complex reasoning
  console.log('\n[Orchestrator] Engaging Claude for response generation...\n');

  try {
    const fullPrompt = `
Based on the following user request and agent routing:

User Request: "${userPrompt}"
Routed to: ${AGENT_REGISTRY[route.agentId].name}
Intent: ${route.intent}
Priority: ${route.priority}

Please provide a helpful response that:
1. Acknowledges the request
2. Explains what actions are being taken
3. Provides any relevant information from your freight domain knowledge
4. Sets expectations for next steps
`;

    for await (const message of query({
      prompt: fullPrompt,
      options: agentOptions
    })) {
      // Handle different message types
      if (message.type === 'assistant') {
        // SDKAssistantMessage has message.content from the API
        for (const block of message.message.content) {
          if (block.type === 'text') {
            console.log(block.text);
          }
        }
      } else if (message.type === 'result') {
        console.log('\n[Orchestrator] Response complete.');
      }
    }
  } catch (error) {
    console.error('[Orchestrator] Error:', error instanceof Error ? error.message : error);
  }
}

/**
 * Interactive mode - process multiple requests
 */
async function interactiveMode(): Promise<void> {
  console.log('\n' + '='.repeat(60));
  console.log('FreightFlow Pro Orchestrator - Interactive Mode');
  console.log('='.repeat(60));
  console.log('\nAvailable Agents:');

  for (const [id, agent] of Object.entries(AGENT_REGISTRY)) {
    console.log(`  - ${agent.name} (ID: ${agent.id}): ${agent.description}`);
  }

  console.log('\nType your request or "exit" to quit.\n');

  // For demonstration, process a sample request
  const sampleRequests = [
    'I need a quote for 2 pallets, 48x40x48 inches, 500 lbs each, from Los Angeles to New York',
    'Track shipment SF-2024-001234',
    'Book the accepted quote with TAI carrier'
  ];

  console.log('Demo: Processing sample requests...\n');

  for (const request of sampleRequests) {
    await processRequest(request);
    console.log('\n');
  }
}

/**
 * Main entry point
 */
async function main(): Promise<void> {
  // Check for API key
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Error: ANTHROPIC_API_KEY environment variable is not set.');
    console.error('Please copy .env.example to .env and add your API key.');
    process.exit(1);
  }

  // Get command line arguments
  const args = process.argv.slice(2);

  if (args.length > 0) {
    // Process single request from command line
    const prompt = args.join(' ');
    await processRequest(prompt);
  } else {
    // Run interactive mode
    await interactiveMode();
  }
}

// Run the orchestrator
main().catch(console.error);
