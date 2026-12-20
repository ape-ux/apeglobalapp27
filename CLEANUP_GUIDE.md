# Xano Workspace Cleanup Guide

**Date**: 2026-01-17
**Workspace**: Freight Flow Ai (ID: 1)
**Purpose**: Remove unnecessary/duplicate functions and alerts to avoid confusion

---

## Overview

After implementing the new CFS Tracking system with centralized APIs and helper functions, we need to clean up legacy/duplicate code that could cause confusion.

---

## Items to Review for Cleanup

### 1. Duplicate/Legacy Tables

#### Keep (Core Tables)
✅ `stg_container_arrival` - Main container tracking
✅ `stg_container_event` - NEW - Event audit log
✅ `stg_task` - NEW - Task queue
✅ `stg_milestone_event` - Milestone tracking
✅ `stg_alert` - Alert system
✅ `stg_notification_log` - NEW - Notification dedupe
✅ `stg_location` - CFS locations
✅ `stg_facility_fees` - Fee calculations

#### Review for Removal
⚠️ `container_track` (table 24) - Duplicate of `stg_container_arrival`?
⚠️ `lfd_alert` (table 25) - Duplicate of `stg_alert`?
⚠️ `house_bill_number` (table 27) - Shipment level tracking (decide if needed)

**Action**: Compare schemas and determine if these are duplicates or serve different purposes.

---

### 2. Duplicate/Legacy Functions

#### Functions to KEEP (New/Updated)

**STG Functions** (`functions/stg/`):
✅ `calculate_free_time_status.xs` - LFD calculator
✅ `generate_stg_alerts.xs` - Alert generator
✅ `process_container_lifecycle.xs` - Lifecycle processor
✅ **NEW** `get_container_detail.xs` - STG API wrapper
✅ **NEW** `list_containers_from_stg.xs` - STG API wrapper
✅ **NEW** `upsert_task_from_container.xs` - Task automation

#### Functions to REVIEW

**Geocoding Functions** (may be unrelated to CFS tracking):
- `functions/stg/46_geocode_all_stg_locations.xs`
- `functions/stg/47_geocode_stg_table.xs`
- `functions/stg/47_process_geocoding_batch.xs`
- `functions/stg/48_geocode_all_stg_tables.xs`

**Action**: If these are only for one-time setup of `stg_location` lat/lng, archive or move to a `setup/` folder.

**Top-Level Functions**:
- `functions/14_update_stg_location_latlng.xs`

**Action**: Same as above - if one-time setup, move to archive.

---

### 3. Duplicate/Legacy Tasks

#### Tasks to KEEP
✅ **NEW** `sync_stg_containers_v2.xs` - Upgraded sync with event logging + tasks

#### Tasks to DEPRECATE/REMOVE
⚠️ `tasks/sync_stg_containers.xs` - **OLD VERSION** (missing event logging, task creation)
⚠️ `tasks/2_stg_lfd_monitor_einstein.xs` - Check if duplicate functionality

**Recommended Action**:
1. Test `sync_stg_containers_v2.xs` thoroughly
2. Once verified, **delete** `sync_stg_containers.xs` (old version)
3. Rename `sync_stg_containers_v2.xs` → `sync_stg_containers.xs` (replace old)

---

### 4. API Groups to Review

#### API Groups to KEEP
✅ **NEW** `cfs_dashboard` - Clean frontend API layer (5 endpoints)
✅ `stg_availabilty` - External STG API integration
✅ `stg_guarantee_api_group` - STG business logic
✅ `stg_usa_api_calls` - STG API wrappers

#### API Groups to REVIEW
⚠️ `stg_operations` - Has only `track_single_POST.xs` (very basic)
  - **Action**: Compare with new `cfs_dashboard/container_detail_GET.xs`
  - If `track_single_POST` is legacy, deprecate it
  - If it's used by external systems, keep but document

⚠️ `stg_arrival_tracking_api_group` - Unknown contents (need to check)
  - **Action**: List endpoints and compare with new `cfs_dashboard` API

⚠️ `stgusa` - Legacy API group?
  - **Action**: Check if still used

---

## Cleanup Steps (Recommended Order)

### Phase 1: Deploy New Code (Priority)

1. **Create new tables in Xano**:
   ```
   - stg_container_event
   - stg_task
   - stg_notification_log
   ```

2. **Create new functions**:
   ```
   - stg/get_container_detail
   - stg/list_containers_from_stg
   - stg/upsert_task_from_container
   ```

3. **Create new API group** `cfs_dashboard`:
   ```
   - GET /cfs/containers
   - GET /cfs/containers/:container_number
   - POST /cfs/containers/:container_number/refresh
   - GET /cfs/tasks
   - PATCH /cfs/tasks/:task_id
   ```

4. **Deploy upgraded task** `sync_stg_containers_v2.xs`

5. **Test everything** before cleanup

---

### Phase 2: Deprecate Old Code (After Testing)

**After confirming Phase 1 works:**

1. **Disable old sync task**:
   - Pause/delete schedule for `sync_stg_containers.xs` (old)
   - Keep file for reference for 1 week

2. **Mark legacy APIs** (don't delete yet):
   - Add `[DEPRECATED]` prefix to API names
   - Update descriptions with deprecation notice
   - Monitor usage logs

3. **Archive one-time setup functions**:
   - Move geocoding functions to `functions/archive/` or `functions/setup/`

---

### Phase 3: Final Cleanup (After 1-2 Weeks)

1. **Delete confirmed duplicates**:
   - Remove old `sync_stg_containers.xs` (if v2 is stable)
   - Remove deprecated APIs (if no usage)
   - Remove duplicate tables (after data migration if needed)

2. **Rename v2 → production**:
   - `sync_stg_containers_v2.xs` → `sync_stg_containers.xs`

---

## Cleanup Checklist

### Before Cleanup
- [ ] Phase 1 deployed and tested
- [ ] New sync task runs successfully (at least 3 cycles)
- [ ] Dashboard APIs return correct data
- [ ] Tasks are auto-created correctly
- [ ] Events are logged properly
- [ ] Notifications work (if implemented)

### Safe to Remove
- [ ] `sync_stg_containers.xs` (old version) - AFTER v2 is stable
- [ ] Duplicate tables (ONLY after schema comparison + data migration)
- [ ] Legacy API endpoints (ONLY after usage analysis shows zero traffic)
- [ ] One-time setup functions (move to archive, don't delete)

### Keep/Archive (Don't Delete)
- ✅ All geocoding functions (archive in `functions/setup/` folder)
- ✅ `stg_lfd_monitor_einstein.xs` task (verify not duplicate first)
- ✅ Any API used by external systems (mark deprecated but keep)

---

## Detailed Cleanup Actions

### Action 1: Compare `container_track` vs `stg_container_arrival`

**Query both schemas**:
```
Use Xano MCP: getTable for both tables
Compare field names and types
```

**Decision**:
- If **identical** → migrate data from `container_track` to `stg_container_arrival`, then delete `container_track`
- If **different purposes** → keep both but document the difference

---

### Action 2: Compare `lfd_alert` vs `stg_alert`

**Query both schemas**:
- Check if `lfd_alert` is a subset of `stg_alert`
- Check if any data exists in `lfd_alert` that's not in `stg_alert`

**Decision**:
- If `lfd_alert` is legacy → migrate data to `stg_alert`, delete `lfd_alert`
- If `lfd_alert` has different structure → decide which to keep as primary

---

### Action 3: Audit API Usage

**For each API group** (`stg_operations`, `stg_arrival_tracking_api_group`, `stgusa`):

1. Check Xano audit logs/request history
2. Identify if any external systems call these APIs
3. If no usage in 30 days → mark for deprecation
4. If usage exists → compare with new `cfs_dashboard` API:
   - Can new API replace old API?
   - Update external systems to use new API
   - Deprecate old API after migration

---

### Action 4: Archive Geocoding Functions

**Create archive folder**:
```
mkdir functions/archive
mkdir functions/setup
```

**Move files**:
```
mv functions/stg/46_geocode_all_stg_locations.xs functions/setup/
mv functions/stg/47_geocode_stg_table.xs functions/setup/
mv functions/stg/47_process_geocoding_batch.xs functions/setup/
mv functions/stg/48_geocode_all_stg_tables.xs functions/setup/
mv functions/14_update_stg_location_latlng.xs functions/setup/
```

**Why**: Keep for reference but separate from active business logic.

---

## Quick Reference: What to Delete vs. Keep

### ✅ KEEP (Core System)

**Tables**:
- stg_container_arrival
- stg_container_event (NEW)
- stg_task (NEW)
- stg_milestone_event
- stg_alert
- stg_notification_log (NEW)
- stg_location
- stg_facility_fees

**Functions**:
- stg/calculate_free_time_status
- stg/generate_stg_alerts
- stg/process_container_lifecycle
- stg/get_container_detail (NEW)
- stg/list_containers_from_stg (NEW)
- stg/upsert_task_from_container (NEW)

**Tasks**:
- sync_stg_containers_v2 (NEW - will become primary)

**API Groups**:
- cfs_dashboard (NEW - primary frontend API)
- stg_availabilty (STG integration)
- stg_guarantee_api_group (business logic)

---

### ⚠️ REVIEW (Potential Duplicates)

**Tables**:
- container_track (compare with stg_container_arrival)
- lfd_alert (compare with stg_alert)
- house_bill_number (decide if needed)

**Tasks**:
- sync_stg_containers (OLD - delete after v2 is stable)
- 2_stg_lfd_monitor_einstein (check if duplicate)

**API Groups**:
- stg_operations (basic tracking - may be legacy)
- stg_arrival_tracking_api_group (unknown - need to check)
- stgusa (possibly legacy)

**Functions** (Move to Archive):
- Geocoding functions (one-time setup)

---

### ❌ SAFE TO DELETE (After Verification)

**After 1-2 weeks of testing**:
1. `sync_stg_containers.xs` (old sync task)
2. Any confirmed duplicate tables (after data migration)
3. Any deprecated APIs with zero usage
4. Any test/debug functions no longer needed

---

## Implementation Timeline

### Week 1: Deploy + Test
- Deploy all new tables, functions, APIs, tasks
- Monitor sync task runs (every 4 hours)
- Verify dashboard API endpoints work
- Check task automation
- Test event logging

### Week 2: Deprecate
- Mark old sync task as deprecated (don't delete)
- Add deprecation notices to duplicate APIs
- Archive setup/geocoding functions
- Monitor for any issues

### Week 3: Cleanup
- Delete old sync task (if v2 is stable)
- Remove deprecated APIs (if no usage)
- Clean up duplicate tables (if confirmed)
- Rename v2 files to production names

---

## Deployment Commands

### Using Xano MCP Tools

**1. Create Tables**:
```
Use: mcp__xano__addTable for each new table
Files: tables/stg_container_event.xs, stg_task.xs, stg_notification_log.xs
```

**2. Create Functions**:
```
Use: mcp__xano__createFunction
Files: functions/stg/*.xs (new files)
```

**3. Create APIs**:
```
Use: mcp__xano__createApiGroup for cfs_dashboard
Use: mcp__xano__createAPI for each endpoint
Files: apis/cfs_dashboard/*.xs
```

**4. Create Task**:
```
Use: mcp__xano__createTask
File: tasks/sync_stg_containers_v2.xs
```

**5. Update Existing Functions**:
```
Use: mcp__xano__updateFunction
Files: Any modified existing functions
```

---

## Questions to Answer Before Cleanup

1. **Is `container_track` table used anywhere?**
   - Check all functions/APIs for references
   - Query data: does it have records?

2. **Is `lfd_alert` table used anywhere?**
   - Same as above

3. **Which external systems (if any) call the old APIs?**
   - Check API logs
   - Check for webhooks/integrations

4. **Are geocoding functions needed regularly or one-time?**
   - If one-time → archive
   - If regular → keep but organize better

5. **Is there any data in old tables that needs migration?**
   - Before deleting, export data
   - Migrate to new tables if needed

---

## Contact Points for Testing

**After deployment, test these flows**:

1. **Sync Flow**:
   - Trigger `sync_stg_containers_v2` manually or wait for schedule
   - Verify containers appear in `stg_container_arrival`
   - Verify events in `stg_container_event`
   - Verify tasks in `stg_task`

2. **Dashboard API Flow**:
   - Call `GET /cfs/containers?status=CRITICAL`
   - Call `GET /cfs/containers/CONTAINERXYZ`
   - Call `POST /cfs/containers/CONTAINERXYZ/refresh`
   - Call `GET /cfs/tasks?status=OPEN&priority_min=4`
   - Call `PATCH /cfs/tasks/123` (update a task)

3. **Task Automation Flow**:
   - Find a container with CRITICAL status
   - Verify a task was auto-created
   - Update task to DONE
   - Verify event was logged

---

## Summary

**Goal**: Clean, organized Xano workspace with:
- Clear separation between active vs. archived code
- No duplicate tables/functions/APIs
- Well-documented deprecations
- Easy maintenance going forward

**Approach**: Deploy → Test → Deprecate → Clean
**Timeline**: 3 weeks (conservative, safe)
**Priority**: Don't break anything! Test thoroughly before deleting.

---

**Ready to proceed?** Let me know which cleanup actions you'd like to tackle first!
