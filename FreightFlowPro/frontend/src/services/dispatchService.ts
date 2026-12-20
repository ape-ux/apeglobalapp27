import type { Shipment } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://app.apeglobal.io/api:v1';

// Request/Response types for Dispatch/Shipping API
export interface DispatchRequest {
    shipment_id: string;
    carrier_id: string;
    pickup_date: string;
    pickup_time_from?: string;
    pickup_time_to?: string;
    delivery_date?: string;
    special_instructions?: string;
    driver_info?: {
        name?: string;
        phone?: string;
        truck_number?: string;
        trailer_number?: string;
    };
}

export interface DispatchResponse {
    success: boolean;
    shipment_id: string;
    dispatch_id: string;
    pro_number?: string;
    pickup_number?: string;
    status: string;
    carrier_confirmation?: string;
    estimated_pickup: string;
    estimated_delivery?: string;
    message?: string;
}

export interface TrackingUpdateRequest {
    shipment_id: string;
    status: string;
    location?: {
        city?: string;
        state?: string;
        zip?: string;
        lat?: number;
        lng?: number;
    };
    notes?: string;
    eta?: string;
}

export interface TrackingResponse {
    shipment_id: string;
    pro_number?: string;
    carrier: string;
    status: string;
    current_location?: {
        city: string;
        state: string;
        zip?: string;
        lat?: number;
        lng?: number;
        timestamp: string;
    };
    origin: {
        city: string;
        state: string;
        zip: string;
    };
    destination: {
        city: string;
        state: string;
        zip: string;
    };
    pickup_date?: string;
    delivery_date?: string;
    estimated_delivery?: string;
    events: TrackingEvent[];
}

export interface TrackingEvent {
    timestamp: string;
    status: string;
    location?: string;
    description: string;
    code?: string;
}

export interface AftershipTrackingRequest {
    tracking_number: string;
    carrier_slug?: string;
    title?: string;
    customer_name?: string;
    order_id?: string;
}

export interface AftershipTrackingResponse {
    tracking_id: string;
    tracking_number: string;
    carrier: string;
    status: string;
    substatus?: string;
    origin?: string;
    destination?: string;
    signed_by?: string;
    expected_delivery?: string;
    checkpoints: Array<{
        checkpoint_time: string;
        city?: string;
        state?: string;
        country?: string;
        location?: string;
        message: string;
        tag: string;
        subtag?: string;
    }>;
}

export interface BookShipmentRequest {
    quote_id: string;
    quote_result_id: string;
    carrier_id: string;
    shipper: {
        company_name: string;
        contact_name: string;
        phone: string;
        email?: string;
        address: string;
        city: string;
        state: string;
        zip: string;
    };
    consignee: {
        company_name: string;
        contact_name: string;
        phone: string;
        email?: string;
        address: string;
        city: string;
        state: string;
        zip: string;
    };
    pickup_date: string;
    pickup_time_from?: string;
    pickup_time_to?: string;
    delivery_date?: string;
    commodities: Array<{
        description: string;
        weight: number;
        pieces: number;
        freight_class?: string;
        nmfc_code?: string;
        dimensions?: {
            length: number;
            width: number;
            height: number;
        };
    }>;
    accessorials?: string[];
    reference_numbers?: Array<{
        type: string;
        value: string;
    }>;
    special_instructions?: string;
}

export interface BookShipmentResponse {
    success: boolean;
    shipment_id: string;
    pro_number: string;
    pickup_number?: string;
    bol_url?: string;
    label_url?: string;
    status: string;
    carrier: {
        name: string;
        scac: string;
        phone?: string;
    };
    estimated_pickup: string;
    estimated_delivery: string;
    total_charges: number;
    message?: string;
}

export interface RateQuoteRequest {
    origin_zip: string;
    destination_zip: string;
    pickup_date?: string;
    commodities: Array<{
        weight: number;
        pieces?: number;
        freight_class?: string;
        description?: string;
        dimensions?: {
            length: number;
            width: number;
            height: number;
        };
    }>;
    accessorials?: string[];
    is_hazmat?: boolean;
}

export interface RateQuoteResponse {
    quote_id: string;
    rates: Array<{
        carrier_id: string;
        carrier_name: string;
        scac: string;
        service_type: string;
        transit_days: number;
        total_rate: number;
        rate_breakdown: {
            linehaul: number;
            fuel_surcharge: number;
            accessorials: number;
            discount?: number;
        };
        guaranteed?: boolean;
        valid_until: string;
        quote_result_id: string;
    }>;
    origin: {
        city: string;
        state: string;
        zip: string;
    };
    destination: {
        city: string;
        state: string;
        zip: string;
    };
}

export interface ShipmentUpdateRequest {
    shipment_id: string;
    pickup_date?: string;
    pickup_time_from?: string;
    pickup_time_to?: string;
    delivery_date?: string;
    special_instructions?: string;
    reference_numbers?: Array<{
        type: string;
        value: string;
    }>;
    accessorials?: string[];
}

export interface LTLRateRequest {
    origin_zip: string;
    destination_zip: string;
    weight: number;
    freight_class?: string;
    pickup_date?: string;
    accessorials?: string[];
    pieces?: number;
    dimensions?: {
        length: number;
        width: number;
        height: number;
    };
}

export interface EchoRateRequest {
    origin_zip: string;
    destination_zip: string;
    container_size?: string;
    container_type?: string;
    weight?: number;
    service_type?: string;
    pickup_date?: string;
    is_hazmat?: boolean;
}

export interface AccessorialSyncResponse {
    success: boolean;
    accessorials_synced: number;
    accessorials: Array<{
        code: string;
        description: string;
        default_rate: number;
        category: string;
    }>;
}

export interface QuoteResultResponse {
    quote_id: string;
    status: string;
    rates: Array<{
        carrier_id: string;
        carrier_name: string;
        rate: number;
        transit_days: number;
        service_type: string;
        valid_until: string;
    }>;
    created_at: string;
    expires_at: string;
}

export interface ExfreightQuoteRequest {
    origin: {
        city: string;
        state: string;
        zip: string;
        country?: string;
    };
    destination: {
        city: string;
        state: string;
        zip: string;
        country?: string;
    };
    commodities: Array<{
        description: string;
        weight: number;
        pieces: number;
        dimensions?: {
            length: number;
            width: number;
            height: number;
        };
    }>;
    pickup_date?: string;
    service_type?: string;
}

export interface ExfreightQuoteResponse {
    success: boolean;
    quote_id: string;
    rates: Array<{
        carrier: string;
        service: string;
        rate: number;
        transit_days: number;
        valid_until: string;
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

export const dispatchService = {
    // Dispatch shipment to carrier via TAI Cloud
    async dispatchShipment(request: DispatchRequest): Promise<DispatchResponse> {
        return apiRequest('/shipment/dispatch', {
            method: 'PUT',
            body: JSON.stringify(request),
        });
    },

    // Update shipment tracking via TAI Cloud
    async updateTracking(request: TrackingUpdateRequest): Promise<TrackingResponse> {
        return apiRequest('/shipment/update_tracking', {
            method: 'PUT',
            body: JSON.stringify(request),
        });
    },

    // Track shipment via AfterShip
    async trackViaAfterShip(request: AftershipTrackingRequest): Promise<AftershipTrackingResponse> {
        return apiRequest('/aftership_tracking', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Book shipment from quote result via TAI Cloud
    async bookShipment(request: BookShipmentRequest): Promise<BookShipmentResponse> {
        return apiRequest('/shipment/book', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Get TAI Cloud rate quote
    async getTAIRateQuote(request: RateQuoteRequest): Promise<RateQuoteResponse> {
        return apiRequest('/shipping/getRateQuote', {
            method: 'PUT',
            body: JSON.stringify(request),
        });
    },

    // Update shipment before dispatch
    async updateShipment(request: ShipmentUpdateRequest): Promise<Shipment> {
        return apiRequest('/shipment/update', {
            method: 'PATCH',
            body: JSON.stringify(request),
        });
    },

    // Get LTL rates from TAI/Echo via Supabase Edge Functions
    async getLTLRates(request: LTLRateRequest): Promise<RateQuoteResponse> {
        return apiRequest('/get_ltl_rates', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Get Echo Global Logistics rates
    async getEchoRates(request: EchoRateRequest): Promise<RateQuoteResponse> {
        return apiRequest('/echo/get-rates', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Sync accessorials from carrier systems
    async syncAccessorials(): Promise<AccessorialSyncResponse> {
        return apiRequest('/sync_accessorials', {
            method: 'POST',
        });
    },

    // Get quote results by ID
    async getQuoteResults(quoteId: string): Promise<QuoteResultResponse> {
        return apiRequest(`/quuote_id_result_?quote_id=${quoteId}`, {
            method: 'GET',
        });
    },

    // Get Exfreight shipping quotes
    async getExfreightQuote(request: ExfreightQuoteRequest): Promise<ExfreightQuoteResponse> {
        return apiRequest('/getExfreightQuote', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Get shipment tracking status
    async getTrackingStatus(shipmentId: string): Promise<TrackingResponse> {
        return apiRequest(`/shipment/tracking/${shipmentId}`, {
            method: 'GET',
        });
    },

    // Cancel a dispatched shipment
    async cancelDispatch(shipmentId: string, reason?: string): Promise<{ success: boolean; message: string }> {
        return apiRequest(`/shipment/cancel/${shipmentId}`, {
            method: 'POST',
            body: JSON.stringify({ reason }),
        });
    },

    // Get dispatch history for a shipment
    async getDispatchHistory(shipmentId: string): Promise<{
        events: Array<{
            timestamp: string;
            action: string;
            user?: string;
            details?: string;
        }>;
    }> {
        return apiRequest(`/shipment/history/${shipmentId}`, {
            method: 'GET',
        });
    },

    // Validate address for shipping
    async validateAddress(address: {
        street: string;
        city: string;
        state: string;
        zip: string;
    }): Promise<{
        valid: boolean;
        corrected_address?: {
            street: string;
            city: string;
            state: string;
            zip: string;
        };
        residential?: boolean;
    }> {
        return apiRequest('/address/validate', {
            method: 'POST',
            body: JSON.stringify(address),
        });
    },

    // Get available pickup times for a date
    async getPickupAvailability(params: {
        zip: string;
        date: string;
        carrier_id?: string;
    }): Promise<{
        available_times: Array<{
            from: string;
            to: string;
        }>;
        cutoff_time?: string;
    }> {
        const searchParams = new URLSearchParams();
        searchParams.append('zip', params.zip);
        searchParams.append('date', params.date);
        if (params.carrier_id) searchParams.append('carrier_id', params.carrier_id);

        return apiRequest(`/pickup/availability?${searchParams.toString()}`, {
            method: 'GET',
        });
    },

    // Generate BOL (Bill of Lading)
    async generateBOL(shipmentId: string): Promise<{
        bol_url: string;
        bol_number: string;
    }> {
        return apiRequest(`/shipment/${shipmentId}/bol`, {
            method: 'POST',
        });
    },

    // Generate shipping labels
    async generateLabels(shipmentId: string, format?: 'PDF' | 'ZPL' | 'PNG'): Promise<{
        label_url: string;
        label_count: number;
    }> {
        return apiRequest(`/shipment/${shipmentId}/labels`, {
            method: 'POST',
            body: JSON.stringify({ format: format || 'PDF' }),
        });
    },
};

export default dispatchService;
