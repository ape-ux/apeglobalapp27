import type { Carrier } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://app.apeglobal.io/api:v1';

// Request/Response types for TQL Carrier API
export interface CarrierCreateRequest {
    name: string;
    mc_number?: string;
    dot_number?: string;
    scac_code?: string;
    contact_name?: string;
    contact_email?: string;
    contact_phone?: string;
    address?: {
        street?: string;
        city?: string;
        state?: string;
        zip?: string;
        country?: string;
    };
    insurance_info?: {
        policy_number?: string;
        expiration_date?: string;
        coverage_amount?: number;
    };
    equipment_types?: string[];
    service_areas?: string[];
    is_active?: boolean;
    notes?: string;
}

export interface CarrierUpdateRequest extends Partial<CarrierCreateRequest> {
    id: string;
}

export interface CarrierSearchParams {
    search?: string;
    status?: 'active' | 'inactive' | 'all';
    equipment_type?: string;
    service_area?: string;
    page?: number;
    limit?: number;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
}

export interface CarrierListResponse {
    items: Carrier[];
    total: number;
    page: number;
    limit: number;
}

export interface CarrierContact {
    id: string;
    carrier_id: string;
    name: string;
    title?: string;
    email?: string;
    phone?: string;
    is_primary: boolean;
}

export interface CarrierInsurance {
    id: string;
    carrier_id: string;
    policy_type: string;
    policy_number: string;
    provider: string;
    coverage_amount: number;
    effective_date: string;
    expiration_date: string;
    is_verified: boolean;
}

export interface TrailerType {
    id: string;
    code: string;
    description: string;
    category: string;
}

export interface DOTLookupResponse {
    dot_number: string;
    legal_name: string;
    dba_name?: string;
    mc_number?: string;
    address: {
        street: string;
        city: string;
        state: string;
        zip: string;
    };
    phone?: string;
    power_units?: number;
    drivers?: number;
    safety_rating?: string;
    insurance_status?: string;
    carrier_operation?: string[];
}

export interface CarrierRateRequest {
    carrier_id: string;
    origin_zip: string;
    destination_zip: string;
    equipment_type: string;
    weight?: number;
    pickup_date?: string;
}

export interface CarrierRateResponse {
    carrier_id: string;
    carrier_name: string;
    rate: number;
    transit_days: number;
    valid_until: string;
    rate_breakdown?: {
        linehaul: number;
        fuel_surcharge: number;
        accessorials: number;
    };
}

export interface TQLAuthResponse {
    access_token: string;
    token_type: string;
    expires_in: number;
}

export interface TQLQuoteRequest {
    origin_zip: string;
    destination_zip: string;
    weight: number;
    freight_class?: string;
    pickup_date?: string;
    accessorials?: string[];
    pieces?: number;
    commodity?: string;
}

export interface TQLQuoteResponse {
    quote_id: string;
    rates: Array<{
        carrier_id: string;
        carrier_name: string;
        scac: string;
        service_type: string;
        transit_days: number;
        rate: number;
        guaranteed?: boolean;
        valid_until: string;
    }>;
}

export interface ShipmentTenderRequest {
    quote_id: string;
    carrier_id: string;
    shipper_info: {
        name: string;
        address: string;
        city: string;
        state: string;
        zip: string;
        contact_name: string;
        contact_phone: string;
    };
    consignee_info: {
        name: string;
        address: string;
        city: string;
        state: string;
        zip: string;
        contact_name: string;
        contact_phone: string;
    };
    pickup_date: string;
    pickup_instructions?: string;
    delivery_instructions?: string;
    reference_numbers?: string[];
    special_instructions?: string;
}

export interface ShipmentTenderResponse {
    shipment_id: string;
    pro_number: string;
    pickup_number: string;
    status: string;
    estimated_delivery: string;
}

export interface POTrackingResponse {
    po_number: string;
    shipments: Array<{
        shipment_id: string;
        pro_number: string;
        carrier: string;
        status: string;
        origin: string;
        destination: string;
        pickup_date: string;
        delivery_date?: string;
        current_location?: string;
        events: Array<{
            timestamp: string;
            status: string;
            location: string;
            description: string;
        }>;
    }>;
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

export const carrierService = {
    // TQL Authentication
    async getTQLToken(): Promise<TQLAuthResponse> {
        return apiRequest('/tql/auth/token', {
            method: 'POST',
        });
    },

    // TQL LTL Quote
    async getTQLQuote(request: TQLQuoteRequest): Promise<TQLQuoteResponse> {
        return apiRequest('/tql/quotes/ltl', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // TQL Shipment Tender
    async tenderShipment(request: ShipmentTenderRequest): Promise<ShipmentTenderResponse> {
        return apiRequest('/tql/shipment/tender', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // TQL PO Tracking
    async trackByPO(poNumber: string): Promise<POTrackingResponse> {
        return apiRequest(`/tql/tracking/po/${encodeURIComponent(poNumber)}`, {
            method: 'GET',
        });
    },

    // Get all carriers
    async getCarriers(params?: CarrierSearchParams): Promise<CarrierListResponse> {
        const searchParams = new URLSearchParams();
        if (params?.search) searchParams.append('search', params.search);
        if (params?.status) searchParams.append('status', params.status);
        if (params?.equipment_type) searchParams.append('equipment_type', params.equipment_type);
        if (params?.service_area) searchParams.append('service_area', params.service_area);
        if (params?.page) searchParams.append('page', params.page.toString());
        if (params?.limit) searchParams.append('limit', params.limit.toString());
        if (params?.sort_by) searchParams.append('sort_by', params.sort_by);
        if (params?.sort_order) searchParams.append('sort_order', params.sort_order);

        return apiRequest(`/Carriers/v2/Carriers?${searchParams.toString()}`, {
            method: 'GET',
        });
    },

    // Get carrier by ID
    async getCarrierById(id: string): Promise<Carrier> {
        return apiRequest(`/Carriers/v2/Carriers/${id}`, {
            method: 'GET',
        });
    },

    // Create a new carrier
    async createCarrier(carrier: CarrierCreateRequest): Promise<Carrier> {
        return apiRequest('/Carriers/v2/Carriers', {
            method: 'POST',
            body: JSON.stringify(carrier),
        });
    },

    // Update an existing carrier
    async updateCarrier(id: string, carrier: Partial<CarrierCreateRequest>): Promise<Carrier> {
        return apiRequest(`/Carriers/v2/Carriers/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(carrier),
        });
    },

    // Delete a carrier
    async deleteCarrier(id: string): Promise<{ success: boolean }> {
        return apiRequest(`/Carriers/v2/Carriers/${id}`, {
            method: 'DELETE',
        });
    },

    // Get carrier contacts
    async getCarrierContacts(carrierId: string): Promise<CarrierContact[]> {
        return apiRequest(`/Carriers/v2/Contacts?carrier_id=${carrierId}`, {
            method: 'GET',
        });
    },

    // Add carrier contact
    async addCarrierContact(contact: Omit<CarrierContact, 'id'>): Promise<CarrierContact> {
        return apiRequest('/Carriers/v2/Contacts', {
            method: 'POST',
            body: JSON.stringify(contact),
        });
    },

    // Update carrier contact
    async updateCarrierContact(id: string, contact: Partial<CarrierContact>): Promise<CarrierContact> {
        return apiRequest(`/Carriers/v2/Contacts/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(contact),
        });
    },

    // Delete carrier contact
    async deleteCarrierContact(id: string): Promise<{ success: boolean }> {
        return apiRequest(`/Carriers/v2/Contacts/${id}`, {
            method: 'DELETE',
        });
    },

    // Get carrier insurance records
    async getCarrierInsurance(carrierId: string): Promise<CarrierInsurance[]> {
        return apiRequest(`/Carriers/v2/Insurance?carrier_id=${carrierId}`, {
            method: 'GET',
        });
    },

    // Add carrier insurance
    async addCarrierInsurance(insurance: Omit<CarrierInsurance, 'id'>): Promise<CarrierInsurance> {
        return apiRequest('/Carriers/v2/Insurance', {
            method: 'POST',
            body: JSON.stringify(insurance),
        });
    },

    // Update carrier insurance
    async updateCarrierInsurance(id: string, insurance: Partial<CarrierInsurance>): Promise<CarrierInsurance> {
        return apiRequest(`/Carriers/v2/Insurance/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(insurance),
        });
    },

    // Delete carrier insurance
    async deleteCarrierInsurance(id: string): Promise<{ success: boolean }> {
        return apiRequest(`/Carriers/v2/Insurance/${id}`, {
            method: 'DELETE',
        });
    },

    // Get trailer types
    async getTrailerTypes(): Promise<TrailerType[]> {
        return apiRequest('/Carriers/v2/TrailerTypes', {
            method: 'GET',
        });
    },

    // DOT number lookup
    async lookupDOT(dotNumber: string): Promise<DOTLookupResponse> {
        return apiRequest(`/Carriers/v2/DOTLookup/${dotNumber}`, {
            method: 'GET',
        });
    },

    // Get carrier rate
    async getCarrierRate(request: CarrierRateRequest): Promise<CarrierRateResponse> {
        return apiRequest('/Carriers/v2/Rate', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Validate carrier MC number
    async validateMCNumber(mcNumber: string): Promise<{ valid: boolean; carrier_info?: DOTLookupResponse }> {
        return apiRequest(`/Carriers/v2/ValidateMC/${mcNumber}`, {
            method: 'GET',
        });
    },

    // Get carrier performance metrics
    async getCarrierPerformance(carrierId: string, dateRange?: { start: string; end: string }): Promise<{
        on_time_pickup: number;
        on_time_delivery: number;
        claims_ratio: number;
        average_transit_days: number;
        total_shipments: number;
    }> {
        const params = new URLSearchParams();
        if (dateRange?.start) params.append('start_date', dateRange.start);
        if (dateRange?.end) params.append('end_date', dateRange.end);

        return apiRequest(`/Carriers/v2/Performance/${carrierId}?${params.toString()}`, {
            method: 'GET',
        });
    },

    // Activate/deactivate carrier
    async setCarrierStatus(id: string, isActive: boolean): Promise<Carrier> {
        return apiRequest(`/Carriers/v2/Carriers/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ is_active: isActive }),
        });
    },
};

export default carrierService;