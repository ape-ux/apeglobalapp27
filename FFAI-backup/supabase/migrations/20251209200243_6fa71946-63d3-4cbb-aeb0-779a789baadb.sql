
-- Freight Flow Marketplace Database Schema
-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- ENUM TYPES
-- =============================================

-- User roles enum
CREATE TYPE public.app_role AS ENUM ('admin', 'shipper', 'carrier');

-- Quote status enum
CREATE TYPE public.quote_status AS ENUM ('pending', 'accepted', 'expired', 'rejected');

-- Shipment status enum
CREATE TYPE public.shipment_status AS ENUM (
  'quoted', 'booked', 'confirmed', 'picked_up', 
  'in_transit', 'out_for_delivery', 'delivered', 
  'cancelled', 'on_hold', 'exception'
);

-- Carrier status enum
CREATE TYPE public.carrier_status AS ENUM ('active', 'inactive', 'pending_approval', 'suspended');

-- Transport mode enum
CREATE TYPE public.transport_mode AS ENUM ('ltl', 'ftl', 'air', 'ocean', 'rail', 'intermodal');

-- =============================================
-- PROFILES TABLE (User information)
-- =============================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  email TEXT,
  full_name TEXT,
  company_name TEXT,
  phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  country TEXT DEFAULT 'US',
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- =============================================
-- USER ROLES TABLE (Role-based access control)
-- =============================================
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL DEFAULT 'shipper',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  UNIQUE (user_id, role)
);

-- =============================================
-- CARRIERS TABLE (Carrier profiles and capabilities)
-- =============================================
CREATE TABLE public.carriers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  logo_url TEXT,
  description TEXT,
  status carrier_status DEFAULT 'active' NOT NULL,
  -- Contact info
  contact_email TEXT,
  contact_phone TEXT,
  website TEXT,
  -- Capabilities
  modes transport_mode[] DEFAULT ARRAY['ltl']::transport_mode[],
  service_areas TEXT[], -- Array of state codes or regions
  -- API integration info
  api_provider TEXT, -- 'freightos', 'project44', 'echo', etc.
  api_enabled BOOLEAN DEFAULT false,
  -- Ratings and performance
  rating_average DECIMAL(3,2) DEFAULT 0,
  rating_count INTEGER DEFAULT 0,
  on_time_percentage DECIMAL(5,2) DEFAULT 0,
  claims_ratio DECIMAL(5,4) DEFAULT 0,
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- =============================================
-- QUOTES TABLE (Rate shopping results)
-- =============================================
CREATE TABLE public.quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  -- Origin
  origin_address TEXT,
  origin_city TEXT NOT NULL,
  origin_state TEXT,
  origin_zip TEXT NOT NULL,
  origin_country TEXT DEFAULT 'US',
  -- Destination
  destination_address TEXT,
  destination_city TEXT NOT NULL,
  destination_state TEXT,
  destination_zip TEXT NOT NULL,
  destination_country TEXT DEFAULT 'US',
  -- Cargo details
  weight_lbs DECIMAL(10,2) NOT NULL,
  pallets INTEGER DEFAULT 1,
  pieces INTEGER DEFAULT 1,
  freight_class TEXT,
  commodity_description TEXT,
  hazmat BOOLEAN DEFAULT false,
  -- Dimensions (optional)
  length_in DECIMAL(8,2),
  width_in DECIMAL(8,2),
  height_in DECIMAL(8,2),
  -- Dates
  pickup_date DATE,
  delivery_date DATE,
  -- Quote details
  carrier_id UUID REFERENCES public.carriers(id),
  carrier_name TEXT,
  carrier_quote_ref TEXT,
  service_type TEXT,
  transit_days INTEGER,
  -- Pricing
  base_rate DECIMAL(12,2),
  fuel_surcharge DECIMAL(12,2) DEFAULT 0,
  accessorials DECIMAL(12,2) DEFAULT 0,
  total_price DECIMAL(12,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  -- Status
  status quote_status DEFAULT 'pending' NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE,
  -- Metadata
  mode transport_mode DEFAULT 'ltl',
  source TEXT, -- 'freightos', 'project44', 'manual', etc.
  raw_response JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- =============================================
-- SHIPMENTS TABLE (Booked shipments)
-- =============================================
CREATE TABLE public.shipments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  quote_id UUID REFERENCES public.quotes(id),
  carrier_id UUID REFERENCES public.carriers(id),
  -- Reference numbers
  shipment_number TEXT UNIQUE NOT NULL,
  bol_number TEXT,
  pro_number TEXT,
  po_number TEXT,
  customer_reference TEXT,
  -- Origin
  origin_name TEXT,
  origin_address TEXT NOT NULL,
  origin_city TEXT NOT NULL,
  origin_state TEXT,
  origin_zip TEXT NOT NULL,
  origin_country TEXT DEFAULT 'US',
  origin_contact TEXT,
  origin_phone TEXT,
  -- Destination
  destination_name TEXT,
  destination_address TEXT NOT NULL,
  destination_city TEXT NOT NULL,
  destination_state TEXT,
  destination_zip TEXT NOT NULL,
  destination_country TEXT DEFAULT 'US',
  destination_contact TEXT,
  destination_phone TEXT,
  -- Cargo
  weight_lbs DECIMAL(10,2),
  pallets INTEGER,
  pieces INTEGER,
  commodity_description TEXT,
  hazmat BOOLEAN DEFAULT false,
  special_instructions TEXT,
  -- Dates
  pickup_date DATE,
  pickup_time_from TIME,
  pickup_time_to TIME,
  estimated_delivery DATE,
  actual_delivery TIMESTAMP WITH TIME ZONE,
  -- Pricing
  quoted_price DECIMAL(12,2),
  final_price DECIMAL(12,2),
  currency TEXT DEFAULT 'USD',
  -- Status
  status shipment_status DEFAULT 'booked' NOT NULL,
  mode transport_mode DEFAULT 'ltl',
  -- Current location (for tracking)
  current_location TEXT,
  current_city TEXT,
  current_state TEXT,
  last_update TIMESTAMP WITH TIME ZONE,
  -- Carrier info
  carrier_name TEXT,
  driver_name TEXT,
  driver_phone TEXT,
  trailer_number TEXT,
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- =============================================
-- TRACKING EVENTS TABLE (Shipment milestones)
-- =============================================
CREATE TABLE public.tracking_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID REFERENCES public.shipments(id) ON DELETE CASCADE NOT NULL,
  -- Event details
  event_code TEXT NOT NULL,
  event_description TEXT NOT NULL,
  event_timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
  -- Location
  location TEXT,
  city TEXT,
  state TEXT,
  zip TEXT,
  country TEXT DEFAULT 'US',
  -- Additional info
  notes TEXT,
  reported_by TEXT, -- 'carrier', 'driver', 'receiver', 'system'
  -- External references
  carrier_event_id TEXT,
  source TEXT, -- 'project44', 'manual', 'webhook'
  raw_data JSONB,
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- =============================================
-- DOCUMENTS TABLE (BOL, POD, invoices)
-- =============================================
CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID REFERENCES public.shipments(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  -- Document info
  document_type TEXT NOT NULL, -- 'bol', 'pod', 'invoice', 'rate_confirmation', 'customs'
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  -- Metadata
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- =============================================
-- SECURITY DEFINER FUNCTIONS
-- =============================================

-- Function to check user role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Function to get user's primary role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  LIMIT 1
$$;

-- =============================================
-- ROW LEVEL SECURITY POLICIES
-- =============================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carriers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracking_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

-- PROFILES policies
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- USER_ROLES policies (only admins can manage roles)
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- CARRIERS policies (public read, admin write)
CREATE POLICY "Anyone can view active carriers"
  ON public.carriers FOR SELECT
  TO authenticated
  USING (status = 'active' OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage carriers"
  ON public.carriers FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- QUOTES policies
CREATE POLICY "Users can view their own quotes"
  ON public.quotes FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create quotes"
  ON public.quotes FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own quotes"
  ON public.quotes FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all quotes"
  ON public.quotes FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- SHIPMENTS policies
CREATE POLICY "Users can view their own shipments"
  ON public.shipments FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create shipments"
  ON public.shipments FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own shipments"
  ON public.shipments FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all shipments"
  ON public.shipments FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- TRACKING_EVENTS policies (read via shipment ownership)
CREATE POLICY "Users can view tracking for their shipments"
  ON public.tracking_events FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.shipments s
      WHERE s.id = shipment_id AND s.user_id = auth.uid()
    )
  );

CREATE POLICY "System can insert tracking events"
  ON public.tracking_events FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can manage all tracking events"
  ON public.tracking_events FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- DOCUMENTS policies
CREATE POLICY "Users can view their own documents"
  ON public.documents FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM public.shipments s
    WHERE s.id = shipment_id AND s.user_id = auth.uid()
  ));

CREATE POLICY "Users can upload documents"
  ON public.documents FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage all documents"
  ON public.documents FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- =============================================
-- TRIGGERS
-- =============================================

-- Update timestamp function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Apply updated_at triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_carriers_updated_at
  BEFORE UPDATE ON public.carriers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_quotes_updated_at
  BEFORE UPDATE ON public.quotes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_shipments_updated_at
  BEFORE UPDATE ON public.shipments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email)
  VALUES (NEW.id, NEW.email);
  
  -- Default role: shipper
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'shipper');
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Generate shipment number
CREATE OR REPLACE FUNCTION public.generate_shipment_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.shipment_number IS NULL THEN
    NEW.shipment_number := 'FF-' || TO_CHAR(NOW(), 'YYMMDD') || '-' || 
      LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER set_shipment_number
  BEFORE INSERT ON public.shipments
  FOR EACH ROW EXECUTE FUNCTION public.generate_shipment_number();

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================
CREATE INDEX idx_quotes_user_id ON public.quotes(user_id);
CREATE INDEX idx_quotes_status ON public.quotes(status);
CREATE INDEX idx_quotes_created_at ON public.quotes(created_at DESC);
CREATE INDEX idx_shipments_user_id ON public.shipments(user_id);
CREATE INDEX idx_shipments_status ON public.shipments(status);
CREATE INDEX idx_shipments_shipment_number ON public.shipments(shipment_number);
CREATE INDEX idx_tracking_events_shipment_id ON public.tracking_events(shipment_id);
CREATE INDEX idx_tracking_events_timestamp ON public.tracking_events(event_timestamp DESC);
CREATE INDEX idx_carriers_status ON public.carriers(status);
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);

-- =============================================
-- ENABLE REALTIME
-- =============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.shipments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.tracking_events;
