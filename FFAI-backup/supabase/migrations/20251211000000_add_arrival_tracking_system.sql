-- =============================================
-- ARRIVAL TRACKING & DISPATCH SYSTEM
-- Migration: Add tables for tracking USA arrivals, LFD monitoring, and auto-dispatch
-- =============================================

-- =============================================
-- ENUM TYPES
-- =============================================

-- Notification status enum
CREATE TYPE public.notification_status AS ENUM ('pending', 'sent', 'read', 'dismissed');

-- Notification priority enum
CREATE TYPE public.notification_priority AS ENUM ('low', 'medium', 'high', 'urgent');

-- Dispatch status enum
CREATE TYPE public.dispatch_status AS ENUM (
  'not_required', 'pending', 'scheduled', 'dispatched',
  'picked_up', 'completed', 'cancelled', 'overdue'
);

-- Container arrival status enum
CREATE TYPE public.arrival_status AS ENUM (
  'in_transit', 'vessel_arrived', 'customs_hold', 'available_for_pickup',
  'dispatched', 'picked_up', 'delivered', 'empty_returned'
);

-- =============================================
-- CONTAINER ARRIVALS TABLE
-- Links STG container data to internal shipment tracking with LFD monitoring
-- =============================================
CREATE TABLE public.container_arrivals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Reference to internal shipment if linked
  shipment_id UUID REFERENCES public.shipments(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  -- STG Container identification
  hbl TEXT,
  mbl TEXT,
  container_number TEXT,
  company_name TEXT,

  -- Location and terminal info
  inland_location TEXT, -- CFS location code
  terminal TEXT, -- TERM field
  vessel_name TEXT,

  -- Critical dates for dispatch planning
  vessel_eta DATE,
  inland_eta DATE,
  lfd DATE NOT NULL, -- Last Free Day - CRITICAL for dispatch
  pick_up_date DATE,

  -- Status tracking
  arrival_status arrival_status DEFAULT 'in_transit',

  -- LFD monitoring (calculated fields)
  days_until_lfd INTEGER, -- Auto-calculated: lfd - current_date
  dispatch_urgency TEXT, -- 'normal', 'warning', 'urgent', 'overdue'

  -- Cargo details
  cargo_description TEXT,
  pieces INTEGER,
  weight_lbs DECIMAL(10,2),
  cbm DECIMAL(10,2),

  -- STG API sync
  stg_last_sync TIMESTAMP WITH TIME ZONE,
  stg_raw_data JSONB, -- Store full STG response for reference

  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- =============================================
-- DISPATCH ALERTS TABLE
-- Manages automated dispatch planning and alerts
-- =============================================
CREATE TABLE public.dispatch_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  container_arrival_id UUID REFERENCES public.container_arrivals(id) ON DELETE CASCADE NOT NULL,
  shipment_id UUID REFERENCES public.shipments(id) ON DELETE SET NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  -- Alert details
  alert_type TEXT NOT NULL, -- 'lfd_warning', 'lfd_urgent', 'auto_dispatch', 'customs_hold'
  priority notification_priority DEFAULT 'medium',

  -- Dispatch planning
  dispatch_status dispatch_status DEFAULT 'pending',
  recommended_dispatch_date DATE, -- Auto-calculated based on LFD
  scheduled_dispatch_date DATE, -- User-set dispatch date
  actual_dispatch_date DATE,

  -- Assignment
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  assigned_at TIMESTAMP WITH TIME ZONE,

  -- Notification tracking
  notification_sent BOOLEAN DEFAULT false,
  notification_sent_at TIMESTAMP WITH TIME ZONE,

  -- Alert message
  title TEXT NOT NULL,
  message TEXT,

  -- Resolution
  resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  resolution_notes TEXT,

  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- =============================================
-- NOTIFICATIONS TABLE
-- User notifications for arrivals, alerts, and system events
-- =============================================
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,

  -- Notification content
  title TEXT NOT NULL,
  message TEXT,
  notification_type TEXT NOT NULL, -- 'arrival', 'dispatch', 'lfd_warning', 'system', 'customs'
  priority notification_priority DEFAULT 'medium',

  -- Status
  status notification_status DEFAULT 'pending',

  -- Related entities (optional references)
  container_arrival_id UUID REFERENCES public.container_arrivals(id) ON DELETE CASCADE,
  dispatch_alert_id UUID REFERENCES public.dispatch_alerts(id) ON DELETE CASCADE,
  shipment_id UUID REFERENCES public.shipments(id) ON DELETE CASCADE,

  -- Actions
  action_url TEXT, -- Deep link to relevant page
  action_label TEXT, -- "View Shipment", "Schedule Pickup", etc.

  -- Metadata
  read_at TIMESTAMP WITH TIME ZONE,
  dismissed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- =============================================
-- DISPATCH SCHEDULE TABLE
-- Tracks scheduled pickups and dispatch operations
-- =============================================
CREATE TABLE public.dispatch_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  container_arrival_id UUID REFERENCES public.container_arrivals(id) ON DELETE CASCADE NOT NULL,
  dispatch_alert_id UUID REFERENCES public.dispatch_alerts(id) ON DELETE SET NULL,

  -- Schedule details
  scheduled_date DATE NOT NULL,
  scheduled_time_from TIME,
  scheduled_time_to TIME,

  -- Pickup location
  pickup_location TEXT NOT NULL,
  pickup_address TEXT,
  pickup_terminal TEXT,

  -- Delivery destination
  delivery_location TEXT,
  delivery_address TEXT,

  -- Assignment
  driver_name TEXT,
  driver_phone TEXT,
  truck_number TEXT,
  chassis_number TEXT,

  -- Status
  status dispatch_status DEFAULT 'scheduled',

  -- Actual execution
  actual_pickup_time TIMESTAMP WITH TIME ZONE,
  actual_delivery_time TIMESTAMP WITH TIME ZONE,

  -- Notes
  special_instructions TEXT,
  notes TEXT,

  -- Metadata
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

-- Container Arrivals indexes
CREATE INDEX idx_container_arrivals_shipment_id ON public.container_arrivals(shipment_id);
CREATE INDEX idx_container_arrivals_user_id ON public.container_arrivals(user_id);
CREATE INDEX idx_container_arrivals_hbl ON public.container_arrivals(hbl);
CREATE INDEX idx_container_arrivals_mbl ON public.container_arrivals(mbl);
CREATE INDEX idx_container_arrivals_container_number ON public.container_arrivals(container_number);
CREATE INDEX idx_container_arrivals_lfd ON public.container_arrivals(lfd);
CREATE INDEX idx_container_arrivals_status ON public.container_arrivals(arrival_status);
CREATE INDEX idx_container_arrivals_urgency ON public.container_arrivals(dispatch_urgency);

-- Dispatch Alerts indexes
CREATE INDEX idx_dispatch_alerts_container_id ON public.dispatch_alerts(container_arrival_id);
CREATE INDEX idx_dispatch_alerts_user_id ON public.dispatch_alerts(user_id);
CREATE INDEX idx_dispatch_alerts_status ON public.dispatch_alerts(dispatch_status);
CREATE INDEX idx_dispatch_alerts_priority ON public.dispatch_alerts(priority);
CREATE INDEX idx_dispatch_alerts_resolved ON public.dispatch_alerts(resolved);
CREATE INDEX idx_dispatch_alerts_assigned_to ON public.dispatch_alerts(assigned_to);

-- Notifications indexes
CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_status ON public.notifications(status);
CREATE INDEX idx_notifications_type ON public.notifications(notification_type);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);

-- Dispatch Schedule indexes
CREATE INDEX idx_dispatch_schedule_container_id ON public.dispatch_schedule(container_arrival_id);
CREATE INDEX idx_dispatch_schedule_date ON public.dispatch_schedule(scheduled_date);
CREATE INDEX idx_dispatch_schedule_status ON public.dispatch_schedule(status);

-- =============================================
-- TRIGGERS
-- =============================================

-- Update timestamp triggers
CREATE TRIGGER update_container_arrivals_updated_at
  BEFORE UPDATE ON public.container_arrivals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_dispatch_alerts_updated_at
  BEFORE UPDATE ON public.dispatch_alerts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_dispatch_schedule_updated_at
  BEFORE UPDATE ON public.dispatch_schedule
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- AUTO-CALCULATE LFD URGENCY
-- Trigger to automatically update days_until_lfd and dispatch_urgency
-- =============================================
CREATE OR REPLACE FUNCTION public.calculate_lfd_urgency()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate days until LFD
  NEW.days_until_lfd := NEW.lfd - CURRENT_DATE;

  -- Set dispatch urgency based on days remaining
  IF NEW.days_until_lfd < 0 THEN
    NEW.dispatch_urgency := 'overdue';
  ELSIF NEW.days_until_lfd = 0 THEN
    NEW.dispatch_urgency := 'urgent';
  ELSIF NEW.days_until_lfd <= 2 THEN
    NEW.dispatch_urgency := 'urgent';
  ELSIF NEW.days_until_lfd <= 4 THEN
    NEW.dispatch_urgency := 'warning';
  ELSE
    NEW.dispatch_urgency := 'normal';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER set_lfd_urgency
  BEFORE INSERT OR UPDATE OF lfd ON public.container_arrivals
  FOR EACH ROW EXECUTE FUNCTION public.calculate_lfd_urgency();

-- =============================================
-- AUTO-CREATE DISPATCH ALERT ON URGENT LFD
-- Automatically create dispatch alerts when urgency changes
-- =============================================
CREATE OR REPLACE FUNCTION public.auto_create_dispatch_alert()
RETURNS TRIGGER AS $$
DECLARE
  alert_type_val TEXT;
  priority_val notification_priority;
  title_val TEXT;
  message_val TEXT;
  recommended_date DATE;
BEGIN
  -- Only create alert if urgency is warning or urgent and no active alert exists
  IF (NEW.dispatch_urgency IN ('warning', 'urgent', 'overdue') AND
      (OLD.dispatch_urgency IS NULL OR OLD.dispatch_urgency != NEW.dispatch_urgency)) THEN

    -- Check if there's already an unresolved alert for this container
    IF NOT EXISTS (
      SELECT 1 FROM public.dispatch_alerts
      WHERE container_arrival_id = NEW.id
      AND resolved = false
    ) THEN

      -- Determine alert type and priority
      IF NEW.dispatch_urgency = 'overdue' THEN
        alert_type_val := 'lfd_overdue';
        priority_val := 'urgent';
        title_val := 'OVERDUE: LFD Passed - Immediate Action Required';
        message_val := format('Container %s (HBL: %s) is overdue for pickup. LFD was %s. Demurrage charges may apply!',
          COALESCE(NEW.container_number, 'N/A'),
          COALESCE(NEW.hbl, 'N/A'),
          NEW.lfd);
        recommended_date := CURRENT_DATE; -- Dispatch immediately
      ELSIF NEW.dispatch_urgency = 'urgent' THEN
        alert_type_val := 'lfd_urgent';
        priority_val := 'urgent';
        title_val := format('URGENT: %s days until LFD', NEW.days_until_lfd);
        message_val := format('Container %s (HBL: %s) must be picked up by %s to avoid demurrage charges.',
          COALESCE(NEW.container_number, 'N/A'),
          COALESCE(NEW.hbl, 'N/A'),
          NEW.lfd);
        recommended_date := CURRENT_DATE + 1; -- Dispatch tomorrow
      ELSE -- warning
        alert_type_val := 'lfd_warning';
        priority_val := 'high';
        title_val := format('Warning: %s days until LFD', NEW.days_until_lfd);
        message_val := format('Container %s (HBL: %s) LFD is approaching on %s. Plan pickup soon.',
          COALESCE(NEW.container_number, 'N/A'),
          COALESCE(NEW.hbl, 'N/A'),
          NEW.lfd);
        recommended_date := NEW.lfd - INTERVAL '2 days'; -- Dispatch 2 days before LFD
      END IF;

      -- Create dispatch alert
      INSERT INTO public.dispatch_alerts (
        container_arrival_id,
        shipment_id,
        user_id,
        alert_type,
        priority,
        dispatch_status,
        recommended_dispatch_date,
        title,
        message
      ) VALUES (
        NEW.id,
        NEW.shipment_id,
        NEW.user_id,
        alert_type_val,
        priority_val,
        'pending',
        recommended_date,
        title_val,
        message_val
      );

      -- Create notification for user
      IF NEW.user_id IS NOT NULL THEN
        INSERT INTO public.notifications (
          user_id,
          title,
          message,
          notification_type,
          priority,
          container_arrival_id,
          action_url,
          action_label
        ) VALUES (
          NEW.user_id,
          title_val,
          message_val,
          'lfd_warning',
          priority_val,
          NEW.id,
          '/cfs/' || NEW.id,
          'Schedule Pickup'
        );
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER create_dispatch_alert_on_urgency
  AFTER INSERT OR UPDATE OF dispatch_urgency ON public.container_arrivals
  FOR EACH ROW EXECUTE FUNCTION public.auto_create_dispatch_alert();

-- =============================================
-- ROW LEVEL SECURITY POLICIES
-- =============================================

ALTER TABLE public.container_arrivals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispatch_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dispatch_schedule ENABLE ROW LEVEL SECURITY;

-- Container Arrivals Policies
CREATE POLICY "Users can view their own container arrivals"
  ON public.container_arrivals FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create container arrivals"
  ON public.container_arrivals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own container arrivals"
  ON public.container_arrivals FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all container arrivals"
  ON public.container_arrivals FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Dispatch Alerts Policies
CREATE POLICY "Users can view their own dispatch alerts"
  ON public.dispatch_alerts FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = assigned_to);

CREATE POLICY "System can create dispatch alerts"
  ON public.dispatch_alerts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update their assigned alerts"
  ON public.dispatch_alerts FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR auth.uid() = assigned_to);

CREATE POLICY "Admins can manage all dispatch alerts"
  ON public.dispatch_alerts FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Notifications Policies
CREATE POLICY "Users can view their own notifications"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update their own notifications"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own notifications"
  ON public.notifications FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Dispatch Schedule Policies
CREATE POLICY "Users can view dispatch schedules for their containers"
  ON public.dispatch_schedule FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.container_arrivals ca
      WHERE ca.id = container_arrival_id AND ca.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create dispatch schedules"
  ON public.dispatch_schedule FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.container_arrivals ca
      WHERE ca.id = container_arrival_id AND ca.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their dispatch schedules"
  ON public.dispatch_schedule FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.container_arrivals ca
      WHERE ca.id = container_arrival_id AND ca.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all dispatch schedules"
  ON public.dispatch_schedule FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- =============================================
-- ENABLE REALTIME
-- =============================================
ALTER PUBLICATION supabase_realtime ADD TABLE public.container_arrivals;
ALTER PUBLICATION supabase_realtime ADD TABLE public.dispatch_alerts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE public.dispatch_schedule;

-- =============================================
-- HELPER FUNCTIONS
-- =============================================

-- Function to get containers requiring dispatch within N days
CREATE OR REPLACE FUNCTION public.get_urgent_containers(days_threshold INTEGER DEFAULT 3)
RETURNS TABLE (
  id UUID,
  hbl TEXT,
  mbl TEXT,
  container_number TEXT,
  lfd DATE,
  days_until_lfd INTEGER,
  dispatch_urgency TEXT,
  has_alert BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    ca.id,
    ca.hbl,
    ca.mbl,
    ca.container_number,
    ca.lfd,
    ca.days_until_lfd,
    ca.dispatch_urgency,
    EXISTS (
      SELECT 1 FROM public.dispatch_alerts da
      WHERE da.container_arrival_id = ca.id AND da.resolved = false
    ) as has_alert
  FROM public.container_arrivals ca
  WHERE ca.days_until_lfd <= days_threshold
    AND ca.arrival_status NOT IN ('picked_up', 'delivered', 'empty_returned')
  ORDER BY ca.days_until_lfd ASC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to get unread notifications count
CREATE OR REPLACE FUNCTION public.get_unread_notifications_count(p_user_id UUID)
RETURNS INTEGER AS $$
BEGIN
  RETURN (
    SELECT COUNT(*)::INTEGER
    FROM public.notifications
    WHERE user_id = p_user_id
      AND status = 'pending'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
