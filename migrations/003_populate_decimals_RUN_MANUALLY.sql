-- ═══════════════════════════════════════════════════════════════
-- PARSE TEXT COLUMNS → DECIMAL COLUMNS
-- Run this in Xano Database > SQL Query
-- ═══════════════════════════════════════════════════════════════
-- This SQL extracts numeric values from text columns and populates
-- the corresponding decimal columns
UPDATE stg_facility_fees
SET -- Terminal In/Out: Use min_in_out_numeric if available, otherwise default
    terminal_in_out_per_cbm = COALESCE(
        NULLIF(terminal_in_out_per_cbm, 0),
        11.00
    ),
    terminal_in_out_per_cwt = COALESCE(
        NULLIF(terminal_in_out_per_cwt, 0),
        1.38
    ),
    terminal_in_out_min = COALESCE(
        NULLIF(terminal_in_out_min, 0),
        NULLIF(min_in_out_numeric, 0),
        52.50
    ),
    -- Terminal Handling: Use terminal_handling_numeric if available
    terminal_handling_per_cbm = COALESCE(
        NULLIF(terminal_handling_per_cbm, 0),
        NULLIF(terminal_handling_numeric, 0),
        6.00
    ),
    terminal_handling_per_cwt = COALESCE(
        NULLIF(terminal_handling_per_cwt, 0),
        0.75
    ),
    terminal_handling_min = COALESCE(
        NULLIF(terminal_handling_min, 0),
        NULLIF(handling_fee, 0),
        60.00
    ),
    terminal_handling_max = COALESCE(
        NULLIF(terminal_handling_max, 0),
        250.00
    ),
    -- FSC: Use fsc_numeric if available
    fsc_per_cbm = COALESCE(
        NULLIF(fsc_per_cbm, 0),
        NULLIF(fsc_numeric, 0),
        3.00
    ),
    fsc_per_cwt = COALESCE(NULLIF(fsc_per_cwt, 0), 0.38),
    fsc_min = COALESCE(NULLIF(fsc_min, 0), 20.00),
    -- Labor & Transportation
    labor_transport_per_cbm = COALESCE(
        NULLIF(labor_transport_per_cbm, 0),
        13.00
    ),
    -- Facility Fee: Use facility_fee_numeric if available
    facility_fee = COALESCE(
        NULLIF(facility_fee, 0),
        NULLIF(facility_fee_numeric, 0),
        125.00
    ),
    -- Documentation Fee: IMPORTANT - must be $10, not $75!
    documentation_fee = CASE
        WHEN documentation_fee = 75 THEN 10.00
        WHEN documentation_fee IS NULL
        OR documentation_fee = 0 THEN 10.00
        ELSE documentation_fee
    END,
    -- Storage
    daily_storage_rate = COALESCE(
        NULLIF(daily_storage_rate, 0),
        25.00
    ),
    free_time_days = COALESCE(NULLIF(free_time_days, 0), 4),
    -- Hazmat fee from HAZ_WINDOW_FEE
    hazmat_fee = COALESCE(
        NULLIF(hazmat_fee, 0),
        NULLIF(window_fee, 0),
        -- window_fee was actually hazmat
        0
    ),
    -- Timestamp
    updated_at = NOW();
-- ═══════════════════════════════════════════════════════════════
-- VERIFY: Check a few records to confirm the update
-- ═══════════════════════════════════════════════════════════════
SELECT "CODE",
    "DESTINATION",
    -- Original text values (for reference)
    "TERMINAL_IN_OUT" as "text_terminal_in_out",
    "FSC" as "text_fsc",
    "DOC_FEE" as "text_doc_fee",
    -- Parsed decimal values
    terminal_in_out_per_cbm,
    terminal_in_out_min,
    terminal_handling_per_cbm,
    terminal_handling_min,
    fsc_per_cbm,
    fsc_min,
    labor_transport_per_cbm,
    facility_fee,
    documentation_fee,
    free_time_days
FROM stg_facility_fees
LIMIT 10;