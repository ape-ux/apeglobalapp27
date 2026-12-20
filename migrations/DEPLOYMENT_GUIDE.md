# STG Terminal Fees Fix - Deployment Guide

## 📋 Summary

**Issue:** STG terminal fees were underquoted by $87/shipment (25%)
**Root Cause:** Missing fee components (Terminal In/Out, FSC, Labor & Transportation)
**Solution:** Updated database schema and calculation function

---

## 🔧 Files Created

| File | Purpose |
|------|---------|
| `tables/79_stg_facility_fees.xs` | New table schema with all fee columns |
| `functions/door_delivery/34_calculate_stg_terminal_fees_v2.xs` | Fixed calculation function |
| `migrations/001_fix_stg_facility_fees.sql` | SQL to add missing columns |
| `migrations/002_lax_sample_data.sql` | LAX sample data for testing |

---

## 🚀 Deployment Steps

### Step 1: Run Database Migration

1. Go to **Xano Dashboard** → **Database** → **SQL Query**
2. Copy and paste contents of `migrations/001_fix_stg_facility_fees.sql`
3. Execute the query
4. Verify no errors

### Step 2: Add LAX Sample Data (for testing)

1. Go to **Xano Dashboard** → **Database** → **SQL Query**
2. Copy and paste contents of `migrations/002_lax_sample_data.sql`
3. Execute the query

### Step 3: Create/Update Function

1. Go to **Xano Dashboard** → **API** → **door_delivery** group
2. Create new function or update existing:
   - Copy contents of `functions/door_delivery/34_calculate_stg_terminal_fees_v2.xs`
   - Paste into Xano function editor

### Step 4: Test the Fix

**Test Input (LAX, 5.5 CBM, 1200 KG):**
```json
{
  "port": "LAX",
  "cbm": 5.5,
  "weight_kg": 1200,
  "estimated_storage_days": 3
}
```

**Expected Output:**
```json
{
  "terminal_in_out": 60.50,
  "terminal_handling": 60.00,
  "fsc": 20.00,
  "labor_transport": 71.50,
  "facility_fee": 125.00,
  "documentation_fee": 10.00,
  "storage_fee": 0,
  "total_terminal_fees": 347.00
}
```

### Step 5: Update Calling APIs

Update any APIs that call the old function to use the new v2:
- `door_delivery/calculate_stg_terminal_fees` → `door_delivery/calculate_stg_terminal_fees_v2`

Or replace the original function body with the v2 code.

---

## ✅ Verification Checklist

- [ ] Database migration executed successfully
- [ ] All 87 facilities have new columns populated
- [ ] LAX test returns $347.00 (not $260)
- [ ] Documentation fee shows $10 (not $75)
- [ ] Terminal In/Out fee is calculated
- [ ] FSC fee is calculated
- [ ] Labor & Transportation fee is calculated
- [ ] Quote APIs return corrected totals

---

## 📊 Fee Comparison

| Component | OLD (Wrong) | NEW (Correct) |
|-----------|-------------|---------------|
| Terminal In/Out | ❌ $0 | ✅ $60.50 |
| Terminal Handling | ✅ $60 | ✅ $60.00 |
| FSC | ❌ $0 | ✅ $20.00 |
| Labor & Transport | ❌ $0 | ✅ $71.50 |
| Facility Fee | ❌ $125 (as "window") | ✅ $125.00 |
| Documentation | ❌ $75 | ✅ $10.00 |
| **TOTAL** | **$260.00** | **$347.00** |
| **Difference** | | **+$87.00** |

---

## ⚠️ Important Notes

1. **Backwards Compatibility:** The v2 function uses the same database table but reads new columns. Old records will use default values.

2. **Documentation Fee:** Changed from $75 to $10 per official STG rate sheet.

3. **Window Fee:** This doesn't exist - it was incorrectly named. The correct term is "Facility Fee" ($125).

4. **W/M Calculation:** Each fee uses "greater of CBM-based or CWT-based" calculation, then applies minimum (and maximum for handling).

---

## 🔄 Rollback Plan

If issues occur, revert to the original function:
```
functions/door_delivery/34_calculate_stg_terminal_fees.xs
```

The database columns won't cause issues if the old function is used (they're simply ignored).
