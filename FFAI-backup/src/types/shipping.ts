// Shipping Types for Xano API Integration

// ============ Location Types ============
export interface Location {
  zip: string;
  city?: string;
  state?: string;
  country?: string;
  latitude?: number;
  longitude?: number;
}

// ============ Commodity Types ============
export interface Commodity {
  HandlingQuantity: number;
  PackagingType?: number;
  Length: number;
  Width: number;
  Height: number;
  WeightTotal: number;
  HazardousMaterial?: boolean;
  PiecesTotal: number;
  FreightClass?: number;
  NMFC?: string;
  Description?: string;
  AdditionalMarkings?: string;
  UNNumber?: string;
  PackingGroup?: number;
}

// ============ Rate Quote Request ============
export interface RateQuoteRequest {
  OriginZipCode: string;
  OriginCountry?: number;
  DestinationZipCode: string;
  DestinationCountry?: number;
  WeightUnits?: string;
  DimensionUnits?: string;
  AccessorialCodes?: string[];
  LegacySupport?: boolean;
  CustomerReferenceNumber?: string;
  Commodities: Commodity[];
}

// ============ Rate Quote Result ============
export interface PriceAccessorial {
  accessorialCode: string;
  accessorialPrice: number;
}

export interface QuoteResult {
  id?: number;
  quote_result_id?: number;
  db_id?: number;
  priceTotal: number;
  carrierName: string;
  carrierSCAC: string;
  transitTime: number;
  serviceLevel?: string;
  priceLineHaul: number;
  tsaCompliance?: string;
  apiQuoteNumber?: string;
  api_quote_number?: string;
  priceAccessorials?: PriceAccessorial[];
  tariffDescription?: string;
  priceFuelSurcharge: number;
  pricingInstructions?: string;
  newLiabilityCoverage?: number;
  usedLiabilityCoverage?: number;
}

// Full Quote API Response (from /shipping/getRateQuote)
export interface QuoteApiResponse {
  success: boolean;
  quote_id: number;
  quote_request_id: string;
  origin: {
    zip: string;
    city: string | null;
    state: string | null;
    latitude: number;
    longitude: number;
  };
  destination: {
    zip: string;
    city: string | null;
    state: string | null;
    latitude: number;
    longitude: number;
  };
  distance_miles: number;
  total_rates_returned: number;
  top_rates_stored: number;
  cheapest_rate: QuoteResult;
  fastest_rate: QuoteResult;
  ShipmentRates: QuoteResult[];
}

// ============ Exfreight Quote Types ============
export interface ExfreightQuoteItem {
  quantity: number;
  weight: number;
  length?: number;
  width?: number;
  height?: number;
  freight_class?: number;
  stackable?: boolean;
  description?: string;
}

export interface ExfreightQuoteRequest {
  accessorials?: string[];
  pickup_date?: number;
  origin: Location;
  destination: Location;
  items: ExfreightQuoteItem[];
}

// ============ Shipment Booking ============
export interface BookShipmentRequest {
  quote_result_id: number;
  origin_company: string;
  origin_contact: string;
  origin_address: string;
  origin_phone: string;
  destination_company: string;
  destination_contact: string;
  destination_address: string;
  destination_phone: string;
  CustomerReferenceNumber?: string;
}

export interface ShipmentCarrier {
  name: string;
  scac: string;
}

export interface ShipmentCharges {
  fuel: number;
  total: number;
  linehaul: number;
}

export interface ShipmentLocation {
  zip: string;
  city?: string;
  state?: string;
}

export interface Shipment {
  id: number;
  created_at?: number;
  origin: ShipmentLocation;
  destination: ShipmentLocation;
  status: 'Quote' | 'Booked' | 'Dispatched' | 'In Transit' | 'Delivered' | 'Cancelled';
  carrier: ShipmentCarrier;
  charges: ShipmentCharges;
  bol_number?: string;
  bol_url?: string;
  pro_number?: string;
  pickup_number?: string;
  transit_days: number;
  service_level?: string;
  tai_shipment_id?: number;
  customer_reference?: string;
  estimated_delivery?: string;
  pickup_date?: string;
  current_location?: string;
  last_location?: string;
  // Additional fields for UI display
  origin_company?: string;
  origin_contact?: string;
  origin_address?: string;
  origin_phone?: string;
  destination_company?: string;
  destination_contact?: string;
  destination_address?: string;
  destination_phone?: string;
}

export interface BookShipmentResponse {
  success: boolean;
  shipment: Shipment;
  tai_response?: {
    result: {
      billToType: string;
      shipmentID: number;
      priceDetail: {
        priceTotal: number;
        carrierName: string;
        carrierSCAC: string;
        transitTime: number;
        priceLineHaul: number;
        apiQuoteNumber: string;
        priceAccessorials: PriceAccessorial[];
        tariffDescription: string;
        priceFuelSurcharge: number;
      };
      billToAddress: {
        city: string;
        phone: string;
        state: string;
        country: string;
        zipCode: string;
        companyName: string;
        streetAddress: string;
        streetAddressTwo: string;
      };
      apiQuoteNumber: string;
      shipmentStatus: string;
      billOfLadingURL?: string;
    };
    status: number;
  };
}

// ============ Shipment Update ============
export interface UpdateShipmentRequest {
  shipment_id: number;
  origin_company?: string;
  origin_contact?: string;
  origin_address?: string;
  origin_phone?: string;
  destination_company?: string;
  destination_contact?: string;
  destination_address?: string;
  destination_phone?: string;
  pickup_date?: string;
  special_instructions?: string;
}

// ============ Shipment Dispatch ============
export interface DispatchShipmentRequest {
  shipment_id: number;
  pickup_date?: string;
  special_instructions?: string;
}

export interface DispatchShipmentResponse {
  success: boolean;
  shipment: Shipment;
  pro_number?: string;
  bol_url?: string;
}

// ============ TAI Tracking Update ============
export type TAITransitType = 'PickupLocal' | 'DeliveryLocal' | 'PickupDray' | 'DeliveryDray' | 'LineHaul';

export type TAIShipmentStatus =
  | 'Quote'
  | 'Booked'
  | 'Dispatched'
  | 'PickedUp'
  | 'InTransit'
  | 'OutForDelivery'
  | 'Delivered'
  | 'Exception'
  | 'Cancelled';

export interface TAIReferenceNumber {
  referenceType: 'Reference Number' | 'PRO Number' | 'BOL Number' | 'PO Number';
  value: string;
}

export interface TAITrackingUpdate {
  pickupNumber?: string;
  shipmentStatus: TAIShipmentStatus;
  pickupReadyDateTime?: string;
  pickupCloseDateTime?: string;
  deliveryEstimatedDateTime?: string;
  deliveryCloseDateTime?: string;
  proofOfDeliveryArrivalDateTime?: string;
  proofOfDeliveryDepartureDateTime?: string;
  proofOfDeliverySignedBy?: string;
  actualPickupArrivalDateTime?: string;
  actualPickupDepartureDateTime?: string;
  pickupAppointmentBeginDateTime?: string;
  pickupAppointmentEndDateTime?: string;
  deliveryAppointmentBeginDateTime?: string;
  deliveryAppointmentEndDateTime?: string;
}

export interface TAITrackingUpdateRequest {
  referenceNumbers: TAIReferenceNumber[];
  transitType: TAITransitType;
  trackingUpdate: TAITrackingUpdate;
}

export interface TAITrackingUpdateResponse {
  success: boolean;
  message?: string;
  shipmentId?: number;
  status?: string;
}

// ============ Customer Profile ============
export interface CustomerProfile {
  id: number;
  created_at: number;
  tai_customer_id?: number;
  customer_number?: string;
  company_name: string;
  dba?: string;
  mc_number?: string;
  dot_number?: string;
  customer_type?: 'Shipper' | 'Consignee' | 'Broker' | 'Carrier';
  street_address?: string;
  street_address_2?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  country?: string;
  contact_name?: string;
  email?: string;
  phone?: string;
  fax?: string;
  billing_same_as_physical?: boolean;
  billing_street_address?: string;
  billing_city?: string;
  billing_state?: string;
  billing_zip_code?: string;
  payment_terms?: string;
  credit_limit?: number;
  user_id?: number;
  is_active?: boolean;
  notes?: string;
  updated_at?: number;
}

// ============ Accessorials ============
export interface Accessorial {
  code: string;
  name: string;
  description?: string;
}

// ============ API Response Wrappers ============
export interface QuoteResponse {
  quotes: QuoteResult[];
  request_id?: string;
  cheapest?: QuoteResult;
}

export interface ShipmentListResponse {
  shipments: Shipment[];
  total: number;
  page?: number;
  per_page?: number;
}

// ============ Ex Freight API V2 Types ============

// Ex Freight Rating Request - POST /rating
export interface ExFreightRatingRequest {
  pickup_postal?: string;
  pickup_country: string;
  delivery_postal?: string;
  delivery_country: string;
  route_type: string;
  rating_type?: string;
  freight_class?: number;
  weight: number;
  weight_unit: string;
  length?: number;
  width?: number;
  height?: number;
  length_unit?: string;
  use_geocoding?: boolean;
}

// Ex Freight Rating Response
export interface ExFreightRatingResponse {
  quotes?: ExFreightQuote[];
  error?: string;
  request_id?: string;
}

export interface ExFreightQuote {
  carrier_name?: string;
  carrier_code?: string;
  service_type?: string;
  transit_days?: number;
  total_rate?: number;
  currency?: string;
  valid_until?: string;
  quote_id?: string;
}

// Ex Freight Booking Request - POST /booking
export interface ExFreightBookingRequest {
  body: {
    quote_id?: string;
    pickup_date?: string;
    pickup_address?: ExFreightAddress;
    delivery_address?: ExFreightAddress;
    shipper_info?: ExFreightContact;
    consignee_info?: ExFreightContact;
    commodity_description?: string;
    special_instructions?: string;
    reference_numbers?: string[];
  };
}

export interface ExFreightAddress {
  company_name?: string;
  street_address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
}

export interface ExFreightContact {
  name?: string;
  phone?: string;
  email?: string;
}

// Ex Freight Booking Response
export interface ExFreightBookingResponse {
  success?: boolean;
  billing_code?: string;
  confirmation_number?: string;
  pickup_date?: string;
  estimated_delivery?: string;
  carrier_name?: string;
  total_charges?: number;
  error?: string;
}

// Ex Freight Tracking Response - GET /tracking/{billing_code}
export interface ExFreightTrackingResponse {
  billing_code?: string;
  status?: string;
  status_description?: string;
  current_location?: string;
  estimated_delivery?: string;
  actual_delivery?: string;
  events?: ExFreightTrackingEvent[];
  error?: string;
}

export interface ExFreightTrackingEvent {
  timestamp?: string;
  location?: string;
  status?: string;
  description?: string;
}

// Ex Freight Documents Request - GET /documents
export interface ExFreightDocumentRequest {
  billing_code: string;
  document_type: string; // e.g., 'bol', 'invoice', 'pod'
}

// Ex Freight Ping Response - GET /ping
export interface ExFreightPingResponse {
  status?: string;
  message?: string;
  timestamp?: string;
}

// ============ Admin & User Management Types ============

// App User Profile (app_user_profile table)
export interface AppUserProfile {
  id: number;
  created_at: number;
  user_id: number;
  company_name?: string;
  job_title?: string;
  phone?: string;
  address_line_1?: string;
  address_line_2?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  country?: string;
  timezone?: string;
  preferred_currency?: string;
  notification_preferences?: {
    email_quotes?: boolean;
    email_shipments?: boolean;
    email_billing?: boolean;
    push_enabled?: boolean;
  };
  shipping_preferences?: {
    default_origin_zip?: string;
    default_freight_class?: string;
    preferred_carriers?: string[];
  };
  updated_at?: number;
}

// Role (role table)
export interface Role {
  id: number;
  created_at: number;
  name: string;
  description?: string;
  permissions?: string[];
  is_system_role?: boolean;
}

// Permission (permission table)
export interface Permission {
  id: number;
  created_at: number;
  name: string;
  description?: string;
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'manage';
}

// User Role Assignment (user_role table)
export interface UserRole {
  id: number;
  user_id: number;
  role_id: number;
  assigned_at: number;
  assigned_by?: number;
}

// Tenant (tenant table)
export interface Tenant {
  id: number;
  created_at: number;
  name: string;
  slug?: string;
  logo_url?: string;
  primary_color?: string;
  is_active?: boolean;
  subscription_tier?: 'free' | 'starter' | 'professional' | 'enterprise';
  subscription_status?: 'active' | 'trial' | 'cancelled' | 'past_due';
  trial_ends_at?: number;
  settings?: Record<string, any>;
}

// API Key (api_key table)
export interface ApiKey {
  id: number;
  created_at: number;
  user_id: number;
  name: string;
  key_prefix: string;
  last_used_at?: number;
  expires_at?: number;
  is_active?: boolean;
  scopes?: string[];
}

// Event Log (event_log table)
export interface EventLog {
  id: number;
  created_at: number;
  user_id?: number;
  event_type: string;
  resource_type?: string;
  resource_id?: number;
  description?: string;
  metadata?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
}

// Admin User (for admin panel user list)
export interface AdminUser {
  id: number;
  created_at: number;
  name: string;
  email: string;
  account_id: number;
  role: 'admin' | 'member';
  is_active?: boolean;
  last_login_at?: number;
  profile_picture?: {
    url: string;
  };
  profile?: AppUserProfile;
  roles?: Role[];
}

// Admin Dashboard Stats
export interface AdminDashboardStats {
  total_users: number;
  active_users: number;
  total_quotes: number;
  total_shipments: number;
  revenue_mtd: number;
  recent_activity: EventLog[];
}

// Client (client table - for multi-tenant)
export interface Client {
  id: number;
  created_at: number;
  name: string;
  email?: string;
  phone?: string;
  company_name?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  country?: string;
  is_active?: boolean;
  user_id?: number;
  tenant_id?: number;
  notes?: string;
}

// ============ Stripe & Billing Types ============

// Subscription Plan (subscription_plan table)
export interface SubscriptionPlan {
  id: number;
  created_at: number;
  name: string;
  stripe_price_id: string;
  features: string[] | Record<string, boolean>;
  price_monthly: number;
  price_annual: number;
  is_active: boolean;
}

// Subscription Status
export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'canceled' | 'unpaid' | 'incomplete';

// Subscription (subscription table)
export interface Subscription {
  id: number;
  created_at: number;
  tenant_id: number;
  user_id: number;
  stripe_customer_id: string;
  stripe_subscription_id: string;
  plan_id: number;
  plan?: SubscriptionPlan;
  status: SubscriptionStatus;
  current_period_start: number;
  current_period_end: number;
  cancelled_at?: number;
}

// Payment Method Type
export type PaymentMethodType = 'card' | 'bank_account' | 'ach_debit';

// Payment Method (payment_method table)
export interface PaymentMethod {
  id: number;
  created_at: number;
  tenant_id: number;
  user_id: number;
  stripe_payment_method_id: string;
  type: PaymentMethodType;
  last4: string;
  exp_month: number;
  exp_year: number;
  is_default: boolean;
}

// Billing History Status
export type BillingHistoryStatus = 'draft' | 'open' | 'paid' | 'uncollectible' | 'void';

// Billing History (billing_history table)
export interface BillingHistory {
  id: number;
  created_at: number;
  tenant_id: number;
  stripe_invoice_id: string;
  amount: number;
  currency: string;
  status: BillingHistoryStatus;
  description?: string;
  invoice_pdf?: string;
  paid_at?: number;
}

// ============ Vendor & Commission Types ============

// Vendor Type
export type VendorType = 'carrier' | 'agent' | 'customs_broker' | 'warehouse' | 'trucker' | 'other';

// Payment Terms
export type PaymentTerms = 'net_30' | 'net_60' | 'due_on_receipt' | 'prepaid';

// Vendor (vendor table)
export interface Vendor {
  id: number;
  created_at: number;
  tenant_id: number;
  name: string;
  vendor_type: VendorType;
  vendor_code?: string;
  tax_id?: string;
  contact_name?: string;
  contact_email?: string;
  contact_phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zip_code?: string;
  country?: string;
  paycargo_vendor_id?: string;
  payment_terms: PaymentTerms;
  default_commission_rate?: number;
  credit_limit?: number;
  current_balance?: number;
  is_active: boolean;
  notes?: string;
}

// Billing Code Category
export type BillingCodeCategory = 'freight' | 'accessorial' | 'handling' | 'customs' | 'storage' | 'documentation' | 'other';

// Billing Code Rate Type
export type BillingCodeRateType = 'flat' | 'percentage' | 'per_cwt' | 'per_mile' | 'per_unit';

// Billing Code (billing_code table)
export interface BillingCode {
  id: number;
  created_at: number;
  tenant_id: number;
  code: string;
  name: string;
  description?: string;
  category: BillingCodeCategory;
  default_rate: number;
  rate_type: BillingCodeRateType;
  min_charge?: number;
  max_charge?: number;
  is_taxable: boolean;
  tax_rate?: number;
  gl_account_code?: string;
  gl_account_name?: string;
  is_active: boolean;
  sort_order?: number;
}

// Commission Plan Type
export type CommissionPlanType = 'flat' | 'percentage' | 'tiered' | 'hybrid';

// Commission Calculation Basis
export type CommissionCalculationBasis = 'gross_revenue' | 'gross_profit' | 'net_profit';

// Commission Applies To
export type CommissionAppliesTo = 'agent' | 'overseas_office' | 'staff' | 'partner';

// Commission Payout Frequency
export type CommissionPayoutFrequency = 'weekly' | 'biweekly' | 'monthly';

// Commission Tier
export interface CommissionTier {
  min_amount: number;
  max_amount: number | null;
  rate: number;
}

// Commission Bonus Rule
export interface CommissionBonusRule {
  metric: string;
  threshold: number;
  bonus: number;
}

// Commission Plan (commission_plan table)
export interface CommissionPlan {
  id: number;
  created_at: number;
  tenant_id: number;
  name: string;
  description?: string;
  plan_type: CommissionPlanType;
  base_rate: number;
  calculation_basis: CommissionCalculationBasis;
  tiers?: CommissionTier[];
  bonus_rules?: CommissionBonusRule[];
  applies_to: CommissionAppliesTo;
  payout_frequency: CommissionPayoutFrequency;
  is_active: boolean;
}

// Commission Entry Status
export type CommissionEntryStatus = 'pending' | 'approved' | 'paid' | 'disputed';

// Commission Entry (commission_entry table)
export interface CommissionEntry {
  id: number;
  created_at: number;
  tenant_id: number;
  commission_plan_id: number;
  commission_plan?: CommissionPlan;
  user_id?: number;
  vendor_id?: number;
  shipment_id?: number;
  invoice_id?: number;
  gross_revenue: number;
  cost: number;
  gross_profit: number;
  commission_rate: number;
  commission_amount: number;
  bonus_amount?: number;
  total_payout: number;
  status: CommissionEntryStatus;
  approved_by?: number;
  approved_at?: number;
  paid_at?: number;
  payment_reference?: string;
  notes?: string;
}

// ============ Invoice Types ============

// Invoice Status
export type InvoiceStatus = 'draft' | 'sent' | 'viewed' | 'paid' | 'partial' | 'overdue' | 'cancelled';

// Invoice (invoice table)
export interface Invoice {
  id: number;
  created_at: number;
  tenant_id: number;
  customer_id: number;
  customer?: Client;
  shipment_id?: number;
  invoice_number: string;
  subtotal: number;
  tax_amount: number;
  total: number;
  currency: string;
  status: InvoiceStatus;
  due_date: number;
  paid_at?: number;
  notes?: string;
  line_items?: InvoiceLineItem[];
}

// Invoice Line Item (invoice_line_item table)
export interface InvoiceLineItem {
  id: number;
  invoice_id: number;
  billing_code_id?: number;
  billing_code?: BillingCode;
  description: string;
  quantity: number;
  unit_price: number;
  discount_percent?: number;
  discount_amount?: number;
  tax_rate?: number;
  tax_amount?: number;
  line_total: number;
  sort_order?: number;
}

// ============ Accounts Receivable/Payable Types ============

// AR Status
export type ARStatus = 'current' | 'overdue_30' | 'overdue_60' | 'overdue_90' | 'written_off';

// Accounts Receivable (accounts_receivable table)
export interface AccountsReceivable {
  id: number;
  created_at: number;
  tenant_id: number;
  invoice_id: number;
  invoice?: Invoice;
  customer_id: number;
  customer?: Client;
  amount_due: number;
  amount_paid: number;
  aging_days: number;
  status: ARStatus;
}

// AP Status
export type APStatus = 'pending' | 'approved' | 'scheduled' | 'paid' | 'disputed';

// Accounts Payable (accounts_payable table)
export interface AccountsPayable {
  id: number;
  created_at: number;
  tenant_id: number;
  vendor_id: number;
  vendor?: Vendor;
  invoice_ref?: string;
  amount: number;
  due_date: number;
  status: APStatus;
  paid_at?: number;
  freight_payment_id?: number;
  notes?: string;
}

// ============ PayCargo Types ============

// PayCargo Account (paycargo_account table)
export interface PayCargoAccount {
  id: number;
  created_at: number;
  tenant_id: number;
  paycargo_account_id: string;
  account_name: string;
  balance: number;
  is_verified: boolean;
}

// Freight Payment Status
export type FreightPaymentStatus = 'initiated' | 'processing' | 'completed' | 'failed' | 'refunded';

// Freight Payment (freight_payment table)
export interface FreightPayment {
  id: number;
  created_at: number;
  tenant_id: number;
  shipment_id: number;
  paycargo_transaction_id?: string;
  amount: number;
  currency: string;
  vendor_name?: string;
  status: FreightPaymentStatus;
  initiated_at: number;
  completed_at?: number;
}
