-- ═══════════════════════════════════════════════════════════════
-- PART 2: DATA UPDATES (Run MANUALLY in Database > SQL Query)
-- Xano AI CANNOT run this - you must do it manually!
-- ═══════════════════════════════════════════════════════════════
-- Step 1: Fix documentation_fee from $75 to $10 for existing records
UPDATE stg_facility_fees
SET documentation_fee = 10.00
WHERE documentation_fee = 75.00
    OR documentation_fee IS NULL;
-- Step 2: Populate default values for all new columns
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
    documentation_fee = COALESCE(documentation_fee, 10.00);
-- Step 3: Insert/Update LAX record with correct rates
INSERT INTO stg_facility_fees (
        "CODE",
        terminal_in_out_per_cbm,
        terminal_in_out_per_cwt,
        terminal_in_out_min,
        terminal_handling_per_cbm,
        terminal_handling_per_cwt,
        terminal_handling_min,
        terminal_handling_max,
        fsc_per_cbm,
        fsc_per_cwt,
        fsc_min,
        labor_transport_per_cbm,
        facility_fee,
        documentation_fee,
        daily_storage_rate,
        free_time_days
    )
VALUES (
        'LAX',
        11.00,
        1.38,
        52.50,
        6.00,
        0.75,
        60.00,
        250.00,
        3.00,
        0.38,
        20.00,
        13.00,
        125.00,
        10.00,
        25.00,
        4
    ) ON CONFLICT ("CODE") DO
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
-- Step 4: Verify the fix worked
SELECT "CODE",
    terminal_in_out_per_cbm,
    terminal_in_out_min,
    terminal_handling_min,
    fsc_min,
    labor_transport_per_cbm,
    facility_fee,
    documentation_fee
FROM stg_facility_fees
WHERE "CODE" = 'LAX';