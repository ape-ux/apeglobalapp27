/**
 * FreightFlow Pro Orchestrator Agent - Custom Tools
 *
 * These tools enable the orchestrator to route requests and coordinate
 * with sub-agents in the FreightFlow Pro ecosystem.
 */

import type {
  AgentId,
  AgentConfig,
  RouteRequest,
  AgentCallParams,
  AgentResponse,
  ToolResult,
  Escalation
} from './types.js';

// Agent registry with their configurations
export const AGENT_REGISTRY: Record<AgentId, AgentConfig> = {
  email_parser: {
    id: 10,
    name: 'email_parser',
    description: 'Extract shipment data from emails, validate addresses, process attachments',
    tools: ['parse_email', 'validate_address', 'extract_attachments']
  },
  pricing: {
    id: 5,
    name: 'pricing',
    description: 'Generate freight quotes, calculate rates, find STG terminals, determine freight class',
    tools: ['geocode', 'find_stg', 'calc_freight_class', 'get_rates', 'calc_ipi']
  },
  booking: {
    id: 11,
    name: 'booking',
    description: 'Book shipments with carriers (TAI, Echo, TQL), generate BOL, create shipment records',
    tools: ['book_tai', 'book_echo', 'generate_bol', 'create_shipment']
  },
  dispatch: {
    id: 12,
    name: 'dispatch',
    description: 'Track shipments, update status, handle exceptions, manage delivery',
    tools: ['track_shipment', 'update_status', 'handle_exception']
  },
  customer_service: {
    id: 13,
    name: 'customer_service',
    description: 'Handle customer inquiries, search shipments, get quote status, create support tickets',
    tools: ['search_shipments', 'get_quote_status', 'create_ticket']
  },
  manager: {
    id: 14,
    name: 'manager',
    description: 'Orchestrate agents, route requests, handle escalations',
    tools: ['call_agent', 'route_request', 'handle_escalation']
  }
};

/**
 * Analyze intent and determine which agent should handle the request
 */
export function analyzeIntent(prompt: string): RouteRequest {
  const lowerPrompt = prompt.toLowerCase();

  // Email parsing patterns
  if (lowerPrompt.includes('email') || lowerPrompt.includes('parse') || lowerPrompt.includes('attachment')) {
    return {
      intent: 'email_processing',
      agentId: 'email_parser',
      priority: 'medium'
    };
  }

  // Quote/pricing patterns
  if (lowerPrompt.includes('quote') || lowerPrompt.includes('rate') || lowerPrompt.includes('price') ||
      lowerPrompt.includes('cost') || lowerPrompt.includes('freight class')) {
    return {
      intent: 'pricing',
      agentId: 'pricing',
      priority: 'high'
    };
  }

  // Booking patterns
  if (lowerPrompt.includes('book') || lowerPrompt.includes('bol') || lowerPrompt.includes('carrier') ||
      lowerPrompt.includes('tai') || lowerPrompt.includes('echo') || lowerPrompt.includes('tql')) {
    return {
      intent: 'booking',
      agentId: 'booking',
      priority: 'high'
    };
  }

  // Tracking/dispatch patterns
  if (lowerPrompt.includes('track') || lowerPrompt.includes('status') || lowerPrompt.includes('delivery') ||
      lowerPrompt.includes('shipment') || lowerPrompt.includes('dispatch')) {
    return {
      intent: 'tracking',
      agentId: 'dispatch',
      priority: 'medium'
    };
  }

  // Customer service patterns
  if (lowerPrompt.includes('help') || lowerPrompt.includes('support') || lowerPrompt.includes('question') ||
      lowerPrompt.includes('inquiry') || lowerPrompt.includes('ticket')) {
    return {
      intent: 'customer_support',
      agentId: 'customer_service',
      priority: 'medium'
    };
  }

  // Default to manager for complex/unclear requests
  return {
    intent: 'orchestration',
    agentId: 'manager',
    priority: 'medium'
  };
}

/**
 * Route a request to the appropriate agent
 */
export function routeRequest(prompt: string, context?: Record<string, unknown>): ToolResult<RouteRequest> {
  try {
    const route = analyzeIntent(prompt);
    route.context = context;

    const agent = AGENT_REGISTRY[route.agentId];

    console.log(`[Orchestrator] Routing to ${agent.name} (ID: ${agent.id})`);
    console.log(`[Orchestrator] Intent: ${route.intent}, Priority: ${route.priority}`);

    return {
      success: true,
      data: route
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error in routing'
    };
  }
}

/**
 * Call a specific agent with a prompt
 * In production, this would make an actual API call to the Xano MCP server
 */
export async function callAgent(params: AgentCallParams): Promise<ToolResult<AgentResponse>> {
  const { agentId, prompt, context } = params;
  const agent = AGENT_REGISTRY[agentId];

  if (!agent) {
    return {
      success: false,
      error: `Unknown agent: ${agentId}`
    };
  }

  console.log(`[Orchestrator] Calling agent: ${agent.name} (ID: ${agent.id})`);
  console.log(`[Orchestrator] Prompt: ${prompt.substring(0, 100)}...`);

  // In production, this would call the actual agent via MCP
  // For now, we return a simulated response
  const response: AgentResponse = {
    success: true,
    agentId,
    result: {
      message: `Agent ${agent.name} processed request`,
      tools_available: agent.tools,
      context_received: context
    }
  };

  return {
    success: true,
    data: response
  };
}

/**
 * Handle escalation when an agent cannot complete a request
 */
export function handleEscalation(escalation: Escalation): ToolResult<string> {
  console.log(`[Orchestrator] Escalation received`);
  console.log(`[Orchestrator] Reason: ${escalation.reason}`);
  console.log(`[Orchestrator] Severity: ${escalation.severity}`);
  console.log(`[Orchestrator] Attempted agents: ${escalation.attemptedAgents.join(', ')}`);

  // Determine next steps based on severity
  let action: string;

  switch (escalation.severity) {
    case 'critical':
      action = 'Immediate human intervention required. Notifying operations team.';
      break;
    case 'high':
      action = 'Escalating to senior agent. Creating priority support ticket.';
      break;
    case 'medium':
      action = 'Attempting alternative routing. If unsuccessful, will create support ticket.';
      break;
    default:
      action = 'Logging issue for review. Attempting to provide best-effort response.';
  }

  return {
    success: true,
    data: action
  };
}

/**
 * Log agent messages for debugging and audit
 */
export function logAgentMessage(
  agentId: AgentId,
  messageType: 'request' | 'response' | 'error',
  content: string
): void {
  const timestamp = new Date().toISOString();
  const agent = AGENT_REGISTRY[agentId];

  console.log(`[${timestamp}] [${agent.name}] [${messageType.toUpperCase()}] ${content}`);

  // In production, this would log to the agent_message table in Xano
}
