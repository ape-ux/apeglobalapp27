-- Drop the existing overly permissive SELECT policy
DROP POLICY IF EXISTS "Users can view loading plans" ON public.loading_plans;

-- Create new policy that restricts SELECT to owner or admin
CREATE POLICY "Users can view loading plans" 
ON public.loading_plans 
FOR SELECT 
USING ((auth.uid() = user_id) OR has_role(auth.uid(), 'admin'::app_role));