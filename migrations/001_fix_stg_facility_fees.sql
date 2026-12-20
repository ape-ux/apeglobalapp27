-- STG Facility Fees Table Migration
-- Run this in Xano Database > SQL Query
-- Date: 2025-12-27
-- Purpose: Add missing fee columns to fix $87 undercalculation (25% error)
-- ═══════════════════════════════════════════════════════════════
-- STEP 1: ADD NEW COLUMNS FOR TERMINAL IN/OUT (Devanning)
-- ═══════════════════════════════════════════════════════════════
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_in_out_per_cbm DECIMAL DEFAULT 11.00;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_in_out_per_cwt DECIMAL DEFAULT 1.38;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_in_out_min DECIMAL DEFAULT 52.50;
-- ═══════════════════════════════════════════════════════════════
-- STEP 2: ADD NEW COLUMNS FOR TERMINAL HANDLING (Forklift)
-- ═══════════════════════════════════════════════════════════════
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_handling_per_cbm DECIMAL DEFAULT 6.00;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_handling_per_cwt DECIMAL DEFAULT 0.75;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_handling_min DECIMAL DEFAULT 60.00;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_handling_max DECIMAL DEFAULT 250.00;
-- ═══════════════════════════════════════════════════════════════
-- STEP 3: ADD NEW COLUMNS FOR FSC (Fuel Surcharge)
-- ═══════════════════════════════════════════════════════════════
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS fsc_per_cbm DECIMAL DEFAULT 3.00;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS fsc_per_cwt DECIMAL DEFAULT 0.38;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS fsc_min DECIMAL DEFAULT 20.00;
-- ═══════════════════════════════════════════════════════════════
-- STEP 4: ADD LABOR & TRANSPORTATION
-- ═══════════════════════════════════════════════════════════════
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS labor_transport_per_cbm DECIMAL DEFAULT 13.00;
-- ═══════════════════════════════════════════════════════════════
-- STEP 5: ADD/FIX FIXED FEES
-- ═══════════════════════════════════════════════════════════════
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS facility_fee DECIMAL DEFAULT 125.00;
-- Fix documentation_fee default (was $75, should be $10)
-- First add if doesn't exist
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS documentation_fee DECIMAL DEFAULT 10.00;
-- ═══════════════════════════════════════════════════════════════
-- STEP 6: SPECIAL FEES
-- ═══════════════════════════════════════════════════════════════
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS hazmat_fee DECIMAL DEFAULT 0;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS overweight_surcharge DECIMAL DEFAULT 0;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS oversize_surcharge DECIMAL DEFAULT 0;
-- ═══════════════════════════════════════════════════════════════
-- STEP 7: ENSURE STORAGE COLUMNS EXIST
-- ═══════════════════════════════════════════════════════════════
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS daily_storage_rate DECIMAL DEFAULT 25.00;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS free_time_days INTEGER DEFAULT 4;
-- ═══════════════════════════════════════════════════════════════
-- STEP 8: FIX EXISTING RECORDS - Update documentation_fee from $75 to $10
-- ═══════════════════════════════════════════════════════════════
UPDATE stg_facility_fees
SET documentation_fee = 10.00
WHERE documentation_fee = 75.00
    OR documentation_fee IS NULL;
-- ═══════════════════════════════════════════════════════════════
-- STEP 9: POPULATE DEFAULT VALUES FOR ALL EXISTING RECORDS
-- ═══════════════════════════════════════════════════════════════
UPDATE stg_facility_fees
SET terminal_in_out_per_cbm = COALESCE(terminal_in_out_per_cbm, 11.00),
    terminal_in_out_per_cwt = COALESCE(terminal_in_out_per_cwt, 1.38),
    terminal_in_out_min = COALESCE(terminal_in_out_min, 52.50),
    terminal_handling_per_cbm = COALESCE(terminal_handling_per_cbm, 6.00),
    terminal_handling_per_cwt = COALESCE(terminal_handling_per_cwt, 0.75),
    terminal_handling_min = COALESCE(terminal_handling_min, 60.00),
    terminal_handling_max = COALESCE(terminal_handling_max, 250.00),
    fsc_per_cbm = COALESCE(fsc_per_cbm, 3.00),
    fsc_per_cwt = COALESCE(fsc_per_cwt, 0.38),
    fsc_min = COALESCE(fsc_min, 20.00),
    labor_transport_per_cbm = COALESCE(labor_transport_per_cbm, 13.00),
    facility_fee = COALESCE(facility_fee, 125.00),
    documentation_fee = COALESCE(documentation_fee, 10.00)
WHERE 1 = 1;
-- ═══════════════════════════════════════════════════════════════
-- VERIFICATION QUERY - Run this to verify the update
-- ═══════════════════════════════════════════════════════════════
-- SELECT 
--   CODE, 
--   terminal_in_out_per_cbm,
--   terminal_in_out_min,
--   terminal_handling_min,
--   fsc_min,
--   labor_transport_per_cbm,
--   facility_fee,
--   documentation_fee
-- FROM stg_facility_fees 
-- LIMIT 10;