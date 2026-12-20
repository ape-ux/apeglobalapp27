-- Core Tables

-- Companies/Clients
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) CHECK (type IN ('shipper', 'consignee', 'broker', 'carrier')),
    mc_number VARCHAR(20),
    dot_number VARCHAR(20),
    tax_id VARCHAR(20),
    credit_limit DECIMAL(12,2),
    payment_terms INTEGER DEFAULT 30,
    address JSONB,
    contacts JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Carriers
CREATE TABLE carriers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id),
    name VARCHAR(255) NOT NULL,
    mc_number VARCHAR(20) UNIQUE,
    dot_number VARCHAR(20),
    scac_code VARCHAR(4),
    carrier_type VARCHAR(50)[], -- ['drayage', 'OTR', 'LTL', 'rail']
    service_areas JSONB, -- GeoJSON or list of zip codes/regions
    equipment_types VARCHAR(50)[], -- ['dry_van', 'reefer', 'flatbed', 'chassis']
    insurance_info JSONB,
    rating DECIMAL(3,2),
    api_enabled BOOLEAN DEFAULT FALSE,
    api_config JSONB, -- Carrier-specific API credentials
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quotes
CREATE TABLE quotes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quote_number VARCHAR(20) UNIQUE NOT NULL,
    customer_id UUID REFERENCES companies(id),
    origin JSONB NOT NULL, -- {address, port, terminal, zip, coordinates}
    destination JSONB NOT NULL,
    container_info JSONB, -- {size, type, weight, commodity, hazmat}
    service_type VARCHAR(50), -- 'port_drayage', 'transload', 'OTR', 'LTL'
    pickup_date DATE,
    delivery_date DATE,
    rates JSONB, -- Array of rate components
    total_rate DECIMAL(12,2),
    margin_percent DECIMAL(5,2),
    carrier_quotes JSONB, -- Array of carrier rate responses
    selected_carrier_id UUID REFERENCES carriers(id),
    ai_recommendation JSONB, -- AI analysis and recommendation
    status VARCHAR(30) DEFAULT 'draft',
    valid_until DATE,
    created_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Dispatches/Shipments
CREATE TABLE dispatches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dispatch_number VARCHAR(20) UNIQUE NOT NULL,
    quote_id UUID REFERENCES quotes(id),
    customer_id UUID REFERENCES companies(id),
    carrier_id UUID REFERENCES carriers(id),
    driver_id UUID REFERENCES drivers(id),
    
    -- Shipment Details
    container_number VARCHAR(20),
    seal_number VARCHAR(20),
    bill_of_lading VARCHAR(30),
    booking_number VARCHAR(30),
    
    -- Locations
    origin JSONB NOT NULL,
    destination JSONB NOT NULL,
    stops JSONB, -- Array of intermediate stops
    
    -- Timing
    pickup_appointment TIMESTAMPTZ,
    delivery_appointment TIMESTAMPTZ,
    actual_pickup TIMESTAMPTZ,
    actual_delivery TIMESTAMPTZ,
    last_free_day DATE,
    cutoff_date TIMESTAMPTZ,
    
    -- Financials
    carrier_rate DECIMAL(12,2),
    customer_rate DECIMAL(12,2),
    accessorials JSONB,
    total_cost DECIMAL(12,2),
    total_revenue DECIMAL(12,2),
    gross_profit DECIMAL(12,2),
    
    -- Status Tracking
    status VARCHAR(30) DEFAULT 'pending',
    current_location JSONB,
    eta TIMESTAMPTZ,
    status_history JSONB,
    
    -- Documents
    documents JSONB,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Drivers
CREATE TABLE drivers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    carrier_id UUID REFERENCES carriers(id),
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(255),
    license_number VARCHAR(50),
    license_expiry DATE,
    twic_number VARCHAR(20),
    twic_expiry DATE,
    equipment_id UUID,
    current_location JSONB,
    status VARCHAR(20) DEFAULT 'available',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Rate Cards
CREATE TABLE rate_cards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    carrier_id UUID REFERENCES carriers(id),
    origin_zone VARCHAR(50),
    destination_zone VARCHAR(50),
    container_size VARCHAR(10),
    base_rate DECIMAL(10,2),
    fuel_surcharge_percent DECIMAL(5,2),
    chassis_fee DECIMAL(10,2),
    port_congestion_fee DECIMAL(10,2),
    effective_date DATE,
    expiry_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Accessorial Charges
CREATE TABLE accessorials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    default_rate DECIMAL(10,2),
    rate_type VARCHAR(20), -- 'flat', 'per_hour', 'per_day', 'per_mile'
    applies_to VARCHAR(50)[], -- ['drayage', 'OTR', 'LTL']
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- AI Interaction Logs
CREATE TABLE ai_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID,
    session_id VARCHAR(50),
    interaction_type VARCHAR(50), -- 'quote_generation', 'carrier_selection', 'route_optimization'
    input_data JSONB,
    output_data JSONB,
    model_used VARCHAR(50),
    tokens_used INTEGER,
    response_time_ms INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE carriers ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE dispatches ENABLE ROW LEVEL SECURITY;

-- Create Indexes
CREATE INDEX idx_quotes_customer ON quotes(customer_id);
CREATE INDEX idx_quotes_status ON quotes(status);
CREATE INDEX idx_dispatches_status ON dispatches(status);
CREATE INDEX idx_dispatches_carrier ON dispatches(carrier_id);
CREATE INDEX idx_dispatches_pickup ON dispatches(pickup_appointment);
