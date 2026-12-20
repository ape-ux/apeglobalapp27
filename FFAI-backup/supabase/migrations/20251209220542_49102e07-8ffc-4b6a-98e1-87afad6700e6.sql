-- Create warehouse_receipts table for CFS inventory
CREATE TABLE public.warehouse_receipts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lot_number TEXT NOT NULL UNIQUE,
  hbl_number TEXT NOT NULL,
  mbl_number TEXT,
  container_number TEXT,
  consignee TEXT NOT NULL,
  shipper TEXT,
  pieces INTEGER NOT NULL DEFAULT 1,
  weight NUMERIC NOT NULL DEFAULT 0,
  cbm NUMERIC NOT NULL DEFAULT 0,
  commodity TEXT,
  received_date DATE NOT NULL DEFAULT CURRENT_DATE,
  last_free_day DATE,
  storage_status TEXT NOT NULL DEFAULT 'free' CHECK (storage_status IN ('free', 'demurrage', 'critical')),
  cfs_location TEXT NOT NULL,
  warehouse_zone TEXT,
  customs_status TEXT NOT NULL DEFAULT 'pending' CHECK (customs_status IN ('cleared', 'pending', 'hold')),
  pickup_ready BOOLEAN NOT NULL DEFAULT false,
  user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create loading_plans table for consolidation management
CREATE TABLE public.loading_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  plan_name TEXT NOT NULL UNIQUE,
  route TEXT NOT NULL,
  pol TEXT NOT NULL,
  pod TEXT NOT NULL,
  vessel TEXT,
  voyage TEXT,
  etd DATE,
  eta DATE,
  total_cbm NUMERIC NOT NULL DEFAULT 60,
  used_cbm NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'planning' CHECK (status IN ('planning', 'confirmed', 'loading', 'departed', 'completed')),
  user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create loading_plan_bookings table for bookings in each plan
CREATE TABLE public.loading_plan_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  loading_plan_id UUID NOT NULL REFERENCES public.loading_plans(id) ON DELETE CASCADE,
  booking_ref TEXT NOT NULL,
  shipper TEXT NOT NULL,
  consignee TEXT NOT NULL,
  cbm NUMERIC NOT NULL DEFAULT 0,
  weight NUMERIC NOT NULL DEFAULT 0,
  pieces INTEGER NOT NULL DEFAULT 1,
  commodity TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'loaded')),
  shipment_id UUID REFERENCES public.shipments(id),
  warehouse_receipt_id UUID REFERENCES public.warehouse_receipts(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.warehouse_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loading_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.loading_plan_bookings ENABLE ROW LEVEL SECURITY;

-- RLS policies for warehouse_receipts
CREATE POLICY "Admins can manage all warehouse receipts"
ON public.warehouse_receipts FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view warehouse receipts"
ON public.warehouse_receipts FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can create warehouse receipts"
ON public.warehouse_receipts FOR INSERT
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- RLS policies for loading_plans
CREATE POLICY "Admins can manage all loading plans"
ON public.loading_plans FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view loading plans"
ON public.loading_plans FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can create loading plans"
ON public.loading_plans FOR INSERT
WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update their own loading plans"
ON public.loading_plans FOR UPDATE
USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'::app_role));

-- RLS policies for loading_plan_bookings
CREATE POLICY "Admins can manage all loading plan bookings"
ON public.loading_plan_bookings FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view loading plan bookings"
ON public.loading_plan_bookings FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Users can create loading plan bookings"
ON public.loading_plan_bookings FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Users can update loading plan bookings"
ON public.loading_plan_bookings FOR UPDATE
USING (auth.uid() IS NOT NULL);

-- Create triggers for updated_at
CREATE TRIGGER update_warehouse_receipts_updated_at
BEFORE UPDATE ON public.warehouse_receipts
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_loading_plans_updated_at
BEFORE UPDATE ON public.loading_plans
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_loading_plan_bookings_updated_at
BEFORE UPDATE ON public.loading_plan_bookings
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Function to generate lot number
CREATE OR REPLACE FUNCTION public.generate_lot_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.lot_number IS NULL OR NEW.lot_number = '' THEN
    NEW.lot_number := 'LOT-' || TO_CHAR(NOW(), 'YYYY') || '-' || 
      LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER generate_lot_number_trigger
BEFORE INSERT ON public.warehouse_receipts
FOR EACH ROW EXECUTE FUNCTION public.generate_lot_number();

-- Function to update used_cbm in loading_plans
CREATE OR REPLACE FUNCTION public.update_loading_plan_cbm()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    UPDATE public.loading_plans
    SET used_cbm = (
      SELECT COALESCE(SUM(cbm), 0) FROM public.loading_plan_bookings WHERE loading_plan_id = NEW.loading_plan_id
    )
    WHERE id = NEW.loading_plan_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.loading_plans
    SET used_cbm = (
      SELECT COALESCE(SUM(cbm), 0) FROM public.loading_plan_bookings WHERE loading_plan_id = OLD.loading_plan_id
    )
    WHERE id = OLD.loading_plan_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_loading_plan_cbm_trigger
AFTER INSERT OR UPDATE OR DELETE ON public.loading_plan_bookings
FOR EACH ROW EXECUTE FUNCTION public.update_loading_plan_cbm();