import type { Customer } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://app.apeglobal.io/api:v1';

// Request/Response types for Customer API
export interface CustomerProfile {
    id: string;
    company_name: string;
    contact_name: string;
    email: string;
    phone?: string;
    address?: {
        street?: string;
        city?: string;
        state?: string;
        zip?: string;
        country?: string;
    };
    billing_address?: {
        street?: string;
        city?: string;
        state?: string;
        zip?: string;
        country?: string;
    };
    payment_terms?: string;
    credit_limit?: number;
    account_status?: 'active' | 'inactive' | 'suspended' | 'pending';
    tax_id?: string;
    notes?: string;
    created_at: string;
    updated_at: string;
}

export interface CustomerProfileUpdateRequest {
    company_name?: string;
    contact_name?: string;
    email?: string;
    phone?: string;
    address?: {
        street?: string;
        city?: string;
        state?: string;
        zip?: string;
        country?: string;
    };
    billing_address?: {
        street?: string;
        city?: string;
        state?: string;
        zip?: string;
        country?: string;
    };
    payment_terms?: string;
    tax_id?: string;
    notes?: string;
}

export interface CustomerServiceConversation {
    conversation_id: string;
    customer_id: string;
    agent_id: string;
    status: 'active' | 'closed' | 'pending';
    subject?: string;
    created_at: string;
    updated_at: string;
    messages: CustomerServiceMessage[];
}

export interface CustomerServiceMessage {
    id: string;
    conversation_id: string;
    role: 'user' | 'agent' | 'system';
    content: string;
    timestamp: string;
    metadata?: {
        action?: string;
        context_provided?: boolean;
        model?: string;
    };
}

export interface ConversationRequest {
    customer_id?: string;
    subject?: string;
    initial_message?: string;
}

export interface ConversationResponse {
    conversation_id: string;
    status: string;
    messages: CustomerServiceMessage[];
    created_at: string;
}

export interface AgentInfo {
    id: string;
    name: string;
    description: string;
    capabilities: string[];
    status: 'available' | 'busy' | 'offline';
    avatar_url?: string;
}

export interface AgentMessageRequest {
    conversation_id: string;
    message: string;
    context?: Record<string, unknown>;
}

export interface AgentMessageResponse {
    message_id: string;
    response: string;
    action?: string;
    context_provided?: boolean;
    timestamp: string;
}

export interface AgentRunRequest {
    agent_id: string;
    prompt: string;
    context?: Record<string, unknown>;
    session_id?: string;
}

export interface AgentRunResponse {
    response: string;
    session_id: string;
    action?: string;
    data?: Record<string, unknown>;
    model: string;
    timestamp: string;
}

export interface CustomerSearchParams {
    search?: string;
    status?: 'active' | 'inactive' | 'all';
    page?: number;
    limit?: number;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
}

export interface CustomerListResponse {
    items: Customer[];
    total: number;
    page: number;
    limit: number;
}

export interface CustomerActivityLog {
    id: string;
    customer_id: string;
    action: string;
    description: string;
    user_id?: string;
    user_name?: string;
    timestamp: string;
    metadata?: Record<string, unknown>;
}

export interface CustomerAlert {
    id: string;
    customer_id: string;
    type: 'payment_due' | 'credit_limit' | 'shipment_issue' | 'general';
    severity: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    message: string;
    is_read: boolean;
    created_at: string;
    expires_at?: string;
}

export interface CustomerAccountingProfile {
    customer_id: string;
    payment_terms: string;
    credit_limit: number;
    current_balance: number;
    available_credit: number;
    payment_method?: string;
    billing_email?: string;
    auto_pay_enabled: boolean;
    last_payment_date?: string;
    last_payment_amount?: number;
}

export interface CustomerShipmentReference {
    id: string;
    customer_id: string;
    reference_type: string;
    reference_value: string;
    shipment_id?: string;
    created_at: string;
}

// Helper function for API requests
async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const token = localStorage.getItem('authToken');

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || `API error: ${response.status}`);
    }

    return response.json();
}

export const customerService = {
    // Get current customer profile
    async getProfile(): Promise<CustomerProfile> {
        return apiRequest('/customer/profile', {
            method: 'GET',
        });
    },

    // Update customer profile
    async updateProfile(data: CustomerProfileUpdateRequest): Promise<CustomerProfile> {
        return apiRequest('/customer/profile', {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    },

    // Create or get active conversation with customer service
    async getOrCreateConversation(request?: ConversationRequest): Promise<ConversationResponse> {
        return apiRequest('/agent/conversation', {
            method: 'POST',
            body: JSON.stringify(request || {}),
        });
    },

    // Log message in agent conversation
    async logAgentMessage(request: AgentMessageRequest): Promise<AgentMessageResponse> {
        return apiRequest('/agent/message', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Get all available AI agents
    async getAgents(): Promise<AgentInfo[]> {
        return apiRequest('/agents', {
            method: 'GET',
        });
    },

    // Get specific agent info
    async getAgentById(agentId: string): Promise<AgentInfo> {
        return apiRequest(`/agent/${agentId}`, {
            method: 'GET',
        });
    },

    // Execute AI agent
    async runAgent(request: AgentRunRequest): Promise<AgentRunResponse> {
        return apiRequest(`/agent/${request.agent_id}/run`, {
            method: 'POST',
            body: JSON.stringify({
                prompt: request.prompt,
                context: request.context,
                session_id: request.session_id,
            }),
        });
    },

    // Stream AI agent responses
    async streamAgent(
        agentId: string,
        prompt: string,
        onChunk: (chunk: string) => void,
        context?: Record<string, unknown>
    ): Promise<void> {
        const token = localStorage.getItem('authToken');

        const response = await fetch(`${API_BASE_URL}/agent/${agentId}/stream`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            body: JSON.stringify({ prompt, context }),
        });

        if (!response.ok) {
            throw new Error('Failed to stream agent response');
        }

        const reader = response.body?.getReader();
        if (!reader) {
            throw new Error('No response body');
        }

        const decoder = new TextDecoder();
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            onChunk(chunk);
        }
    },

    // Get customers list (for admin/staff)
    async getCustomers(params?: CustomerSearchParams): Promise<CustomerListResponse> {
        const searchParams = new URLSearchParams();
        if (params?.search) searchParams.append('search', params.search);
        if (params?.status) searchParams.append('status', params.status);
        if (params?.page) searchParams.append('page', params.page.toString());
        if (params?.limit) searchParams.append('limit', params.limit.toString());
        if (params?.sort_by) searchParams.append('sort_by', params.sort_by);
        if (params?.sort_order) searchParams.append('sort_order', params.sort_order);

        return apiRequest(`/Customer/v2/Customers?${searchParams.toString()}`, {
            method: 'GET',
        });
    },

    // Get customer by ID
    async getCustomerById(id: string): Promise<Customer> {
        return apiRequest(`/Customer/v2/Customers/${id}`, {
            method: 'GET',
        });
    },

    // Get customer by reference
    async getCustomerByReference(referenceType: string, referenceValue: string): Promise<Customer> {
        return apiRequest(`/Customer/v2/CustomersByReference?type=${referenceType}&value=${referenceValue}`, {
            method: 'GET',
        });
    },

    // Create customer
    async createCustomer(customer: Partial<Customer>): Promise<Customer> {
        return apiRequest('/Customer/v2/Customers', {
            method: 'POST',
            body: JSON.stringify(customer),
        });
    },

    // Update customer
    async updateCustomer(id: string, customer: Partial<Customer>): Promise<Customer> {
        return apiRequest(`/Customer/v2/Customers/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(customer),
        });
    },

    // Delete customer
    async deleteCustomer(id: string): Promise<{ success: boolean }> {
        return apiRequest(`/Customer/v2/Customers/${id}`, {
            method: 'DELETE',
        });
    },

    // Get customer activity logs
    async getActivityLogs(customerId: string, params?: {
        page?: number;
        limit?: number;
        start_date?: string;
        end_date?: string;
    }): Promise<{ items: CustomerActivityLog[]; total: number }> {
        const searchParams = new URLSearchParams();
        searchParams.append('customer_id', customerId);
        if (params?.page) searchParams.append('page', params.page.toString());
        if (params?.limit) searchParams.append('limit', params.limit.toString());
        if (params?.start_date) searchParams.append('start_date', params.start_date);
        if (params?.end_date) searchParams.append('end_date', params.end_date);

        return apiRequest(`/Customer/v2/ActivityLogs?${searchParams.toString()}`, {
            method: 'GET',
        });
    },

    // Get customer alerts
    async getAlerts(customerId: string): Promise<CustomerAlert[]> {
        return apiRequest(`/Customer/v2/Alerts?customer_id=${customerId}`, {
            method: 'GET',
        });
    },

    // Dismiss customer alert
    async dismissAlert(alertId: string): Promise<{ success: boolean }> {
        return apiRequest(`/Customer/v2/Alerts/${alertId}`, {
            method: 'PATCH',
            body: JSON.stringify({ is_read: true }),
        });
    },

    // Get customer accounting profile
    async getAccountingProfile(customerId: string): Promise<CustomerAccountingProfile> {
        return apiRequest(`/Customer/v2/AccountingProfiles?customer_id=${customerId}`, {
            method: 'GET',
        });
    },

    // Update customer accounting profile
    async updateAccountingProfile(
        customerId: string,
        data: Partial<CustomerAccountingProfile>
    ): Promise<CustomerAccountingProfile> {
        return apiRequest(`/Customer/v2/AccountingProfiles/${customerId}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    },

    // Get customer addresses
    async getAddresses(customerId: string): Promise<Array<{
        id: string;
        type: 'shipping' | 'billing' | 'both';
        is_default: boolean;
        address: {
            street: string;
            city: string;
            state: string;
            zip: string;
            country: string;
        };
    }>> {
        return apiRequest(`/Customer/v2/Addresses?customer_id=${customerId}`, {
            method: 'GET',
        });
    },

    // Add customer address
    async addAddress(customerId: string, address: {
        type: 'shipping' | 'billing' | 'both';
        is_default?: boolean;
        address: {
            street: string;
            city: string;
            state: string;
            zip: string;
            country?: string;
        };
    }): Promise<{ id: string }> {
        return apiRequest('/Customer/v2/Addresses', {
            method: 'POST',
            body: JSON.stringify({ customer_id: customerId, ...address }),
        });
    },

    // Update customer address
    async updateAddress(addressId: string, data: {
        type?: 'shipping' | 'billing' | 'both';
        is_default?: boolean;
        address?: {
            street?: string;
            city?: string;
            state?: string;
            zip?: string;
            country?: string;
        };
    }): Promise<{ success: boolean }> {
        return apiRequest(`/Customer/v2/Addresses/${addressId}`, {
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    },

    // Delete customer address
    async deleteAddress(addressId: string): Promise<{ success: boolean }> {
        return apiRequest(`/Customer/v2/Addresses/${addressId}`, {
            method: 'DELETE',
        });
    },

    // Get customer shipment references
    async getShipmentReferences(customerId: string): Promise<CustomerShipmentReference[]> {
        return apiRequest(`/Customer/v2/ShipmentReferenceTypes?customer_id=${customerId}`, {
            method: 'GET',
        });
    },

    // Get customer product catalog
    async getProductCatalog(customerId: string): Promise<Array<{
        id: string;
        sku: string;
        name: string;
        description?: string;
        weight?: number;
        dimensions?: {
            length: number;
            width: number;
            height: number;
        };
        freight_class?: string;
        nmfc_code?: string;
        is_hazmat?: boolean;
    }>> {
        return apiRequest(`/Customer/v2/ProductCatalog?customer_id=${customerId}`, {
            method: 'GET',
        });
    },

    // Add product to customer catalog
    async addProduct(customerId: string, product: {
        sku: string;
        name: string;
        description?: string;
        weight?: number;
        dimensions?: {
            length: number;
            width: number;
            height: number;
        };
        freight_class?: string;
        nmfc_code?: string;
        is_hazmat?: boolean;
    }): Promise<{ id: string }> {
        return apiRequest('/Customer/v2/ProductCatalog', {
            method: 'POST',
            body: JSON.stringify({ customer_id: customerId, ...product }),
        });
    },
};

export default customerService;
