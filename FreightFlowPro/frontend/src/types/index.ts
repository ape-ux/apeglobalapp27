// User & Auth Types
export type UserRole = 'super_admin' | 'admin' | 'user';

export interface User {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    tenantId?: string;
    company?: string;
    avatar?: string;
    phone?: string;
    status: 'active' | 'inactive' | 'pending';
    lastLogin?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Tenant {
    id: string;
    name: string;
    domain?: string;
    logo?: string;
    primaryColor?: string;
    plan: 'starter' | 'professional' | 'enterprise';
    status: 'active' | 'inactive' | 'suspended';
    userCount: number;
    maxUsers: number;
    createdAt: string;
    updatedAt: string;
}

// Quote Types
export interface Quote {
    id: string;
    quoteNumber: string;
    customerId: string;
    customerName: string;
    origin: Location;
    destination: Location;
    containerInfo: ContainerInfo;
    serviceType: 'port_drayage' | 'transload' | 'OTR' | 'LTL';
    pickupDate: string;
    deliveryDate?: string;
    rates: RateBreakdown;
    totalRate: number;
    marginPercent: number;
    carrierQuotes: CarrierQuote[];
    selectedCarrierId?: string;
    status: 'draft' | 'pending' | 'accepted' | 'expired' | 'declined';
    validUntil: string;
    createdAt: string;
    createdBy: string;
    notes?: string;
}

export interface Location {
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    coordinates?: { lat: number; lng: number };
    portCode?: string;
    contactName?: string;
    contactPhone?: string;
}

export interface ContainerInfo {
    size: '20' | '40' | '40HC' | '45';
    type: 'dry' | 'reefer' | 'flat_rack' | 'open_top' | 'tank';
    weight: number;
    commodity: string;
    isHazmat: boolean;
    hazmatClass?: string;
    specialRequirements?: string[];
}

export interface RateBreakdown {
    baseRate: number;
    fuelSurcharge: number;
    chassisFee: number;
    portCongestionFee: number;
    tolls: number;
    customLineItems: CustomLineItem[];
}

export interface CustomLineItem {
    id: string;
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
}

export interface CarrierQuote {
    id: string;
    carrierId: string;
    carrierName: string;
    rate: number;
    transitDays: number;
    validUntil: string;
    status: 'pending' | 'received' | 'declined';
    rateBreakdown?: RateBreakdown;
    notes?: string;
}

// Dispatch Types
export interface Dispatch {
    id: string;
    dispatchNumber: string;
    quoteId?: string;
    customerId: string;
    customerName: string;
    carrierId: string;
    carrierName: string;
    driverId?: string;
    driverName?: string;
    containerNumber?: string;
    sealNumber?: string;
    billOfLading?: string;
    bookingNumber?: string;
    origin: Location;
    destination: Location;
    stops: Stop[];
    pickupAppointment: string;
    deliveryAppointment: string;
    actualPickup?: string;
    actualDelivery?: string;
    lastFreeDay?: string;
    carrierRate: number;
    customerRate: number;
    accessorials: Accessorial[];
    totalCost: number;
    totalRevenue: number;
    grossProfit: number;
    status: DispatchStatus;
    currentLocation?: { lat: number; lng: number; address: string };
    eta?: string;
    statusHistory: StatusUpdate[];
    documents: Document[];
    createdAt: string;
    updatedAt: string;
}

export type DispatchStatus =
    | 'pending'
    | 'dispatched'
    | 'at_pickup'
    | 'in_transit'
    | 'at_delivery'
    | 'delivered'
    | 'completed'
    | 'cancelled';

export interface Stop {
    id: string;
    location: Location;
    type: 'pickup' | 'delivery' | 'stop';
    appointmentTime?: string;
    actualTime?: string;
    notes?: string;
}

export interface Accessorial {
    id: string;
    code: string;
    description: string;
    amount: number;
    billableToCustomer: boolean;
    notes?: string;
}

export interface StatusUpdate {
    id: string;
    status: DispatchStatus;
    timestamp: string;
    userId: string;
    userName: string;
    notes?: string;
    location?: string;
}

export interface Document {
    id: string;
    type: 'rate_confirmation' | 'bill_of_lading' | 'proof_of_delivery' | 'weight_ticket' | 'photo' | 'other';
    name: string;
    url: string;
    uploadedAt: string;
    uploadedBy: string;
}

// Company Types
export interface Company {
    id: string;
    name: string;
    type: 'shipper' | 'consignee' | 'broker' | 'carrier';
    mcNumber?: string;
    dotNumber?: string;
    taxId?: string;
    address: Address;
    contacts: Contact[];
    creditLimit?: number;
    paymentTerms: number;
    status: 'active' | 'inactive' | 'pending';
    createdAt: string;
    updatedAt: string;
}

export interface Address {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    coordinates?: { lat: number; lng: number };
}

export interface Contact {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    isPrimary: boolean;
}

// Carrier Types
export interface Carrier {
    id: string;
    name: string;
    mcNumber: string;
    dotNumber?: string;
    scacCode?: string;
    serviceTypes: ('drayage' | 'OTR' | 'LTL' | 'rail')[];
    equipmentTypes: string[];
    serviceAreas: string[];
    rating: number;
    onTimePercentage: number;
    insuranceExpiry: string;
    status: 'active' | 'inactive' | 'pending';
    contacts: Contact[];
    rateCards: RateCard[];
    createdAt: string;
    updatedAt: string;
}

export interface RateCard {
    id: string;
    carrierId: string;
    originZone: string;
    destinationZone: string;
    containerSizes: string[];
    baseRate: number;
    fuelSurchargePercent: number;
    effectiveDate: string;
    expiryDate?: string;
    additionalFees: { [key: string]: number };
}

// AI Chat Types
export type ChatAgent = 'freight_flow' | 'einstein' | 'customer_service';

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp: string;
    agent?: ChatAgent;
    metadata?: {
        action?: string;
        context?: Record<string, unknown>;
        toolCalls?: ToolCall[];
    };
}

export interface ToolCall {
    id: string;
    name: string;
    arguments: Record<string, unknown>;
    result?: unknown;
}

export interface ChatSession {
    id: string;
    userId: string;
    agent: ChatAgent;
    messages: ChatMessage[];
    context?: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
}

export interface ChatRequest {
    message: string;
    agent: ChatAgent;
    sessionId?: string;
    context?: Record<string, unknown>;
    action?: 'analyze' | 'recommend' | 'summarize' | 'alert_review' | 'sync_status';
}

export interface ChatResponse {
    response: string;
    sessionId: string;
    agent: ChatAgent;
    action?: string;
    context_provided: boolean;
    model: string;
    timestamp: string;
}
