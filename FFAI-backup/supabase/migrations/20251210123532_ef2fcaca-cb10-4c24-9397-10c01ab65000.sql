-- Drop the existing overly permissive policies on loading_plan_bookings
DROP POLICY IF EXISTS "Users can view loading plan bookings" ON public.loading_plan_bookings;
DROP POLICY IF EXISTS "Users can create loading plan bookings" ON public.loading_plan_bookings;
DROP POLICY IF EXISTS "Users can update loading plan bookings" ON public.loading_plan_bookings;

-- Create new SELECT policy that validates ownership through parent loading_plan
CREATE POLICY "Users can view loading plan bookings" 
ON public.loading_plan_bookings 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.loading_plans lp 
    WHERE lp.id = loading_plan_id 
    AND (lp.user_id = auth.uid() OR has_role(auth.uid(), 'admin'::app_role))
  )
);

-- Create new INSERT policy that validates ownership through parent loading_plan
CREATE POLICY "Users can create loading plan bookings" 
ON public.loading_plan_bookings 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.loading_plans lp 
    WHERE lp.id = loading_plan_id 
    AND (lp.user_id = auth.uid() OR has_role(auth.uid(), 'admin'::app_role))
  )
);

-- Create new UPDATE policy that validates ownership through parent loading_plan
CREATE POLICY "Users can update loading plan bookings" 
ON public.loading_plan_bookings 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.loading_plans lp 
    WHERE lp.id = loading_plan_id 
    AND (lp.user_id = auth.uid() OR has_role(auth.uid(), 'admin'::app_role))
  )
);