-- Fix overly permissive SELECT policy on warehouse_receipts
-- Current policy allows any authenticated user to view ALL warehouse receipts

DROP POLICY IF EXISTS "Users can view warehouse receipts" ON public.warehouse_receipts;

CREATE POLICY "Users can view their own warehouse receipts"
ON public.warehouse_receipts
FOR SELECT
USING (
  (auth.uid() = user_id) OR has_role(auth.uid(), 'admin'::app_role)
);