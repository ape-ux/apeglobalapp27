import type { ChatRequest, ChatResponse, ChatMessage, ChatAgent } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://app.apeglobal.io/api:v1';

interface AgentEndpoints {
    freight_flow: string;
    einstein: string;
    customer_service: string;
}

const AGENT_ENDPOINTS: AgentEndpoints = {
    freight_flow: '/agent/freight_flow/chat',
    einstein: '/einstein/brain',
    customer_service: '/agent/customer_service/chat',
};

const AGENT_NAMES: Record<ChatAgent, string> = {
    freight_flow: 'FreightFlow Agent',
    einstein: 'Einstein AI',
    customer_service: 'Customer Service',
};

export const chatService = {
    async sendMessage(request: ChatRequest): Promise<ChatResponse> {
        const token = localStorage.getItem('authToken');
        const endpoint = AGENT_ENDPOINTS[request.agent];

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            body: JSON.stringify({
                prompt: request.message,
                message: request.message,
                context: request.context,
                action: request.action,
                session_id: request.sessionId,
            }),
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Chat request failed' }));
            throw new Error(error.message || 'Failed to send message');
        }

        const data = await response.json();

        return {
            response: data.response || data.message || data.content || '',
            sessionId: data.session_id || request.sessionId || generateSessionId(),
            agent: request.agent,
            action: data.action,
            context_provided: data.context_provided ?? false,
            model: data.model || 'unknown',
            timestamp: data.timestamp || new Date().toISOString(),
        };
    },

    getAgentName(agent: ChatAgent): string {
        return AGENT_NAMES[agent];
    },

    getAgentDescription(agent: ChatAgent): string {
        const descriptions: Record<ChatAgent, string> = {
            freight_flow: 'Get quotes, book shipments, and track your freight',
            einstein: 'Analyze containers, LFD alerts, and get intelligent recommendations',
            customer_service: 'General support and assistance for your logistics needs',
        };
        return descriptions[agent];
    },

    createUserMessage(content: string, agent?: ChatAgent): ChatMessage {
        return {
            id: generateMessageId(),
            role: 'user',
            content,
            timestamp: new Date().toISOString(),
            agent,
        };
    },

    createAssistantMessage(content: string, agent: ChatAgent, metadata?: ChatMessage['metadata']): ChatMessage {
        return {
            id: generateMessageId(),
            role: 'assistant',
            content,
            timestamp: new Date().toISOString(),
            agent,
            metadata,
        };
    },

    createSystemMessage(content: string): ChatMessage {
        return {
            id: generateMessageId(),
            role: 'system',
            content,
            timestamp: new Date().toISOString(),
        };
    },
};

function generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

function generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export default chatService;
