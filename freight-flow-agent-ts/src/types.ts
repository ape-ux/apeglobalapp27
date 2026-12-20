/**
 * FreightFlow Pro Orchestrator Agent - Type Definitions
 */

// Agent identifiers matching the FreightFlow Pro architecture
export type AgentId =
  | 'email_parser'    // ID: 10 - Extract shipment data from emails
  | 'pricing'         // ID: 5  - Generate freight quotes
  | 'booking'         // ID: 11 - Book shipments with carriers
  | 'dispatch'        // ID: 12 - Track & manage shipments
  | 'customer_service'// ID: 13 - Handle inquiries & support
  | 'manager';        // ID: 14 - Orchestrate & escalate

// Agent configuration with their capabilities
export interface AgentConfig {
  id: number;
  name: AgentId;
  description: string;
  tools: string[];
}

// Request routing information
export interface RouteRequest {
  intent: string;
  agentId: AgentId;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  context?: Record<string, unknown>;
}

// Agent call parameters
export interface AgentCallParams {
  agentId: AgentId;
  prompt: string;
  context?: Record<string, unknown>;
}

// Agent response structure
export interface AgentResponse {
  success: boolean;
  agentId: AgentId;
  result?: unknown;
  error?: string;
}

// Freight quote request structure
export interface QuoteRequest {
  origin: {
    zip: string;
    city?: string;
    state?: string;
  };
  destination: {
    zip: string;
    city?: string;
    state?: string;
  };
  cargo: {
    pieces: number;
    weight: number;      // in lbs
    dimensions: {
      length: number;    // in inches
      width: number;
      height: number;
    };
    freightClass?: number;
    hazmat?: boolean;
  };
  serviceType: 'LCL' | 'FCL' | 'TRUCKING' | 'DOOR_TO_DOOR';
}

// Shipment tracking structure
export interface ShipmentStatus {
  shipmentId: string;
  status: 'pending' | 'booked' | 'in_transit' | 'delivered' | 'exception';
  carrier: string;
  lastUpdate: Date;
  events: ShipmentEvent[];
}

export interface ShipmentEvent {
  timestamp: Date;
  location: string;
  description: string;
  type: 'pickup' | 'transit' | 'delivery' | 'exception';
}

// Escalation structure
export interface Escalation {
  reason: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  originalRequest: string;
  attemptedAgents: AgentId[];
  context: Record<string, unknown>;
}

// Tool result structure
export interface ToolResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
