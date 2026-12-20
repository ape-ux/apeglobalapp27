-- ═══════════════════════════════════════════════════════════════
-- PART 1: SCHEMA CHANGES (Xano AI CAN run this)
-- Run this first through Xano AI or Database > Schema
-- ═══════════════════════════════════════════════════════════════
-- Add Terminal In/Out columns
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_in_out_per_cbm DECIMAL DEFAULT 11.00;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_in_out_per_cwt DECIMAL DEFAULT 1.38;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_in_out_min DECIMAL DEFAULT 52.50;
-- Add Terminal Handling columns
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_handling_per_cbm DECIMAL DEFAULT 6.00;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_handling_per_cwt DECIMAL DEFAULT 0.75;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_handling_min DECIMAL DEFAULT 60.00;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS terminal_handling_max DECIMAL DEFAULT 250.00;
-- Add FSC columns
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS fsc_per_cbm DECIMAL DEFAULT 3.00;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS fsc_per_cwt DECIMAL DEFAULT 0.38;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS fsc_min DECIMAL DEFAULT 20.00;
-- Add Labor & Transportation column
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS labor_transport_per_cbm DECIMAL DEFAULT 13.00;
-- Add Fixed Fee columns
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS facility_fee DECIMAL DEFAULT 125.00;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS documentation_fee DECIMAL DEFAULT 10.00;
-- Add Special Fee columns
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS hazmat_fee DECIMAL DEFAULT 0;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS overweight_surcharge DECIMAL DEFAULT 0;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS oversize_surcharge DECIMAL DEFAULT 0;
-- Ensure storage columns exist
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS daily_storage_rate DECIMAL DEFAULT 25.00;
ALTER TABLE stg_facility_fees
ADD COLUMN IF NOT EXISTS free_time_days INTEGER DEFAULT 4;