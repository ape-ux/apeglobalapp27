-- LAX Sample Data for STG Facility Fees
-- Use this to insert/update LAX with correct rates
-- Reference: Official STG Rate Sheet
-- ═══════════════════════════════════════════════════════════════
-- OPTION 1: INSERT NEW RECORD (if LAX doesn't exist)
-- ═══════════════════════════════════════════════════════════════
INSERT INTO stg_facility_fees (
        CODE,
        facility_name,
        port,
        city,
        state,
        -- Terminal In/Out (Devanning)
        terminal_in_out_per_cbm,
        terminal_in_out_per_cwt,
        terminal_in_out_min,
        -- Terminal Handling (Forklift)
        terminal_handling_per_cbm,
        terminal_handling_per_cwt,
        terminal_handling_min,
        terminal_handling_max,
        -- FSC
        fsc_per_cbm,
        fsc_per_cwt,
        fsc_min,
        -- Labor & Transportation
        labor_transport_per_cbm,
        -- Fixed Fees
        facility_fee,
        documentation_fee,
        -- Storage
        daily_storage_rate,
        free_time_days,
        -- Special
        drayage_fee,
        exam_fee,
        chassis_fee,
        hazmat_fee
    )
VALUES (
        'LAX',
        'Los Angeles Container Freight Station',
        'LAX',
        'Los Angeles',
        'CA',
        -- Terminal In/Out: $11/CBM or $1.38/CWT, MIN $52.50
        11.00,
        -- per CBM
        1.38,
        -- per CWT
        52.50,
        -- minimum
        -- Terminal Handling: $6/CBM or $0.75/CWT, MIN $60, MAX $250
        6.00,
        -- per CBM
        0.75,
        -- per CWT
        60.00,
        -- minimum
        250.00,
        -- maximum cap
        -- FSC: $3/CBM or $0.38/CWT, MIN $20
        3.00,
        -- per CBM
        0.38,
        -- per CWT
        20.00,
        -- minimum
        -- Labor & Transportation: $13/CBM
        13.00,
        -- Fixed Fees
        125.00,
        -- Facility Fee
        10.00,
        -- Documentation Fee (NOT $75!)
        -- Storage
        25.00,
        -- Daily rate
        4,
        -- Free days
        -- Special (usually 0)
        0,
        -- Drayage
        0,
        -- Exam
        0,
        -- Chassis
        0 -- Hazmat
    ) ON CONFLICT (CODE) DO
UPDATE
SET terminal_in_out_per_cbm = EXCLUDED.terminal_in_out_per_cbm,
    terminal_in_out_per_cwt = EXCLUDED.terminal_in_out_per_cwt,
    terminal_in_out_min = EXCLUDED.terminal_in_out_min,
    terminal_handling_per_cbm = EXCLUDED.terminal_handling_per_cbm,
    terminal_handling_per_cwt = EXCLUDED.terminal_handling_per_cwt,
    terminal_handling_min = EXCLUDED.terminal_handling_min,
    terminal_handling_max = EXCLUDED.terminal_handling_max,
    fsc_per_cbm = EXCLUDED.fsc_per_cbm,
    fsc_per_cwt = EXCLUDED.fsc_per_cwt,
    fsc_min = EXCLUDED.fsc_min,
    labor_transport_per_cbm = EXCLUDED.labor_transport_per_cbm,
    facility_fee = EXCLUDED.facility_fee,
    documentation_fee = EXCLUDED.documentation_fee,
    daily_storage_rate = EXCLUDED.daily_storage_rate,
    free_time_days = EXCLUDED.free_time_days;
-- ═══════════════════════════════════════════════════════════════
-- VERIFICATION: Test calculation for LAX (5.5 CBM, 1200 KG)
-- ═══════════════════════════════════════════════════════════════
-- Weight conversions:
--   1200 KG = 2645.54 lbs
--   CWT = 26.46 (hundred-weight)
--
-- Fee calculations:
--   1. Terminal In/Out:
--      - By CBM: 5.5 * $11.00 = $60.50
--      - By CWT: 26.46 * $1.38 = $36.51
--      - Greater of above: $60.50
--      - vs Minimum $52.50: $60.50 ✓
--
--   2. Terminal Handling:
--      - By CBM: 5.5 * $6.00 = $33.00
--      - By CWT: 26.46 * $0.75 = $19.85
--      - Greater of above: $33.00
--      - vs Minimum $60.00: $60.00 ✓ (min applies)
--
--   3. FSC:
--      - By CBM: 5.5 * $3.00 = $16.50
--      - By CWT: 26.46 * $0.38 = $10.05
--      - Greater of above: $16.50
--      - vs Minimum $20.00: $20.00 ✓ (min applies)
--
--   4. Labor & Transportation:
--      - 5.5 * $13.00 = $71.50 ✓
--
--   5. Facility Fee: $125.00 ✓
--
--   6. Documentation Fee: $10.00 ✓
--
-- TOTAL: $60.50 + $60.00 + $20.00 + $71.50 + $125.00 + $10.00 = $347.00 ✓
-- 
-- OLD WRONG TOTAL: $260.00
-- DIFFERENCE FIXED: $87.00 (25%)