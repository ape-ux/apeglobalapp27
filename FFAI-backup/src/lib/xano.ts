// Xano API Configuration
const XANO_API_BASE = import.meta.env.VITE_XANO_API_BASE || 'https://xjlt-4ifj-k7qu.n7e.xano.io/api:QC35j52Y';
const XANO_MCP_BASE = import.meta.env.VITE_XANO_MCP_BASE || 'https://xjlt-4ifj-k7qu.n7e.xano.io/x2/mcp/freight_flow_ai_v1/mcp';
const XANO_AGENT_BASE = import.meta.env.VITE_XANO_AGENT_BASE || 'https://xjlt-4ifj-k7qu.n7e.xano.io/api:E1Skvg8o';
const XANO_AGENT_ID = import.meta.env.VITE_XANO_AGENT_ID || '3';
const XANO_EXFREIGHT_BASE = import.meta.env.VITE_XANO_EXFREIGHT_BASE || 'https://xjlt-4ifj-k7qu.n7e.xano.io/api:apAm8rq0';
const XANO_DB_BASE = import.meta.env.VITE_XANO_DB_BASE || 'https://xjlt-4ifj-k7qu.n7e.xano.io/api:MOZVC8ir';
const XANO_STRIPE_BASE = import.meta.env.VITE_XANO_STRIPE_BASE || 'https://xjlt-4ifj-k7qu.n7e.xano.io/api:UQuTJ3vx';

// TAI Cloud API Configuration (direct API calls)
const TAI_CLOUD_BASE = import.meta.env.VITE_TAI_CLOUD_BASE || 'https://www.taicloud.net/PublicApi/Shipping/v2';

import type {
  RateQuoteRequest,
  QuoteResult,
  QuoteApiResponse,
  BookShipmentRequest,
  BookShipmentResponse,
  UpdateShipmentRequest,
  DispatchShipmentRequest,
  ShipmentListResponse,
  DispatchShipmentResponse,
  Shipment,
  CustomerProfile,
  Accessorial,
  ExFreightRatingRequest,
  ExFreightRatingResponse,
  ExFreightBookingRequest,
  ExFreightBookingResponse,
  ExFreightTrackingResponse,
  ExFreightPingResponse,
  AppUserProfile,
  AdminUser,
  Role,
  EventLog,
  AdminDashboardStats,
  Client,
  ApiKey,
  SubscriptionPlan,
  Subscription,
  PaymentMethod,
  BillingHistory,
  Vendor,
  BillingCode,
  CommissionPlan,
  CommissionEntry,
  Invoice,
  InvoiceLineItem,
  AccountsReceivable,
  AccountsPayable,
  PayCargoAccount,
  FreightPayment,
  Tenant,
  Permission,
  UserRole,
  TAITrackingUpdateRequest,
  TAITrackingUpdateResponse,
} from '@/types/shipping';

interface XanoAuthResponse {
  authToken: string;
  user_id: string;
}

interface XanoUser {
  id: number;
  created_at: number;
  name: string;
  email: string;
  account_id: number;
  role: 'admin' | 'member';
  profile_picture?: {
    access: string;
    path: string;
    name: string;
    type: string;
    size: number;
    mime: string;
    meta: { width: number; height: number };
    url: string;
  };
  llm_api_key?: string;
}

interface XanoError {
  message: string;
  code?: string;
}

class XanoClient {
  private baseUrl: string;
  private mcpBaseUrl: string;
  private agentBaseUrl: string;
  private agentId: string;
  private exfreightBaseUrl: string;
  private dbBaseUrl: string;
  private stripeBaseUrl: string;
  private taiCloudBaseUrl: string;
  private authToken: string | null = null;

  constructor(baseUrl: string, mcpBaseUrl: string, agentBaseUrl: string, agentId: string, exfreightBaseUrl: string, dbBaseUrl: string, stripeBaseUrl: string, taiCloudBaseUrl: string) {
    this.baseUrl = baseUrl;
    this.mcpBaseUrl = mcpBaseUrl;
    this.agentBaseUrl = agentBaseUrl;
    this.agentId = agentId;
    this.exfreightBaseUrl = exfreightBaseUrl;
    this.dbBaseUrl = dbBaseUrl;
    this.stripeBaseUrl = stripeBaseUrl;
    this.taiCloudBaseUrl = taiCloudBaseUrl;
    this.authToken = localStorage.getItem('xano_token');
  }

  setAuthToken(token: string) {
    this.authToken = token;
    localStorage.setItem('xano_token', token);
  }

  clearAuthToken() {
    this.authToken = null;
    localStorage.removeItem('xano_token');
  }

  getAuthToken(): string | null {
    return this.authToken;
  }

  isAuthenticated(): boolean {
    return !!this.authToken;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (this.authToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.authToken}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'An error occurred');
    }

    return data;
  }

  // Generic request for Database CRUD API (api:MOZVC8ir)
  private async dbRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (this.authToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.authToken}`;
    }

    const response = await fetch(`${this.dbBaseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'An error occurred');
    }

    return data;
  }

  // Generic request for Stripe Checkout API (api:UQuTJ3vx)
  private async stripeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (this.authToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.authToken}`;
    }

    const response = await fetch(`${this.stripeBaseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'An error occurred');
    }

    return data;
  }

  async signup(email: string, password: string, name?: string): Promise<XanoAuthResponse> {
    const data = await this.request<XanoAuthResponse>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    
    if (data.authToken) {
      this.setAuthToken(data.authToken);
    }
    
    return data;
  }

  async login(email: string, password: string): Promise<XanoAuthResponse> {
    const data = await this.request<XanoAuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    if (data.authToken) {
      this.setAuthToken(data.authToken);
    }
    
    return data;
  }

  async logout(): Promise<void> {
    this.clearAuthToken();
  }

  async getMe(): Promise<XanoUser> {
    return this.request<XanoUser>('/auth/me');
  }

  // MCP Chat Stream - POST to send messages using JSON-RPC 2.0 format
  async sendChatMessage(message: string, llmApiKey?: string): Promise<Response> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'text/event-stream, application/json',
    };
    
    if (this.authToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.authToken}`;
    }

    // JSON-RPC 2.0 format required by Xano MCP
    const jsonRpcBody = {
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'sampling/createMessage',
      params: {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: message
            }
          }
        ],
        ...(llmApiKey && { llm_api_key: llmApiKey })
      }
    };

    return fetch(`${this.mcpBaseUrl}/stream`, {
      method: 'POST',
      headers,
      body: JSON.stringify(jsonRpcBody),
    });
  }

  // MCP SSE endpoint for real-time streaming
  getMcpSseUrl(): string {
    return `${this.mcpBaseUrl}/sse`;
  }

  // Freight Flow Agent - Stream endpoint
  async sendAgentMessage(message: string, history?: any[], userContext?: any): Promise<Response> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (this.authToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.authToken}`;
    }

    const messages = [
      ...(history || []),
      {
        role: 'user',
        content: message
      }
    ];

    const body = {
      messages,
      user_context: userContext || {}
    };

    return fetch(`${this.agentBaseUrl}/agent/${this.agentId}/stream`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
  }

  // Get or create conversation - routes to Agent API
  async getOrCreateConversation(): Promise<any> {
    return this.agentRequest('/conversation', {
      method: 'POST',
    });
  }

  // Log message in conversation - routes to Agent API
  async logMessage(conversationId: number, role: string, content: string, toolCalls?: any): Promise<any> {
    return this.agentRequest('/message', {
      method: 'POST',
      body: JSON.stringify({
        conversation_id: conversationId,
        role,
        content,
        tool_calls: toolCalls,
      }),
    });
  }

  // Get conversation messages - routes to Agent API
  async getConversationMessages(conversationId: number): Promise<any[]> {
    return this.agentRequest<any[]>(`/conversation/${conversationId}/messages`, {
      method: 'GET',
    });
  }

  // Update user profile
  async updateProfile(data: Partial<XanoUser>): Promise<XanoUser> {
    console.log('Updating profile with data:', data);
    const result = await this.request<XanoUser>('/auth/user', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    console.log('Profile update response:', result);
    return result;
  }

  // Upload profile picture
  async uploadProfilePicture(file: File): Promise<XanoUser> {
    const formData = new FormData();
    formData.append('profile_picture', file);

    const headers: HeadersInit = {};
    if (this.authToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.authToken}`;
    }

    console.log('Uploading profile picture:', {
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      endpoint: `${this.baseUrl}/auth/user`
    });

    const response = await fetch(`${this.baseUrl}/auth/user`, {
      method: 'PATCH',
      headers,
      body: formData,
    });

    console.log('Upload response status:', response.status);

    const data = await response.json();
    console.log('Upload response data:', data);

    if (!response.ok) {
      throw new Error(data.message || 'Failed to upload profile picture');
    }

    return data;
  }

  // ============ SHIPPING API METHODS ============

  // Helper for agent base requests (shipping endpoints)
  private async agentRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (this.authToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.authToken}`;
    }

    const response = await fetch(`${this.agentBaseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'An error occurred');
    }

    return data;
  }

  // Get Rate Quote - PUT /shipping/getRateQuote
  // Note: This API takes 30-60 seconds to respond
  async getRateQuote(request: RateQuoteRequest): Promise<QuoteApiResponse> {
    return this.agentRequest<QuoteApiResponse>('/shipping/getRateQuote', {
      method: 'PUT',
      body: JSON.stringify({ data: request }),
    });
  }

  // Get Shipments - GET /get_shipments
  async getShipments(page = 1, per_page = 20): Promise<ShipmentListResponse> {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      per_page: per_page.toString(),
    });

    return this.agentRequest<ShipmentListResponse>(`/get_shipments?${queryParams.toString()}`, {
      method: 'GET',
    });
  }

  // ============ ACTIVITY LOGGING ============

  // Log an activity
  async logActivity(activity: {
    type: string;
    title: string;
    description: string;
    metadata?: Record<string, any>;
  }): Promise<any> {
    return this.dbRequest('/activity', {
      method: 'POST',
      body: JSON.stringify(activity),
    });
  }

  // Get activities list
  async getActivities(page = 1, per_page = 50): Promise<{ activities: any[]; total: number }> {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      per_page: per_page.toString(),
    });

    return this.dbRequest<{ activities: any[]; total: number }>(`/activity?${queryParams.toString()}`, {
      method: 'GET',
    });
  }

  // Get Quote Result by ID - GET /quuote_id_result_
  async getQuoteResultById(quoteResultId: string): Promise<QuoteResult> {
    return this.agentRequest<QuoteResult>(`/quuote_id_result_?quote_result_id=${quoteResultId}`);
  }

  // Book Shipment - POST /shipment/book
  async bookShipment(request: BookShipmentRequest): Promise<BookShipmentResponse> {
    return this.agentRequest<BookShipmentResponse>('/shipment/book', {
      method: 'POST',
      body: JSON.stringify({ data: request }),
    });
  }

  // Update Shipment - PATCH /shipment/update
  async updateShipment(request: UpdateShipmentRequest): Promise<Shipment> {
    return this.agentRequest<Shipment>('/shipment/update', {
      method: 'PATCH',
      body: JSON.stringify({ data: request }),
    });
  }

  // Dispatch Shipment - POST /shipment/dispatch
  async dispatchShipment(request: DispatchShipmentRequest): Promise<DispatchShipmentResponse> {
    return this.agentRequest<DispatchShipmentResponse>('/shipment/dispatch', {
      method: 'POST',
      body: JSON.stringify({ data: request }),
    });
  }

  // Get Customer Profile - GET /customer/profile
  async getCustomerProfile(): Promise<CustomerProfile> {
    return this.agentRequest<CustomerProfile>('/customer/profile');
  }

  // Update Customer Profile - PATCH /customer/profile
  async updateCustomerProfile(data: Partial<CustomerProfile>): Promise<CustomerProfile> {
    return this.agentRequest<CustomerProfile>('/customer/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // Sync Accessorials - POST /sync_accessorials
  async syncAccessorials(): Promise<{ status: string; message: string; processed_count: string }> {
    return this.agentRequest('/sync_accessorials', {
      method: 'POST',
    });
  }

  // ============ TAI CLOUD DIRECT API METHODS ============

  // Helper for TAI Cloud API requests
  private async taiCloudRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(options.headers || {}),
    };

    // TAI Cloud uses its own authentication - the auth token from Xano
    // should be mapped to TAI credentials in the backend
    if (this.authToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.authToken}`;
    }

    const response = await fetch(`${this.taiCloudBaseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error || 'TAI Cloud API error occurred');
    }

    return data;
  }

  // TAI Tracking Update - PUT /shipping/updateStatus
  // Updates shipment status and tracking information via Xano Agent API (which proxies to TAI Cloud)
  async updateTrackingStatus(request: TAITrackingUpdateRequest): Promise<TAITrackingUpdateResponse> {
    return this.agentRequest<TAITrackingUpdateResponse>('/shipping/updateStatus', {
      method: 'PUT',
      body: JSON.stringify({ data: request }),
    });
  }

  // Helper method to update shipment status with simplified parameters
  async updateShipmentStatus(
    referenceNumber: string,
    status: 'Quote' | 'Booked' | 'Dispatched' | 'PickedUp' | 'InTransit' | 'OutForDelivery' | 'Delivered' | 'Exception' | 'Cancelled',
    options?: {
      referenceType?: 'Reference Number' | 'PRO Number' | 'BOL Number' | 'PO Number';
      transitType?: 'PickupLocal' | 'DeliveryLocal' | 'PickupDray' | 'DeliveryDray' | 'LineHaul';
      pickupReadyDateTime?: string;
      deliveryEstimatedDateTime?: string;
      actualPickupDepartureDateTime?: string;
      proofOfDeliverySignedBy?: string;
    }
  ): Promise<TAITrackingUpdateResponse> {
    const request: TAITrackingUpdateRequest = {
      referenceNumbers: [
        {
          referenceType: options?.referenceType || 'Reference Number',
          value: referenceNumber,
        },
      ],
      transitType: options?.transitType || 'PickupLocal',
      trackingUpdate: {
        shipmentStatus: status,
        pickupReadyDateTime: options?.pickupReadyDateTime,
        deliveryEstimatedDateTime: options?.deliveryEstimatedDateTime,
        actualPickupDepartureDateTime: options?.actualPickupDepartureDateTime,
        proofOfDeliverySignedBy: options?.proofOfDeliverySignedBy,
      },
    };

    return this.updateTrackingStatus(request);
  }

  // ============ EX FREIGHT API V2 METHODS ============

  // Helper for Ex Freight API requests
  private async exfreightRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };

    if (this.authToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.authToken}`;
    }

    const response = await fetch(`${this.exfreightBaseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error || 'An error occurred');
    }

    return data;
  }

  // Ex Freight Ping - GET /ping - Check connectivity and authentication
  async exfreightPing(): Promise<ExFreightPingResponse> {
    return this.exfreightRequest<ExFreightPingResponse>('/ping');
  }

  // Ex Freight Rating - POST /rating - Get shipment rate quotes
  async exfreightGetRates(request: ExFreightRatingRequest): Promise<ExFreightRatingResponse> {
    return this.exfreightRequest<ExFreightRatingResponse>('/rating', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Ex Freight Booking - POST /booking - Book a shipment
  async exfreightBookShipment(request: ExFreightBookingRequest): Promise<ExFreightBookingResponse> {
    return this.exfreightRequest<ExFreightBookingResponse>('/booking', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Ex Freight Tracking - GET /tracking/{billing_code} - Track a shipment
  async exfreightTrackShipment(billingCode: string): Promise<ExFreightTrackingResponse> {
    return this.exfreightRequest<ExFreightTrackingResponse>(`/tracking/${encodeURIComponent(billingCode)}`);
  }

  // Ex Freight Documents - GET /documents - Fetch a shipment document PDF
  async exfreightGetDocument(billingCode: string, documentType: string): Promise<Blob> {
    const headers: HeadersInit = {};

    if (this.authToken) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${this.authToken}`;
    }

    const response = await fetch(
      `${this.exfreightBaseUrl}/documents?billing_code=${encodeURIComponent(billingCode)}&document_type=${encodeURIComponent(documentType)}`,
      { headers }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || 'Failed to fetch document');
    }

    return response.blob();
  }

  // Ex Freight Cities - GET /cities - List UN/LOCODE locodes
  async exfreightGetCities(): Promise<any> {
    return this.exfreightRequest('/cities');
  }

  // ============ USER PROFILE API METHODS ============

  // Get current user's app profile
  async getAppUserProfile(): Promise<AppUserProfile | null> {
    try {
      return await this.request<AppUserProfile>('/user/profile');
    } catch {
      return null;
    }
  }

  // Create or update user profile
  async upsertAppUserProfile(data: Partial<AppUserProfile>): Promise<AppUserProfile> {
    return this.request<AppUserProfile>('/user/profile', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Update user profile
  async updateAppUserProfile(data: Partial<AppUserProfile>): Promise<AppUserProfile> {
    return this.request<AppUserProfile>('/user/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // ============ ADMIN API METHODS ============

  // Get admin dashboard stats
  async getAdminDashboardStats(): Promise<AdminDashboardStats> {
    return this.request<AdminDashboardStats>('/admin/dashboard');
  }

  // Get all users (admin only)
  async getUsers(page: number = 1, perPage: number = 20): Promise<{ users: AdminUser[]; total: number }> {
    return this.request<{ users: AdminUser[]; total: number }>(`/admin/users?page=${page}&per_page=${perPage}`);
  }

  // Get user by ID (admin only)
  async getUserById(userId: number): Promise<AdminUser> {
    return this.request<AdminUser>(`/admin/users/${userId}`);
  }

  // Update user (admin only)
  async updateUser(userId: number, data: Partial<AdminUser>): Promise<AdminUser> {
    return this.request<AdminUser>(`/admin/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // Delete user (admin only)
  async deleteUser(userId: number): Promise<void> {
    return this.request<void>(`/admin/users/${userId}`, {
      method: 'DELETE',
    });
  }

  // Get all roles
  async getRoles(): Promise<Role[]> {
    return this.request<Role[]>('/admin/roles');
  }

  // Assign role to user
  async assignRole(userId: number, roleId: number): Promise<void> {
    return this.request<void>('/admin/user-roles', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, role_id: roleId }),
    });
  }

  // Remove role from user
  async removeRole(userId: number, roleId: number): Promise<void> {
    return this.request<void>('/admin/user-roles', {
      method: 'DELETE',
      body: JSON.stringify({ user_id: userId, role_id: roleId }),
    });
  }

  // Get event logs (admin only)
  async getEventLogs(page: number = 1, perPage: number = 50, filters?: { user_id?: number; event_type?: string }): Promise<{ logs: EventLog[]; total: number }> {
    const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
    if (filters?.user_id) params.append('user_id', String(filters.user_id));
    if (filters?.event_type) params.append('event_type', filters.event_type);
    return this.request<{ logs: EventLog[]; total: number }>(`/admin/event-logs?${params}`);
  }

  // Get clients (for multi-tenant)
  async getClients(): Promise<Client[]> {
    return this.request<Client[]>('/admin/clients');
  }

  // Create client
  async createClient(data: Partial<Client>): Promise<Client> {
    return this.request<Client>('/admin/clients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Update client
  async updateClient(clientId: number, data: Partial<Client>): Promise<Client> {
    return this.request<Client>(`/admin/clients/${clientId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  // Get API keys for current user
  async getApiKeys(): Promise<ApiKey[]> {
    return this.request<ApiKey[]>('/user/api-keys');
  }

  // Create API key
  async createApiKey(name: string, scopes?: string[]): Promise<{ api_key: ApiKey; secret: string }> {
    return this.request<{ api_key: ApiKey; secret: string }>('/user/api-keys', {
      method: 'POST',
      body: JSON.stringify({ name, scopes }),
    });
  }

  // Revoke API key
  async revokeApiKey(keyId: number): Promise<void> {
    return this.request<void>(`/user/api-keys/${keyId}`, {
      method: 'DELETE',
    });
  }

  // ============ STRIPE/BILLING API METHODS ============

  // Subscription Plans
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
    return this.dbRequest<SubscriptionPlan[]>('/subscription_plan');
  }

  async getSubscriptionPlanById(id: number): Promise<SubscriptionPlan> {
    return this.dbRequest<SubscriptionPlan>(`/subscription_plan/${id}`);
  }

  // Current User Subscription
  async getCurrentSubscription(): Promise<Subscription | null> {
    try {
      return await this.request<Subscription>('/billing/subscription');
    } catch {
      return null;
    }
  }

  // Create Stripe Checkout Session - calls /sessions on stripe_checkout API
  async createCheckoutSession(priceId: string, planName: string): Promise<{ sessionId: string; url: string }> {
    const response = await this.stripeRequest<{ id: string; url: string }>('/sessions', {
      method: 'POST',
      body: JSON.stringify({
        success_url: `${window.location.origin}/app/billing?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${window.location.origin}/pricing`,
        mode: 'subscription',
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
      }),
    });
    return { sessionId: response.id, url: response.url };
  }

  // Create Stripe Portal Session (manage subscription)
  async createPortalSession(): Promise<{ url: string }> {
    return this.request<{ url: string }>('/stripe/create-portal-session', {
      method: 'POST',
    });
  }

  // Payment Methods
  async getPaymentMethods(): Promise<PaymentMethod[]> {
    return this.request<PaymentMethod[]>('/billing/payment-methods');
  }

  async setDefaultPaymentMethod(paymentMethodId: number): Promise<void> {
    return this.request<void>(`/billing/payment-methods/${paymentMethodId}/default`, {
      method: 'POST',
    });
  }

  async deletePaymentMethod(paymentMethodId: number): Promise<void> {
    return this.request<void>(`/billing/payment-methods/${paymentMethodId}`, {
      method: 'DELETE',
    });
  }

  // Billing History / Invoices
  async getBillingHistory(page: number = 1, perPage: number = 20): Promise<{ items: BillingHistory[]; total: number }> {
    return this.request<{ items: BillingHistory[]; total: number }>(`/billing/history?page=${page}&per_page=${perPage}`);
  }

  async downloadInvoicePdf(invoiceId: number): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/billing/invoices/${invoiceId}/pdf`, {
      headers: {
        Authorization: `Bearer ${this.authToken}`,
      },
    });
    if (!response.ok) throw new Error('Failed to download invoice');
    return response.blob();
  }

  // ============ VENDOR API METHODS (DB CRUD) ============

  async getVendors(): Promise<Vendor[]> {
    return this.dbRequest<Vendor[]>('/vendor');
  }

  async getVendorById(id: number): Promise<Vendor> {
    return this.dbRequest<Vendor>(`/vendor/${id}`);
  }

  async createVendor(data: Partial<Vendor>): Promise<Vendor> {
    return this.dbRequest<Vendor>('/vendor', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateVendor(id: number, data: Partial<Vendor>): Promise<Vendor> {
    return this.dbRequest<Vendor>(`/vendor/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteVendor(id: number): Promise<void> {
    return this.dbRequest<void>(`/vendor/${id}`, {
      method: 'DELETE',
    });
  }

  // ============ BILLING CODE API METHODS (DB CRUD) ============

  async getBillingCodes(): Promise<BillingCode[]> {
    return this.dbRequest<BillingCode[]>('/billing_code');
  }

  async getBillingCodeById(id: number): Promise<BillingCode> {
    return this.dbRequest<BillingCode>(`/billing_code/${id}`);
  }

  async createBillingCode(data: Partial<BillingCode>): Promise<BillingCode> {
    return this.dbRequest<BillingCode>('/billing_code', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateBillingCode(id: number, data: Partial<BillingCode>): Promise<BillingCode> {
    return this.dbRequest<BillingCode>(`/billing_code/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteBillingCode(id: number): Promise<void> {
    return this.dbRequest<void>(`/billing_code/${id}`, {
      method: 'DELETE',
    });
  }

  // ============ COMMISSION PLAN API METHODS (DB CRUD) ============

  async getCommissionPlans(): Promise<CommissionPlan[]> {
    return this.dbRequest<CommissionPlan[]>('/commission_plan');
  }

  async getCommissionPlanById(id: number): Promise<CommissionPlan> {
    return this.dbRequest<CommissionPlan>(`/commission_plan/${id}`);
  }

  async createCommissionPlan(data: Partial<CommissionPlan>): Promise<CommissionPlan> {
    return this.dbRequest<CommissionPlan>('/commission_plan', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCommissionPlan(id: number, data: Partial<CommissionPlan>): Promise<CommissionPlan> {
    return this.dbRequest<CommissionPlan>(`/commission_plan/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteCommissionPlan(id: number): Promise<void> {
    return this.dbRequest<void>(`/commission_plan/${id}`, {
      method: 'DELETE',
    });
  }

  // ============ COMMISSION ENTRY API METHODS (DB CRUD) ============

  async getCommissionEntries(filters?: { status?: string; user_id?: number }): Promise<CommissionEntry[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.user_id) params.append('user_id', String(filters.user_id));
    const query = params.toString() ? `?${params}` : '';
    return this.dbRequest<CommissionEntry[]>(`/commission_entry${query}`);
  }

  async getCommissionEntryById(id: number): Promise<CommissionEntry> {
    return this.dbRequest<CommissionEntry>(`/commission_entry/${id}`);
  }

  async createCommissionEntry(data: Partial<CommissionEntry>): Promise<CommissionEntry> {
    return this.dbRequest<CommissionEntry>('/commission_entry', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCommissionEntry(id: number, data: Partial<CommissionEntry>): Promise<CommissionEntry> {
    return this.dbRequest<CommissionEntry>(`/commission_entry/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async approveCommissionEntry(id: number): Promise<CommissionEntry> {
    return this.dbRequest<CommissionEntry>(`/commission_entry/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'approved', approved_at: Date.now() }),
    });
  }

  async markCommissionPaid(id: number, paymentReference: string): Promise<CommissionEntry> {
    return this.dbRequest<CommissionEntry>(`/commission_entry/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'paid', paid_at: Date.now(), payment_reference: paymentReference }),
    });
  }

  // ============ INVOICE API METHODS (DB CRUD) ============

  async getInvoices(filters?: { status?: string; customer_id?: number }): Promise<Invoice[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.customer_id) params.append('customer_id', String(filters.customer_id));
    const query = params.toString() ? `?${params}` : '';
    return this.dbRequest<Invoice[]>(`/invoice${query}`);
  }

  async getInvoiceById(id: number): Promise<Invoice> {
    return this.dbRequest<Invoice>(`/invoice/${id}`);
  }

  async createInvoice(data: Partial<Invoice>): Promise<Invoice> {
    return this.dbRequest<Invoice>('/invoice', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateInvoice(id: number, data: Partial<Invoice>): Promise<Invoice> {
    return this.dbRequest<Invoice>(`/invoice/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteInvoice(id: number): Promise<void> {
    return this.dbRequest<void>(`/invoice/${id}`, {
      method: 'DELETE',
    });
  }

  // ============ ACCOUNTS RECEIVABLE/PAYABLE API METHODS ============

  async getAccountsReceivable(filters?: { status?: string }): Promise<AccountsReceivable[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    const query = params.toString() ? `?${params}` : '';
    return this.dbRequest<AccountsReceivable[]>(`/accounts_receivable${query}`);
  }

  async getARSummary(): Promise<{ current: number; overdue_30: number; overdue_60: number; overdue_90: number; total: number }> {
    return this.request<{ current: number; overdue_30: number; overdue_60: number; overdue_90: number; total: number }>('/billing/ar/summary');
  }

  async getAccountsPayable(filters?: { status?: string }): Promise<AccountsPayable[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    const query = params.toString() ? `?${params}` : '';
    return this.dbRequest<AccountsPayable[]>(`/accounts_payable${query}`);
  }

  async getAPSummary(): Promise<{ pending: number; due_this_week: number; overdue: number; total: number }> {
    return this.request<{ pending: number; due_this_week: number; overdue: number; total: number }>('/billing/ap/summary');
  }

  // ============ PAYCARGO API METHODS ============

  async getPayCargoAccount(): Promise<PayCargoAccount | null> {
    try {
      return await this.request<PayCargoAccount>('/paycargo/account');
    } catch {
      return null;
    }
  }

  async connectPayCargoAccount(accountId: string, accountName: string): Promise<PayCargoAccount> {
    return this.request<PayCargoAccount>('/paycargo/connect', {
      method: 'POST',
      body: JSON.stringify({ paycargo_account_id: accountId, account_name: accountName }),
    });
  }

  async getPayCargoBalance(): Promise<{ balance: number; currency: string }> {
    return this.request<{ balance: number; currency: string }>('/paycargo/balance');
  }

  async initiateFreightPayment(shipmentId: number, vendorId: number, amount: number): Promise<FreightPayment> {
    return this.request<FreightPayment>('/paycargo/pay', {
      method: 'POST',
      body: JSON.stringify({ shipment_id: shipmentId, vendor_id: vendorId, amount }),
    });
  }

  async getFreightPaymentStatus(transactionId: string): Promise<FreightPayment> {
    return this.request<FreightPayment>(`/paycargo/transaction/${transactionId}`);
  }

  async getFreightPayments(shipmentId?: number): Promise<FreightPayment[]> {
    const query = shipmentId ? `?shipment_id=${shipmentId}` : '';
    return this.dbRequest<FreightPayment[]>(`/freight_payment${query}`);
  }

  // ============ TENANT API METHODS (DB CRUD) ============

  async getTenants(): Promise<Tenant[]> {
    return this.dbRequest<Tenant[]>('/tenant');
  }

  async getTenantById(id: number): Promise<Tenant> {
    return this.dbRequest<Tenant>(`/tenant/${id}`);
  }

  async createTenant(data: Partial<Tenant>): Promise<Tenant> {
    return this.dbRequest<Tenant>('/tenant', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTenant(id: number, data: Partial<Tenant>): Promise<Tenant> {
    return this.dbRequest<Tenant>(`/tenant/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteTenant(id: number): Promise<void> {
    return this.dbRequest<void>(`/tenant/${id}`, {
      method: 'DELETE',
    });
  }
}

export const xano = new XanoClient(XANO_API_BASE, XANO_MCP_BASE, XANO_AGENT_BASE, XANO_AGENT_ID, XANO_EXFREIGHT_BASE, XANO_DB_BASE, XANO_STRIPE_BASE, TAI_CLOUD_BASE);
export type { XanoAuthResponse, XanoUser, XanoError };
