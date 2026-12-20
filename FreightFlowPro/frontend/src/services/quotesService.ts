import type { Quote, Location, ContainerInfo, RateBreakdown, CarrierQuote, CustomLineItem } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://app.apeglobal.io/api:v1';

// Request/Response types for Xano API
export interface StartQuoteRequest {
    customerId?: string;
    customerName?: string;
    serviceType: 'port_drayage' | 'transload' | 'OTR' | 'LTL';
    origin: Partial<Location>;
    destination: Partial<Location>;
    containerSize?: '20' | '40' | '40HC' | '45';
    containerType?: 'dry' | 'reefer' | 'flat_rack' | 'open_top' | 'tank';
    weight?: number;
    commodity?: string;
    isHazmat?: boolean;
    pickupDate?: string;
    notes?: string;
}

export interface GetRateRequest {
    origin_zip: string;
    destination_zip: string;
    container_size?: string;
    container_type?: string;
    weight?: number;
    service_type?: string;
    pickup_date?: string;
    is_hazmat?: boolean;
}

export interface RateQuoteResponse {
    success: boolean;
    quote_id?: string;
    rates: CarrierRateOption[];
    message?: string;
}

export interface CarrierRateOption {
    carrier_id: string;
    carrier_name: string;
    carrier_code?: string;
    rate: number;
    transit_days: number;
    service_type: string;
    valid_until: string;
    rate_breakdown?: {
        base_rate: number;
        fuel_surcharge: number;
        accessorials: number;
        other_fees: number;
    };
    notes?: string;
}

export interface GeocodeRequest {
    address: string;
    city?: string;
    state?: string;
    zip?: string;
}

export interface GeocodeResponse {
    lat: number;
    lng: number;
    formatted_address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
}

export interface ZipCodeAutocompleteRequest {
    query: string;
    limit?: number;
}

export interface ZipCodeSuggestion {
    zip: string;
    city: string;
    state: string;
    display: string;
}

export interface AccessorialOption {
    id: string;
    code: string;
    description: string;
    default_rate: number;
    category: string;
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

export interface FreightClassRequest {
    weight: number;
    length: number;
    width: number;
    height: number;
    commodity?: string;
}

export interface FreightClassResponse {
    freight_class: string;
    density: number;
    description: string;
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

export const quotesService = {
    // Start a new quote
    async startQuote(request: StartQuoteRequest): Promise<{ quote_id: string; status: string }> {
        return apiRequest('/rate/start-quote', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Get rate quote from primary carrier
    async getRate(request: GetRateRequest): Promise<RateQuoteResponse> {
        return apiRequest('/rate/get-rate', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Get LTL rates from TAI Cloud
    async getTAIRate(request: LTLRateRequest): Promise<RateQuoteResponse> {
        return apiRequest('/tai/rate-quote', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Get LTL rates (general)
    async getLTLRates(request: LTLRateRequest): Promise<RateQuoteResponse> {
        return apiRequest('/get_ltl_rates', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Get rates from Echo Global
    async getEchoRates(request: GetRateRequest): Promise<RateQuoteResponse> {
        return apiRequest('/echo/get-rates', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Geocode an address
    async geocode(request: GeocodeRequest): Promise<GeocodeResponse> {
        const params = new URLSearchParams();
        if (request.address) params.append('address', request.address);
        if (request.city) params.append('city', request.city);
        if (request.state) params.append('state', request.state);
        if (request.zip) params.append('zip', request.zip);

        return apiRequest(`/geocode?${params.toString()}`, {
            method: 'GET',
        });
    },

    // Zip code autocomplete
    async zipCodeAutocomplete(query: string, limit = 10): Promise<ZipCodeSuggestion[]> {
        return apiRequest('/rate/zip-code-autocomplete', {
            method: 'POST',
            body: JSON.stringify({ query, limit }),
        });
    },

    // Get accessorial options
    async getAccessorialOptions(): Promise<AccessorialOption[]> {
        return apiRequest('/options/accessorial', {
            method: 'GET',
        });
    },

    // Determine freight class based on dimensions
    async determineFreightClass(request: FreightClassRequest): Promise<FreightClassResponse> {
        return apiRequest('/rate/item/determine-freight-class', {
            method: 'POST',
            body: JSON.stringify(request),
        });
    },

    // Get all quotes (from database)
    async getQuotes(params?: {
        status?: string;
        customerId?: string;
        page?: number;
        limit?: number;
        search?: string;
    }): Promise<{ items: Quote[]; total: number; page: number; limit: number }> {
        const searchParams = new URLSearchParams();
        if (params?.status) searchParams.append('status', params.status);
        if (params?.customerId) searchParams.append('customer_id', params.customerId);
        if (params?.page) searchParams.append('page', params.page.toString());
        if (params?.limit) searchParams.append('limit', params.limit.toString());
        if (params?.search) searchParams.append('search', params.search);

        return apiRequest(`/quote?${searchParams.toString()}`, {
            method: 'GET',
        });
    },

    // Get single quote by ID
    async getQuoteById(id: string): Promise<Quote> {
        return apiRequest(`/quote/${id}`, {
            method: 'GET',
        });
    },

    // Create a new quote
    async createQuote(quote: Partial<Quote>): Promise<Quote> {
        return apiRequest('/quote', {
            method: 'POST',
            body: JSON.stringify(quote),
        });
    },

    // Update an existing quote
    async updateQuote(id: string, quote: Partial<Quote>): Promise<Quote> {
        return apiRequest(`/quote/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(quote),
        });
    },

    // Delete a quote
    async deleteQuote(id: string): Promise<{ success: boolean }> {
        return apiRequest(`/quote/${id}`, {
            method: 'DELETE',
        });
    },

    // Accept a quote
    async acceptQuote(id: string, carrierId?: string): Promise<Quote> {
        return apiRequest(`/quote/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({
                status: 'accepted',
                selectedCarrierId: carrierId,
            }),
        });
    },

    // Decline a quote
    async declineQuote(id: string, reason?: string): Promise<Quote> {
        return apiRequest(`/quote/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({
                status: 'declined',
                notes: reason,
            }),
        });
    },

    // Generate and download PDF for an LCL quote
    async generateQuotePdf(quoteId: number): Promise<{
        success: boolean;
        quote_id: number;
        quote_number: string;
        filename: string;
        pdf_file: { access: string; path: string; name: string; type: string; size: number; mime: string; url?: string };
        pdf_base64: string;
    }> {
        return apiRequest('/lcl/lcl_quote/generate_pdf', {
            method: 'POST',
            body: JSON.stringify({ quote_id: quoteId }),
        });
    },

    // Download PDF from base64 string
    downloadPdfFromBase64(base64: string, filename: string): void {
        const byteCharacters = atob(base64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },

    // Calculate total from rate breakdown
    calculateTotal(rates: RateBreakdown, marginPercent = 0): number {
        const subtotal =
            rates.baseRate +
            rates.fuelSurcharge +
            rates.chassisFee +
            rates.portCongestionFee +
            rates.tolls +
            rates.customLineItems.reduce((sum, item) => sum + item.total, 0);

        const margin = subtotal * (marginPercent / 100);
        return subtotal + margin;
    },

    // Generate quote number
    generateQuoteNumber(): string {
        const year = new Date().getFullYear();
        const random = Math.floor(Math.random() * 10000)
            .toString()
            .padStart(4, '0');
        return `Q-${year}-${random}`;
    },

    // Create a custom line item
    createCustomLineItem(
        description: string,
        quantity: number,
        unitPrice: number
    ): CustomLineItem {
        return {
            id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            description,
            quantity,
            unitPrice,
            total: quantity * unitPrice,
        };
    },

    // Convert carrier rate option to CarrierQuote type
    convertToCarrierQuote(option: CarrierRateOption): CarrierQuote {
        return {
            id: `cq_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            carrierId: option.carrier_id,
            carrierName: option.carrier_name,
            rate: option.rate,
            transitDays: option.transit_days,
            validUntil: option.valid_until,
            status: 'received',
            rateBreakdown: option.rate_breakdown
                ? {
                      baseRate: option.rate_breakdown.base_rate,
                      fuelSurcharge: option.rate_breakdown.fuel_surcharge,
                      chassisFee: 0,
                      portCongestionFee: 0,
                      tolls: 0,
                      customLineItems: [],
                  }
                : undefined,
            notes: option.notes,
        };
    },
};

export default quotesService;
