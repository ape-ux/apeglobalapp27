# STG Container Tracking - Quick Start Guide

## Overview
This system automatically tracks STG containers from arrival through dispatch, monitoring free time and generating alerts for your dispatch team.

## Files Created

### Database Tables (3)
1. **stg_container_arrival.xs** - Main container tracking table
2. **stg_milestone_event.xs** - Container milestone history
3. **stg_alert.xs** - Alert management system

### Functions (3)
1. **functions/stg/calculate_free_time_status.xs** - Calculate LFD status
2. **functions/stg/process_container_lifecycle.xs** - Track lifecycle stages
3. **functions/stg/generate_stg_alerts.xs** - Generate/update alerts

### Scheduled Task (1)
1. **tasks/sync_stg_containers.xs** - Sync containers every 4 hours

### API Endpoints (5)
1. **get_active_containers_GET.xs** - List containers with filters
2. **get_alerts_GET.xs** - Get active alerts
3. **get_container_details_GET.xs** - Detailed container info
4. **acknowledge_alert_POST.xs** - Mark alerts as acknowledged
5. **get_dashboard_summary_GET.xs** - Dashboard statistics

## Deployment Steps

### 1. Push Database Tables
```bash
# Push all tables to Xano (use Xano CLI or MCP tools)
# Tables will be created in your Xano workspace
```

**Verify:**
- Check that `stg_location` table has `free_time_days` populated (usually 5)
- Ensure `is_active = true` for locations you want to track

### 2. Deploy Functions
Functions will be automatically available once pushed to Xano.

**Test manually:**
```javascript
// Test calculate_free_time_status
{
  "lfd_date": "2026-01-15",
  "reference_date": "2026-01-10"
}
// Should return: 5 days remaining, status "OK"
```

### 3. Deploy Scheduled Task
The task will run automatically every 4 hours starting from the configured start date.

**Manual trigger:**
You can manually run the task from Xano dashboard under "Scheduled Tasks"

### 4. Deploy API Endpoints
All endpoints will be available at:
```
https://app.apeglobal.io/api:5e9BgwVw/stg_arrival_tracking_api_group/{endpoint}
```

## API Usage Examples

### Get Dashboard Summary
```bash
GET /get_dashboard_summary

Response:
{
  "overview": {
    "total_active_containers": 342,
    "recent_arrivals_7_days": 45,
    "expiring_in_3_days": 23
  },
  "by_alert_status": {
    "overdue": 8,
    "critical": 15,
    "warning": 42,
    "ok": 277
  },
  "active_alerts": {
    "urgent": 8,
    "critical": 23,
    "warning": 56
  }
}
```

### Get Containers Expiring Soon
```bash
GET /get_active_containers?alert_status=CRITICAL&sort_by=days_until_warehouse_lfd&sort_order=asc

Returns containers with LFD in 0-2 days, sorted by urgency
```

### Get Critical Alerts
```bash
GET /get_alerts?severity=CRITICAL&status=ACTIVE

Returns all active critical alerts
```

### Get Container Details
```bash
GET /get_container_details?container_number=KKFU9124680

Response:
{
  "container": { ... },
  "warehouse_lfd_status": {
    "days_remaining": 2,
    "status": "WARNING",
    "message": "2 days until LFD"
  },
  "alerts": [...],
  "milestones": [...]
}
```

### Acknowledge Alert
```bash
POST /acknowledge_alert
Body:
{
  "alert_id": 123,
  "note": "Scheduled pickup for tomorrow 2PM",
  "user_id": 456
}
```

## Alert Status Reference

### Severity Levels
- **URGENT** - LFD exceeded (past due)
- **CRITICAL** - 0-2 days until LFD
- **WARNING** - 3 days until LFD
- **INFO** - Informational only

### Alert Types
- **WAREHOUSE_LFD_OVERDUE** - Warehouse free time exceeded
- **WAREHOUSE_LFD_CRITICAL** - 0-2 days until warehouse LFD
- **WAREHOUSE_LFD_WARNING** - 3 days until warehouse LFD
- **PIER_LFD_OVERDUE** - Pier free time exceeded
- **PIER_LFD_CRITICAL** - 0-2 days until pier LFD
- **PIER_LFD_WARNING** - 3 days until pier LFD
- **STUCK_IN_STAGE** - Container hasn't progressed in expected timeframe
- **CUSTOMS_HOLD** - Customs clearance pending
- **FREIGHT_HOLD** - Freight release pending

## Lifecycle Stages

1. **EN_ROUTE** - Vessel en route to port
2. **ARRIVED_PORT** - Vessel arrived (ATA recorded)
3. **DISCHARGED** - Container discharged from vessel
4. **AT_PIER** - Available at terminal
5. **AT_CFS** - Available at STG warehouse
6. **STRIPPED** - Container unloaded
7. **AVAILABLE_PICKUP** - Ready for dispatch
8. **DISPATCHED** - Loaded for delivery

## Common Queries

### Find Overdue Containers
```sql
SELECT container_number, cfs_code, days_until_warehouse_lfd
FROM stg_container_arrival
WHERE alert_status = 'OVERDUE'
  AND is_active = true
ORDER BY days_until_warehouse_lfd ASC
```

### Containers at Specific CFS
```sql
SELECT container_number, lifecycle_stage, alert_status
FROM stg_container_arrival
WHERE cfs_code = 'ALB'
  AND is_active = true
ORDER BY alert_status DESC
```

### Containers Stuck in Stage
```sql
SELECT container_number, lifecycle_stage, days_in_current_stage
FROM stg_container_arrival
WHERE days_in_current_stage > 7
  AND lifecycle_stage != 'DISPATCHED'
  AND is_active = true
ORDER BY days_in_current_stage DESC
```

## Monitoring Checklist

### Daily
- [ ] Check dashboard summary for URGENT/CRITICAL counts
- [ ] Review containers expiring in next 3 days
- [ ] Verify sync task is running (check sync_status table)

### Weekly
- [ ] Review average time in each lifecycle stage
- [ ] Check alert acknowledgment rates
- [ ] Identify stuck containers

### Monthly
- [ ] Run cleanup for containers > 60 days old
- [ ] Review demurrage/storage charges
- [ ] Analyze CFS performance metrics

## Troubleshooting

### No containers appearing
**Check:**
1. Sync task is enabled and running
2. STG_API_KEY environment variable is set
3. stg_location table has active locations
4. Check sync_status table for errors

### Incorrect LFD calculations
**Check:**
1. stg_location.free_time_days is populated
2. available_at_cfs date is accurate
3. Timezone settings in Xano

### Alerts not generating
**Check:**
1. generate_stg_alerts function is being called
2. Containers have lcl_free_time_expires populated
3. Alert severity thresholds in function

## Integration with Dispatch Tool

### Option 1: Webhook (Recommended)
Configure webhook URL in environment:
```
DISPATCH_TOOL_WEBHOOK_URL=https://your-dispatch-tool.com/webhook
DISPATCH_API_KEY=your_auth_token
```

System will automatically send critical alerts to your dispatch tool.

### Option 2: Polling
Configure your dispatch tool to poll every 15 minutes:
```
GET /get_alerts?severity=CRITICAL&status=ACTIVE
```

### Option 3: Direct Database
If your dispatch tool has database access, query `stg_container_arrival` directly.

## Support

For issues or questions:
1. Check the full implementation plan: `STG_TRACKING_IMPLEMENTATION_PLAN.md`
2. Review Xano logs for error messages
3. Check sync_status table for sync failures
4. Contact development team with specific error details

## Quick Reference: Key Fields

**stg_container_arrival:**
- `container_number` - Unique ID
- `cfs_code` - Location (ALB, ATL, etc.)
- `lifecycle_stage` - Current stage
- `alert_status` - OK/WARNING/CRITICAL/OVERDUE
- `days_until_warehouse_lfd` - Days until free time expires
- `lcl_free_time_expires` - Last Free Day date

**stg_alert:**
- `alert_type` - Type of alert
- `severity` - INFO/WARNING/CRITICAL/URGENT
- `status` - ACTIVE/ACKNOWLEDGED/RESOLVED
- `days_until_deadline` - Days remaining (negative = overdue)

## System Status Dashboard

**Live Metrics:**
- Total Active Containers: `/get_dashboard_summary`
- Critical Alerts: `/get_alerts?severity=CRITICAL`
- Overdue Containers: `/get_active_containers?alert_status=OVERDUE`

**Health Check:**
- Last Sync: Query `sync_status` where `sync_type = 'stg_containers'`
- Sync Errors: Check `errors` field in `sync_status`
- Alert Count: `/get_alerts` summary section

---

## Next Steps After Deployment

1. **First Sync**
   - Manually trigger sync task
   - Verify containers appear in database
   - Check that alerts are generated

2. **Validate Data**
   - Compare sample containers with STG portal
   - Verify LFD calculations are correct
   - Check lifecycle stages match reality

3. **Configure Dispatch Integration**
   - Set up webhook or polling
   - Test alert delivery
   - Train dispatch team

4. **Monitor Performance**
   - Track sync duration
   - Monitor API response times
   - Review error rates

5. **Optimize**
   - Adjust alert thresholds if needed
   - Fine-tune lifecycle stage durations
   - Add custom reports as needed

---

**System Version:** 1.0
**Last Updated:** 2025-12-30
**Maintained By:** FreightFlow Pro Development Team
