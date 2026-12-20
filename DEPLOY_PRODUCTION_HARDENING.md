# 🚀 DEPLOY PRODUCTION HARDENING TO XANO

## Quick Deployment Guide

This guide walks you through deploying all production hardening changes to your Xano workspace.

---

## ✅ STEP 1: Create `stg_sync_run` Table

**Via Xano UI:**

1. Go to **Database** → **Add Table**
2. Name: `stg_sync_run`
3. Add the following fields:

| Field Name | Type | Nullable | Default | Description |
|------------|------|----------|---------|-------------|
| id | int | No | auto | Primary key |
| created_at | timestamp | No | now | Record creation |
| started_at | timestamp | No | - | Sync start time |
| finished_at | timestamp | Yes | null | Sync end time |
| status | text | No | - | RUNNING, SUCCESS, FAILED, PARTIAL |
| customer_code | text | No | - | STG customer code |
| triggered_by | text | No | - | SCHEDULED_TASK, MANUAL_API, ADMIN |
| containers_seen | int | No | 0 | Total from STG API |
| containers_synced | int | No | 0 | Successfully synced |
| containers_inserted | int | No | 0 | New containers |
| containers_updated | int | No | 0 | Updated containers |
| errors_count | int | No | 0 | Errors during sync |
| alerts_created | int | No | 0 | Alerts created |
| tasks_created | int | No | 0 | Tasks created |
| notifications_sent | int | No | 0 | Notifications sent |
| last_60_count | int | No | 0 | Candidate set size |
| risk_set_count | int | No | 0 | Risk set size |
| sync_set_count | int | No | 0 | Final sync set size |
| summary_json | json | Yes | null | Sync summary |
| error_details | json | Yes | null | Error details |

4. Add indexes:
   - `started_at` (DESC)
   - `status`
   - `customer_code`

---

## ✅ STEP 2: Update `stg_container_arrival` Table (ID 151)

**Add these fields via Xano UI:**

1. Go to **Database** → Find `stg_container_arrival` table → **Edit Schema**

2. Add new fields:

| Field Name | Type | Nullable | Description |
|------------|------|----------|-------------|
| arrival_sort_date | timestamp | Yes | Canonical arrival date (Function 180) |
| lifecycle_stage | text | Yes | Current lifecycle stage (Function 181) |
| effective_lfd | timestamp | Yes | Earliest LFD (min of pier/warehouse) |
| effective_days_until_lfd | int | Yes | Days until effective LFD |
| lfd_type | text | Yes | PIER, WAREHOUSE, or NONE |
| last_synced_at | timestamp | Yes | Last sync timestamp |

3. **IMPORTANT:** Change existing field `last_stg_sync` → rename to `last_synced_at` (or just add new field and remove old one)

4. **Update existing fields** - Change these from enum to text:
   - `lifecycle_stage` (was enum, now text)
   - `alert_status` (was enum, now text)

5. Add indexes:
   - `arrival_sort_date` (DESC)
   - `effective_lfd` (ASC)

---

## ✅ STEP 3: Update `stg_alert` Table (ID 150)

**Add composite indexes via Xano UI:**

1. Go to **Database** → Find `stg_alert` table → **Indexes**

2. Add composite index:
   - Type: btree
   - Fields: `stg_container_arrival_id` (ASC), `alert_type` (ASC), `is_active` (ASC)

3. **IMPORTANT:** Add new field `is_active` if it doesn't exist:
   - Type: bool
   - Default: true
   - Description: "Whether alert is currently active"

4. Update `alert_type` enum to include new values:
   - Add: `EFFECTIVE_LFD_WARNING`
   - Add: `EFFECTIVE_LFD_CRITICAL`
   - Add: `EFFECTIVE_LFD_OVERDUE`

5. Add new fields:
   - `lfd_date` (timestamp, nullable) - The LFD date
   - `lfd_type` (text, nullable) - PIER, WAREHOUSE, NONE
   - `days_remaining` (int, nullable) - Days until/past LFD

6. Add field `notification_sent` (bool, nullable, default false)
7. Add field `notified_at` (timestamp, nullable)

---

## ✅ STEP 4: Update `stg_task` Table (ID 189)

**No schema changes needed, but verify indexes:**

1. Go to **Database** → Find `stg_task` table → **Indexes**

2. Verify these composite indexes exist:
   - (`stg_container_arrival_id`, `task_type`, `status`)
   - (`status`, `priority`, `due_at`)

3. If missing, add them via Xano UI

---

## ✅ STEP 5: Update `stg_notification_log` Table (ID 190)

**Verify dedupe_key index:**

1. Go to **Database** → Find `stg_notification_log` table → **Indexes**

2. Verify `dedupe_key` has a **UNIQUE** index

3. Add new fields if missing:
   - `last_attempt_at` (timestamp, nullable)
   - `alert_type` (text, nullable)

---

## ✅ STEP 6: Deploy Function 130 (stg/sync_containers)

**Via Xano UI:**

1. Go to **Functions** → Find function ID 130 `stg/sync_containers`
2. **BACKUP CURRENT VERSION** (copy/paste to notepad)
3. Open file: `PRODUCTION_HARDENING_IMPLEMENTATION.md`
4. Copy the complete Function 130 XanoScript
5. Paste into Xano function editor
6. Click **Save**
7. **Test the function** with a manual run

---

## ✅ STEP 7: Deploy Function 132 (stg/monitor_lfd_and_create_alerts)

**Via Xano UI:**

1. Go to **Functions** → Find function ID 132 `stg/monitor_lfd_and_create_alerts`
2. **BACKUP CURRENT VERSION**
3. Copy the updated Function 132 from `PRODUCTION_HARDENING_IMPLEMENTATION.md`
4. Paste into Xano function editor
5. Click **Save**

---

## ✅ STEP 8: Deploy Function 172 (stg/upsert_task_from_container)

**Via Xano UI:**

1. Go to **Functions** → Find function ID 172 `stg/upsert_task_from_container`
2. **BACKUP CURRENT VERSION**
3. Copy the updated Function 172 from `PRODUCTION_HARDENING_IMPLEMENTATION.md`
4. Paste into Xano function editor
5. Click **Save**

---

## ✅ STEP 9: Deploy Function 173 (notifications/send_lfd_alert)

**Via Xano UI:**

1. Go to **Functions** → Find function ID 173 `notifications/send_lfd_alert`
2. **BACKUP CURRENT VERSION**
3. Copy the updated Function 173 from `PRODUCTION_HARDENING_IMPLEMENTATION.md`
4. Paste into Xano function editor
5. Click **Save**

---

## ✅ STEP 10: Verify Helper Functions Exist

**Verify these functions are deployed (created earlier):**

1. Function 180: `stg/calculate_arrival_sort_date`
2. Function 181: `stg/calculate_lifecycle_stage`
3. Function 182: `stg/calculate_effective_lfd`

**If any are missing, deploy them from your previous work.**

---

## ✅ STEP 11: Test End-to-End

**Test the complete workflow:**

1. **Manual Sync Test:**
   ```
   Go to Functions → stg/sync_containers (130)
   Click "Run Function"
   Parameters:
   {
     "customer_code": "EINSTEIN",
     "limit": 60,
     "force_refresh": true,
     "triggered_by": "MANUAL_API"
   }
   ```

2. **Check Results:**
   - Query `stg_sync_run` table - should have new record with status "SUCCESS"
   - Query `stg_container_arrival` - check `arrival_sort_date`, `lifecycle_stage`, `effective_lfd` are populated
   - Query `stg_alert` - check for new alerts with `alert_type` = "EFFECTIVE_LFD_*"
   - Query `stg_task` - check for auto-created tasks
   - Query `stg_notification_log` - check for notification logs

3. **Verify No Duplicates:**
   - Run the sync function **twice** in a row
   - Check `stg_alert` table - should NOT have duplicate alerts for same container
   - Check `stg_task` table - should NOT have duplicate open tasks
   - Check `stg_notification_log` - should NOT send duplicate notifications

4. **Check Audit Trail:**
   - Query `stg_sync_run` and verify:
     - `containers_seen` > 0
     - `sync_set_count` = (last_60_count + risk_set_count with deduplication)
     - `summary_json` contains meaningful data
     - `status` = "SUCCESS"

---

## ✅ STEP 12: Update Scheduled Task

**Update Task ID 2 (stg_lfd_monitor_einstein):**

1. Go to **Tasks** → Find task ID 2
2. Verify it's calling the updated `stg/sync_containers` function
3. Verify schedule: Every 4 hours
4. **Enable the task** if it's disabled

---

## 🎯 POST-DEPLOYMENT CHECKLIST

- [ ] `stg_sync_run` table created with all fields
- [ ] `stg_container_arrival` updated with new fields
- [ ] `stg_container_arrival` has indexes on `arrival_sort_date` and `effective_lfd`
- [ ] `stg_alert` has `is_active`, `notification_sent`, and new alert types
- [ ] `stg_alert` has composite index on (container_id, alert_type, is_active)
- [ ] `stg_task` has composite indexes
- [ ] `stg_notification_log` has unique index on `dedupe_key`
- [ ] Function 130 deployed and tested
- [ ] Function 132 deployed
- [ ] Function 172 deployed
- [ ] Function 173 deployed
- [ ] Functions 180, 181, 182 exist
- [ ] Manual sync test passed
- [ ] No duplicate alerts created
- [ ] No duplicate tasks created
- [ ] Audit trail working (stg_sync_run populated)
- [ ] Scheduled task enabled

---

## 🚨 ROLLBACK PLAN

If something goes wrong:

1. **Function rollback:**
   - Restore backed-up versions of functions 130, 132, 172, 173

2. **Table schema rollback:**
   - Remove new fields from `stg_container_arrival` (but keep data)
   - Remove new indexes

3. **Data cleanup:**
   - Truncate `stg_sync_run` if needed
   - Review `stg_alert` for any malformed records

---

## ✅ SUCCESS METRICS

After 24 hours of running in production:

- **Sync runs:** Check `stg_sync_run` table for 6+ successful runs (every 4 hours)
- **Container coverage:** Verify `sync_set_count` >= `last_60_count` (risk-set union working)
- **Alert uniqueness:** No duplicate active alerts per container
- **Task management:** Open tasks auto-closed when containers outgated
- **Notification dedupe:** No duplicate notifications on same day
- **Error rate:** `errors_count` / `containers_seen` < 5%

---

## 📊 MONITORING QUERIES

**Check sync health:**
```sql
SELECT * FROM stg_sync_run
ORDER BY started_at DESC
LIMIT 10
```

**Check alert distribution:**
```sql
SELECT alert_status, COUNT(*) as count
FROM stg_container_arrival
WHERE is_active = true
GROUP BY alert_status
```

**Check effective LFD urgency:**
```sql
SELECT
  lfd_type,
  alert_status,
  COUNT(*) as containers
FROM stg_container_arrival
WHERE effective_lfd IS NOT NULL
GROUP BY lfd_type, alert_status
ORDER BY alert_status, lfd_type
```

**Find risk-set containers:**
```sql
SELECT container_number, alert_status, effective_days_until_lfd, lifecycle_stage
FROM stg_container_arrival
WHERE alert_status IN ('WARNING', 'CRITICAL', 'OVERDUE')
ORDER BY effective_days_until_lfd ASC
LIMIT 20
```

---

**STATUS:** Ready for production deployment! 🚀

**ESTIMATED TIME:** 30-45 minutes for complete deployment and testing.
