/**
 * FreightFlow AI - TypeScript Interfaces
 * Version 1.0
 * 
 * Core data models for the FreightFlow AI frontend application
 */

// ============================================================================
// ENUMS & CONSTANTS
// ============================================================================

export enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  ANALYST = 'analyst',
  OPERATOR = 'operator'
}

export enum ShippingMode {
  LTL = 'LTL',
  FTL = 'FTL',
  LCL = 'LCL',
  FCL = 'FCL',
  AIR = 'Air',
  PARCEL = 'Parcel'
}

export enum QuoteStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  SENT = 'sent',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  EXPIRED = 'expired'
}

export enum ShipmentStatus {
  BOOKED = 'booked',
  PICKED_UP = 'picked_up',
  IN_TRANSIT = 'in_transit',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  EXCEPTION = 'exception'
}

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  DISPATCHED = 'dispatched',
  CANCELLED = 'cancelled'
}

export enum InvoiceStatus {
  DRAFT = 'draft',
  SENT = 'sent',
  PARTIAL = 'partial',
  PAID = 'paid',
  OVERDUE = 'overdue',
  VOID = 'void'
}

export enum CustomsStatus {
  PENDING = 'pending',
  RELEASED = 'released',
  HOLD = 'hold'
}

export enum DocumentType {
  BOL = 'BOL',
  POD = 'POD',
  INVOICE = 'Invoice',
  CUSTOMS = 'Customs',
  PHOTO = 'Photo',
  OTHER = 'Other'
}

export enum ContainerType {
  DRY_20 = '20DRY',
  DRY_40 = '40DRY',
  HIGH_CUBE_40 = '40HC',
  HIGH_CUBE_45 = '45HC',
  REEFER_20 = '20RF',
  REEFER_40 = '40RF'
}

export enum FreightClass {
  CLASS_50 = '50',
  CLASS_55 = '55',
  CLASS_60 = '60',
  CLASS_65 = '65',
  CLASS_70 = '70',
  CLASS_77_5 = '77.5',
  CLASS_85 = '85',
  CLASS_92_5 = '92.5',
  CLASS_100 = '100',
  CLASS_110 = '110',
  CLASS_125 = '125',
  CLASS_150 = '150',
  CLASS_175 = '175',
  CLASS_200 = '200',
  CLASS_250 = '250',
  CLASS_300 = '300',
  CLASS_400 = '400',
  CLASS_500 = '500'
}

export enum Accessorial {
  LIFTGATE_PICKUP = 'LGPU',
  LIFTGATE_DELIVERY = 'LGDEL',
  INSIDE_PICKUP = 'INSPU',
  INSIDE_DELIVERY = 'INSDEL',
  RESIDENTIAL_PICKUP = 'RESPU',
  RESIDENTIAL_DELIVERY = 'RESDEL',
  LIMITED_ACCESS = 'LTDACC',
  APPOINTMENT = 'APPT',
  HAZMAT = 'HAZ',
  PROTECT_FROM_FREEZE = 'PFF',
  SORT_SEGREGATE = 'SORT'
}

// ============================================================================
// BASE INTERFACES
// ============================================================================

export interface BaseEntity {
  id: number;
  created_at: string;
  updated_at?: string;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface Contact {
  name: string;
  email: string;
  phone: string;
}

export interface Dimensions {
  length: number;
  width: number;
  height: number;
  unit: 'in' | 'cm';
}

export interface CargoItem {
  description: string;
  pieces: number;
  weight: number;
  weightUnit: 'lbs' | 'kg';
  dimensions?: Dimensions;
  freightClass?: FreightClass;
  nmfc?: string;
  hazmat?: boolean;
  hazmatClass?: string;
}

// ============================================================================
// USER & AUTHENTICATION
// ============================================================================

export interface User extends BaseEntity {
  email: string;
  name: string;
  role: UserRole;
  avatar_url?: string;
  is_active: boolean;
  last_login?: string;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  defaultMode: ShippingMode;
  emailNotifications: boolean;
  dashboardLayout: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

// ============================================================================
// CUSTOMER
// ============================================================================

export interface Customer extends BaseEntity {
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  address: Address;
  billing_address?: Address;
  credit_limit: number;
  payment_terms: string;
  tax_id?: string;
  is_active: boolean;
  notes?: string;
  tags?: string[];
}

export interface CustomerFormData {
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  address: Address;
  credit_limit?: number;
  payment_terms?: string;
}

// ============================================================================
// CARRIER
// ============================================================================

export interface Carrier extends BaseEntity {
  name: string;
  code: string;
  type: ShippingMode[];
  api_provider?: 'TAI' | 'Echo' | 'STG' | 'Direct';
  scac_code?: string;
  mc_number?: string;
  service_areas: string[];
  contact: Contact;
  is_active: boolean;
}

// ============================================================================
// QUOTE
// ============================================================================

export interface Quote extends BaseEntity {
  quote_number: string;
  customer_id: number;
  customer?: Customer;
  user_id: number;
  user?: User;
  mode: ShippingMode;
  status: QuoteStatus;
  
  // Origin
  origin: Address;
  origin_is_residential?: boolean;
  origin_has_liftgate?: boolean;
  origin_inside_pickup?: boolean;
  
  // Destination
  destination: Address;
  destination_is_residential?: boolean;
  destination_has_liftgate?: boolean;
  destination_inside_delivery?: boolean;
  
  // Cargo
  cargo_items: CargoItem[];
  total_weight: number;
  total_volume: number;
  total_pieces: number;
  commodity: string;
  
  // Services
  accessorials: Accessorial[];
  insurance_required?: boolean;
  insurance_value?: number;
  
  // Pricing
  line_items: QuoteLineItem[];
  freight_cost: number;
  accessorial_cost: number;
  fuel_surcharge: number;
  markup_amount: number;
  total_price: number;
  currency: string;
  
  // Validity
  valid_from: string;
  valid_until: string;
  
  // Meta
  reference_number?: string;
  notes?: string;
  internal_notes?: string;
  source?: 'manual' | 'email' | 'api';
  email_id?: number;
}

export interface QuoteLineItem {
  id?: number;
  quote_id?: number;
  description: string;
  charge_type: 'freight' | 'accessorial' | 'fee' | 'discount';
  quantity: number;
  unit: string;
  unit_price: number;
  total: number;
}

export interface QuoteFormData {
  customer_id?: number;
  mode: ShippingMode;
  origin: Address;
  destination: Address;
  cargo_items: CargoItem[];
  accessorials: Accessorial[];
  commodity: string;
  reference_number?: string;
  notes?: string;
}

export interface RateRequest {
  mode: ShippingMode;
  origin_zip: string;
  destination_zip: string;
  weight: number;
  freight_class?: FreightClass;
  pieces?: number;
  dimensions?: Dimensions;
  accessorials?: Accessorial[];
}

export interface RateResponse {
  carrier: string;
  carrier_name: string;
  service_type: string;
  transit_days: number;
  freight_charge: number;
  fuel_surcharge: number;
  accessorial_charges: number;
  total_charge: number;
  quote_id?: string;
  valid_until: string;
}

// ============================================================================
// SHIPMENT
// ============================================================================

export interface Shipment extends BaseEntity {
  shipment_number: string;
  quote_id?: number;
  booking_id?: number;
  customer_id: number;
  customer?: Customer;
  carrier_id?: number;
  carrier?: Carrier;
  
  status: ShipmentStatus;
  pro_number?: string;
  bol_number?: string;
  
  // Dates
  pickup_date: string;
  pickup_time_window?: string;
  estimated_delivery?: string;
  actual_delivery?: string;
  
  // Shipper
  shipper: Contact & { address: Address };
  
  // Consignee
  consignee: Contact & { address: Address };
  
  // Notify Party
  notify_party?: Contact;
  
  // Cargo
  weight: number;
  pieces: number;
  commodity: string;
  cargo_items?: CargoItem[];
  
  // Instructions
  special_instructions?: string;
  
  // Tracking
  tracking_events?: TrackingEvent[];
  
  // Documents
  documents?: Document[];
}

export interface TrackingEvent {
  id: number;
  timestamp: string;
  status: string;
  location: string;
  description: string;
  is_exception?: boolean;
}

// ============================================================================
// BOOKING
// ============================================================================

export interface Booking extends BaseEntity {
  confirmation_number: string;
  quote_id: number;
  quote?: Quote;
  customer_id: number;
  customer?: Customer;
  carrier_id?: number;
  carrier?: Carrier;
  
  status: BookingStatus;
  
  // Pickup
  pickup_date: string;
  pickup_time_window: string;
  pickup_instructions?: string;
  
  // Delivery
  requested_delivery?: string;
  delivery_instructions?: string;
  appointment_required?: boolean;
  
  // Reference
  reference_number?: string;
  po_number?: string;
  
  // Meta
  notes?: string;
  dispatched_at?: string;
}

export interface BookingFormData {
  quote_id: number;
  pickup_date: string;
  pickup_time_window: string;
  pickup_instructions?: string;
  requested_delivery?: string;
  delivery_instructions?: string;
  appointment_required?: boolean;
  reference_number?: string;
  po_number?: string;
  shipper: Contact & { address: Address };
  consignee: Contact & { address: Address };
}

// ============================================================================
// ARRIVAL NOTICE
// ============================================================================

export interface ArrivalNotice extends BaseEntity {
  notice_number: string;
  shipment_id?: number;
  shipment?: Shipment;
  customer_id: number;
  customer?: Customer;
  
  // Vessel Info
  vessel_name: string;
  voyage_number: string;
  port_of_loading?: string;
  port_of_discharge: string;
  
  // Dates
  eta: string;
  actual_arrival?: string;
  
  // Container
  container_number: string;
  seal_number?: string;
  container_type: ContainerType;
  
  // Cargo
  cargo_description: string;
  weight: number;
  volume?: number;
  pieces: number;
  
  // Customs
  customs_entry_number?: string;
  customs_status: CustomsStatus;
  customs_release_date?: string;
  holds?: string[];
  
  // Free Time
  last_free_day?: string;
  demurrage_rate?: number;
  storage_rate?: number;
  calculated_charges?: number;
  
  // CFS
  cfs_location?: string;
  delivery_order_number?: string;
  
  // Meta
  notes?: string;
}

export interface ArrivalNoticeFormData {
  customer_id: number;
  vessel_name: string;
  voyage_number: string;
  port_of_discharge: string;
  eta: string;
  container_number: string;
  container_type: ContainerType;
  cargo_description: string;
  weight: number;
  pieces: number;
}

// ============================================================================
// INVOICE
// ============================================================================

export interface Invoice extends BaseEntity {
  invoice_number: string;
  shipment_id?: number;
  shipment?: Shipment;
  customer_id: number;
  customer?: Customer;
  
  status: InvoiceStatus;
  
  // Dates
  invoice_date: string;
  due_date: string;
  paid_date?: string;
  
  // Amounts
  line_items: InvoiceLineItem[];
  subtotal: number;
  tax_rate?: number;
  tax_amount: number;
  discount_amount?: number;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  
  // Payment
  payment_terms: string;
  payment_method?: string;
  
  // Meta
  notes?: string;
  internal_notes?: string;
  pdf_url?: string;
}

export interface InvoiceLineItem {
  id?: number;
  invoice_id?: number;
  description: string;
  quantity: number;
  unit: string;
  unit_price: number;
  total: number;
}

export interface InvoiceFormData {
  customer_id: number;
  shipment_id?: number;
  invoice_date: string;
  due_date: string;
  line_items: Omit<InvoiceLineItem, 'id' | 'invoice_id'>[];
  tax_rate?: number;
  notes?: string;
}

// ============================================================================
// CFS INVENTORY
// ============================================================================

export interface CFSInventory extends BaseEntity {
  arrival_notice_id?: number;
  arrival_notice?: ArrivalNotice;
  shipment_id?: number;
  
  warehouse_code: string;
  location: string;
  
  // Cargo
  weight: number;
  volume?: number;
  pieces: number;
  description?: string;
  
  // Status
  status: 'received' | 'in_storage' | 'ready' | 'released';
  
  // Dates
  received_date: string;
  release_date?: string;
  
  // Storage Fees
  free_days: number;
  daily_storage_rate: number;
  days_in_storage: number;
  total_storage_fees: number;
  
  // Meta
  notes?: string;
}

// ============================================================================
// DOCUMENT
// ============================================================================

export interface Document extends BaseEntity {
  shipment_id?: number;
  invoice_id?: number;
  type: DocumentType;
  filename: string;
  file_url: string;
  file_size: number;
  mime_type: string;
  uploaded_by: number;
  uploaded_by_user?: User;
}

// ============================================================================
// EMAIL QUEUE
// ============================================================================

export interface EmailQueue extends BaseEntity {
  source: 'outlook' | 'gmail';
  message_id: string;
  from_email: string;
  from_name?: string;
  subject: string;
  body: string;
  body_html?: string;
  attachments?: EmailAttachment[];
  
  status: 'pending' | 'processing' | 'processed' | 'error';
  
  // Parsed Data
  parsed_data?: ParsedEmailData;
  quote_id?: number;
  
  // Meta
  received_at: string;
  processed_at?: string;
  error_message?: string;
}

export interface EmailAttachment {
  filename: string;
  mime_type: string;
  size: number;
  url?: string;
}

export interface ParsedEmailData {
  origin?: Partial<Address>;
  destination?: Partial<Address>;
  weight?: number;
  pieces?: number;
  commodity?: string;
  pickup_date?: string;
  delivery_date?: string;
  mode?: ShippingMode;
  special_instructions?: string;
  confidence_score: number;
}

// ============================================================================
// RATES
// ============================================================================

export interface Rate extends BaseEntity {
  carrier_id: number;
  carrier?: Carrier;
  mode: ShippingMode;
  origin_zip_prefix: string;
  destination_zip_prefix: string;
  freight_class?: FreightClass;
  rate_per_cwt?: number;
  rate_per_mile?: number;
  minimum_charge: number;
  fuel_surcharge_pct: number;
  effective_date: string;
  expiration_date?: string;
  is_active: boolean;
}

// ============================================================================
// DASHBOARD METRICS
// ============================================================================

export interface DashboardMetrics {
  quotes: {
    pending: number;
    sent_today: number;
    accepted_this_week: number;
    conversion_rate: number;
  };
  shipments: {
    active: number;
    in_transit: number;
    delivered_today: number;
    exceptions: number;
  };
  arrivals: {
    expected_today: number;
    pending_customs: number;
    demurrage_at_risk: number;
  };
  finance: {
    revenue_mtd: number;
    revenue_ytd: number;
    pending_invoices: number;
    overdue_amount: number;
  };
  emails: {
    unprocessed: number;
    processed_today: number;
  };
}

export interface ActivityItem {
  id: number;
  type: 'quote' | 'shipment' | 'booking' | 'invoice' | 'email' | 'system';
  action: string;
  entity_id: number;
  entity_reference: string;
  user_id?: number;
  user_name?: string;
  description: string;
  timestamp: string;
}

// ============================================================================
// API RESPONSE TYPES
// ============================================================================

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface SearchParams {
  query?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  filters?: Record<string, any>;
}

// ============================================================================
// INTEGRATION TYPES
// ============================================================================

export interface IntegrationConfig {
  id: number;
  type: 'microsoft' | 'gmail' | 'tai' | 'echo' | 'stg';
  name: string;
  is_connected: boolean;
  last_sync?: string;
  config: Record<string, any>;
}

export interface MicrosoftIntegration extends IntegrationConfig {
  type: 'microsoft';
  config: {
    tenant_id: string;
    client_id: string;
    scopes: string[];
    email_folder?: string;
  };
}

export interface GmailIntegration extends IntegrationConfig {
  type: 'gmail';
  config: {
    email: string;
    label_id?: string;
  };
}

// ============================================================================
// FORM VALIDATION SCHEMAS (for use with Zod)
// ============================================================================

export const VALIDATION_RULES = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^\+?[\d\s-()]{10,}$/,
  zip: /^\d{5}(-\d{4})?$/,
  container: /^[A-Z]{4}\d{7}$/,
} as const;
