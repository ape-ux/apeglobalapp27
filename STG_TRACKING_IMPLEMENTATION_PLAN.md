# STG Container Tracking System - Implementation Plan

## Executive Summary

This document outlines the comprehensive implementation of an STG container tracking system that monitors 60-day arrivals, tracks lifecycle stages, calculates free time expiration, and provides automated alerts for dispatch integration.

## System Architecture

### Database Schema

#### 1. stg_container_arrival
Primary table for tracking all container arrivals within the last 60 days.

**Key Fields:**
- `container_number` - Unique container identifier
- `cfs_code` - STG location code (ALB, ATL, etc.)
- `lifecycle_stage` - Current stage (EN_ROUTE, AT_PIER, AT_CFS, STRIPPED, DISPATCHED)
- `alert_status` - Free time status (OK, WARNING, CRITICAL, OVERDUE)
- `lcl_free_time_expires` - Warehouse LFD date
- `pier_lfd` - Pier Last Free Day
- `days_until_warehouse_lfd` - Calculated days remaining
- `raw_stg_response` - Complete API response for audit

**Lifecycle Stages:**
1. EN_ROUTE - Vessel en route to port
2. ARRIVED_PORT - Vessel arrived (ATA recorded)
3. DISCHARGED - Container discharged from vessel
4. AT_PIER - Available at terminal/pier
5. AT_CFS - Available at STG warehouse
6. STRIPPED - Container unloaded
7. AVAILABLE_PICKUP - Ready for dispatch
8. DISPATCHED - Loaded for delivery

#### 2. stg_milestone_event
Tracks all milestone events from STG API milestones array.

**Key Fields:**
- `stg_container_arrival_id` - Reference to container
- `milestone_type` - Categorized event type
- `milestone_datetime` - When event occurred
- `milestone_code` - STG code (01, 02, 990, 204, etc.)
- `sequence_number` - Order in lifecycle

#### 3. stg_alert
Alert management system for critical deadlines and issues.

**Alert Types:**
- `PIER_LFD_WARNING/CRITICAL/OVERDUE` - Pier free time alerts
- `WAREHOUSE_LFD_WARNING/CRITICAL/OVERDUE` - Warehouse free time alerts
- `CUSTOMS_HOLD` - Customs clearance hold
- `FREIGHT_HOLD` - Freight release pending
- `STUCK_IN_STAGE` - Container stuck in lifecycle stage
- `MISSING_APPOINTMENT` - No pickup appointment scheduled

**Severity Levels:**
- INFO - Informational
- WARNING - 3+ days until LFD
- CRITICAL - 0-2 days until LFD
- URGENT - LFD exceeded

**Alert Status Flow:**
- ACTIVE → ACKNOWLEDGED → RESOLVED
- ACTIVE → EXPIRED (auto-expire after 30 days)

### Core Functions

#### 1. calculate_free_time_status
**Location:** `functions/stg/calculate_free_time_status.xs`

Calculates days remaining and status for any LFD date.

**Inputs:**
- `lfd_date` - Last Free Day
- `reference_date` - Calculation date (defaults to now)

**Outputs:**
```javascript
{
  days_remaining: -5,
  status: "OVERDUE",
  is_exceeded: true,
  message: "LFD exceeded by 5 days"
}
```

**Status Logic:**
- Days < 0: OVERDUE
- Days = 0-1: CRITICAL
- Days = 2-3: WARNING
- Days > 3: OK

#### 2. process_container_lifecycle
**Location:** `functions/stg/process_container_lifecycle.xs`

Determines current lifecycle stage and calculates time spent in stage.

**Inputs:**
- `container_id` - Container arrival record ID

**Logic:**
1. Analyzes all date fields (dispatched_date, strip_date, available_at_cfs, etc.)
2. Determines most recent milestone
3. Calculates days in current stage
4. Flags if stuck (exceeds expected duration)

**Expected Stage Durations:**
- ARRIVED_PORT: 2 days
- DISCHARGED: 1 day
- AT_PIER: 3 days
- AT_CFS: 5 days
- STRIPPED: 2 days
- AVAILABLE_PICKUP: 3 days

#### 3. generate_stg_alerts
**Location:** `functions/stg/generate_stg_alerts.xs`

Main alert generation engine - creates/updates alerts for all active containers.

**Process:**
1. Query all active containers
2. For each container:
   - Check warehouse LFD status
   - Check pier LFD status
   - Check if stuck in lifecycle stage
   - Generate appropriate alerts
3. Update or create alert records
4. Auto-resolve alerts for dispatched containers

### Scheduled Tasks

#### sync_stg_containers
**Location:** `tasks/sync_stg_containers.xs`
**Schedule:** Every 4 hours (14400 seconds)
**Start Date:** 2026-01-01 00:00:00 UTC

**Process Flow:**
1. Query all active STG locations
2. For each CFS location:
   - Call STG API `/allcontainerswcfs/{customerCode}/{cfsCode}`
   - Parse response
   - Calculate lifecycle stage
   - Calculate free time status
   - Upsert to `stg_container_arrival`
3. Call `generate_stg_alerts` function
4. Log sync summary to `sync_status` table

**Error Handling:**
- Try-catch around each container
- Continues on errors
- Logs error count
- Marks sync as "partial_success" if errors occur

### API Endpoints

All endpoints in `apis/stg_arrival_tracking_api_group/`

#### 1. GET /get_active_containers
Returns paginated list of active containers with filtering.

**Query Parameters:**
- `cfs_code` - Filter by location
- `alert_status` - OK, WARNING, CRITICAL, OVERDUE
- `lifecycle_stage` - Filter by stage
- `page` - Page number (default: 1)
- `per_page` - Items per page (default: 50, max: 100)
- `sort_by` - created_at, alert_status, days_until_warehouse_lfd
- `sort_order` - asc, desc

**Response:**
```javascript
{
  itemsReceived: 50,
  curPage: 1,
  nextPage: 2,
  items: [
    {
      id: 123,
      container_number: "KKFU9124680",
      lifecycle_stage: "AT_CFS",
      alert_status: "WARNING",
      days_until_warehouse_lfd: 2,
      // ... other fields
    }
  ]
}
```

#### 2. GET /get_alerts
Returns active alerts with severity filtering.

**Query Parameters:**
- `cfs_code` - Filter by location
- `severity` - INFO, WARNING, CRITICAL, URGENT
- `status` - ACTIVE, ACKNOWLEDGED, RESOLVED
- `alert_type` - Specific alert type
- `page`, `per_page` - Pagination

**Response:**
```javascript
{
  alerts: {
    items: [...],
    curPage: 1
  },
  summary: {
    urgent: 5,
    critical: 12,
    warning: 28,
    total_active: 45
  }
}
```

#### 3. GET /get_container_details
Returns detailed container info including milestones and alerts.

**Query Parameters:**
- `container_number` - Container to lookup

**Response:**
```javascript
{
  container: { ... },
  stg_location: { ... },
  warehouse_lfd_status: {
    days_remaining: 2,
    status: "WARNING",
    message: "2 days until LFD"
  },
  pier_lfd_status: { ... },
  alerts: [...],
  milestones: [...],
  retrieved_at: "2026-01-01T12:00:00Z"
}
```

#### 4. POST /acknowledge_alert
Mark alert as acknowledged by dispatcher.

**Body:**
```javascript
{
  alert_id: 123,
  note: "Scheduled pickup for tomorrow",
  user_id: 456
}
```

**Response:**
```javascript
{
  success: true,
  alert: { ... },
  message: "Alert acknowledged successfully"
}
```

#### 5. GET /get_dashboard_summary
Returns dashboard statistics for dispatch tool.

**Query Parameters:**
- `cfs_code` - Optional location filter

**Response:**
```javascript
{
  overview: {
    total_active_containers: 342,
    recent_arrivals_7_days: 45,
    expiring_in_3_days: 23
  },
  by_lifecycle_stage: {
    at_cfs: 156,
    stripped: 89,
    available_for_pickup: 67,
    dispatched: 30
  },
  by_alert_status: {
    overdue: 8,
    critical: 15,
    warning: 42,
    ok: 277
  },
  active_alerts: {
    urgent: 8,
    critical: 23,
    warning: 56,
    total: 87
  },
  cfs_breakdown: [
    {
      cfs_code: "ALB",
      cfs_name: "Albany, NY",
      total_containers: 45,
      overdue: 2
    }
    // ... more CFS locations
  ],
  generated_at: "2026-01-01T12:00:00Z"
}
```

## Implementation Steps

### Phase 1: Database Setup
1. Push table definitions to Xano:
   - `stg_container_arrival.xs`
   - `stg_milestone_event.xs`
   - `stg_alert.xs`

2. Verify STG locations in `stg_location` table have:
   - `free_time_days` populated
   - `is_active = true`
   - Valid location codes

### Phase 2: Function Deployment
1. Deploy functions in order:
   - `calculate_free_time_status.xs`
   - `process_container_lifecycle.xs`
   - `generate_stg_alerts.xs`

2. Test each function individually with sample data

### Phase 3: Scheduled Task Configuration
1. Deploy `sync_stg_containers.xs`
2. Verify environment variable `STG_API_KEY` is set
3. Configure schedule (every 4 hours)
4. Run initial sync manually to test
5. Monitor `sync_status` table for results

### Phase 4: API Deployment
1. Deploy all API endpoints
2. Test each endpoint with Postman/curl
3. Document API URLs for dispatch tool integration

### Phase 5: Testing & Validation

**Unit Tests:**
1. Test `calculate_free_time_status`:
   - LFD in past (should return OVERDUE)
   - LFD today (should return CRITICAL)
   - LFD in 2 days (should return WARNING)
   - LFD in 5 days (should return OK)

2. Test `process_container_lifecycle`:
   - Container with only ATA (should be ARRIVED_PORT)
   - Container with strip_date (should be STRIPPED)
   - Container stuck 10 days at CFS (should flag as stuck)

3. Test `generate_stg_alerts`:
   - Container with LFD tomorrow (should create CRITICAL alert)
   - Container already dispatched (should resolve alerts)

**Integration Tests:**
1. Run sync task manually
2. Verify containers are created in database
3. Check alert generation
4. Test API endpoints with real data

**Performance Tests:**
1. Monitor sync duration with 100+ containers
2. Check database query performance
3. Verify pagination works with large datasets

## Dispatch Tool Integration

### Auto-Dispatch Workflow

**Trigger Conditions:**
Container should be auto-dispatched when:
1. `lifecycle_stage = "AVAILABLE_PICKUP"`
2. `alert_status = "CRITICAL"` or `"OVERDUE"`
3. No active CUSTOMS_HOLD or FREIGHT_HOLD alerts
4. Has valid `go_date`

**Integration Points:**

**Option 1: Webhook (Recommended)**
Configure Xano to send webhook when alert reaches CRITICAL:
```javascript
// In generate_stg_alerts function
conditional {
  if ($alert_data.severity == "CRITICAL" && $alert_data.sent_to_dispatch == false) {
    api.request {
      url = $env.DISPATCH_TOOL_WEBHOOK_URL
      method = "POST"
      headers = {
        "Authorization": "Bearer " & $env.DISPATCH_API_KEY
      }
      body = {
        container_number: $container.container_number
        job_number: $container.job_number
        cfs_code: $container.cfs_code
        alert_type: $alert_data.alert_type
        days_until_lfd: $alert_data.days_until_deadline
        urgency: "CRITICAL"
      }
    } as $webhook_response

    // Mark as sent
    db.patch stg_alert {
      field_name = "id"
      field_value = $new_alert.id
      data = {
        sent_to_dispatch: true
        sent_to_dispatch_at: now
      }
    }
  }
}
```

**Option 2: Polling**
Dispatch tool polls `/get_alerts?severity=CRITICAL&status=ACTIVE` every 15 minutes.

**Option 3: Direct Database Query**
If dispatch tool has database access, query:
```sql
SELECT * FROM stg_container_arrival
WHERE lifecycle_stage = 'AVAILABLE_PICKUP'
  AND alert_status IN ('CRITICAL', 'OVERDUE')
  AND is_active = true
ORDER BY days_until_warehouse_lfd ASC
```

## Monitoring & Maintenance

### Daily Monitoring
1. Check `sync_status` table for failed syncs
2. Review URGENT/CRITICAL alerts count
3. Monitor containers stuck in stages

### Weekly Review
1. Analyze average time in each lifecycle stage
2. Review alert acknowledgment rates
3. Check for containers > 60 days old (should be deactivated)

### Monthly Cleanup
Run cleanup task to deactivate old containers:
```xanoscript
// Deactivate containers > 60 days old
db.query stg_container_arrival {
  where = $db.stg_container_arrival.created_at < (now|timestamp_add_days:-60) && $db.stg_container_arrival.is_active == true
  return = {type: "list"}
} as $old_containers

foreach ($old_containers as $container) {
  db.patch stg_container_arrival {
    field_name = "id"
    field_value = $container.id
    data = {
      is_active: false
      updated_at: now
    }
  }
}
```

### Alert Metrics to Track
- Average time to acknowledge alerts
- Percentage of containers dispatched before LFD
- Number of demurrage/storage charges incurred
- Most common stuck stages
- CFS locations with highest alert rates

## Cost Estimation

### STG API Calls
- 15 STG locations × 6 syncs/day = 90 API calls/day
- 2,700 calls/month (well within typical rate limits)

### Storage Requirements
- ~500 containers × 60 days = 30,000 active records max
- With milestones/alerts: ~100K total records
- Estimated storage: < 500 MB

### Processing Time
- Sync task: ~2-3 minutes for 500 containers
- Alert generation: ~1 minute
- Total scheduled task time: ~4 minutes every 4 hours

## Appendix

### STG API Endpoints Used

**Primary:**
- `/allcontainerswcfs/{customerCode}/{cfsCode}` - Get all containers for CFS

**Potential Future Use:**
- `/container/{containerNumber}` - Single container lookup
- `/mbl/{masterBillNumber}` - Master bill lookup
- `/hbl/{houseBillNumber}` - House bill lookup
- `/strippingReport/{custCode}/{containerNumber}` - Detailed stripping report

### Environment Variables Required
```
STG_API_KEY=your_api_key_here
DISPATCH_TOOL_WEBHOOK_URL=https://dispatch.example.com/webhook
DISPATCH_API_KEY=dispatch_auth_token
```

### Database Indexes
All tables have optimized indexes for common queries:
- `stg_container_arrival`: container_number, cfs_code, lifecycle_stage, alert_status, created_at, ata
- `stg_milestone_event`: container_number, milestone_type, milestone_datetime
- `stg_alert`: container_number, alert_type, severity, status, created_at

### Free Time Calculation Reference

**Standard Free Time by STG Location:**
Most locations: 5 business days at warehouse

**Calculation Method:**
1. Start date: `available_at_cfs` (when container arrives at warehouse)
2. Add `free_time_days` from `stg_location` table
3. Result: `lcl_free_time_expires` date
4. Daily calculation: Days until LFD = (LFD - Today) / 86400 seconds

**Special Cases:**
- Weekends/holidays: Some locations use business days, others calendar days
- Check `stg_location.free_time_type` field
- Customs holds pause free time at some locations

## Implementation Checklist

- [ ] Push all table definitions to Xano
- [ ] Verify STG locations have free_time_days populated
- [ ] Deploy all functions (3 total)
- [ ] Deploy scheduled task
- [ ] Configure task schedule (every 4 hours)
- [ ] Verify STG_API_KEY environment variable
- [ ] Run initial sync manually
- [ ] Verify data in stg_container_arrival table
- [ ] Deploy all API endpoints (5 total)
- [ ] Test each API endpoint
- [ ] Document API URLs for dispatch team
- [ ] Configure webhook integration (if using)
- [ ] Set up monitoring dashboard
- [ ] Train dispatch team on alert system
- [ ] Implement cleanup task for 60-day deactivation
- [ ] Schedule weekly review meetings

## Support & Troubleshooting

### Common Issues

**Sync fails with 401 error:**
- Check STG_API_KEY is set correctly
- Verify API key is active in STG portal

**No alerts generated:**
- Check `lcl_free_time_expires` is populated
- Verify `generate_stg_alerts` function runs
- Check alert status query filters

**Containers not updating:**
- Verify container_number matches exactly
- Check sync_status for errors
- Review raw_stg_response field for API data

**LFD calculations incorrect:**
- Verify stg_location.free_time_days is set
- Check timezone handling in date calculations
- Ensure available_at_cfs date is accurate

### Debug Queries

**Check sync status:**
```sql
SELECT * FROM sync_status
WHERE sync_type = 'stg_containers'
ORDER BY last_sync DESC
LIMIT 10
```

**Find stuck containers:**
```sql
SELECT container_number, lifecycle_stage, days_in_current_stage
FROM stg_container_arrival
WHERE is_active = true
  AND lifecycle_stage != 'DISPATCHED'
  AND days_in_current_stage > 7
ORDER BY days_in_current_stage DESC
```

**Alert summary:**
```sql
SELECT alert_type, severity, COUNT(*) as count
FROM stg_alert
WHERE status = 'ACTIVE'
GROUP BY alert_type, severity
ORDER BY severity DESC, count DESC
```

## Conclusion

This comprehensive STG tracking system provides:
- Real-time visibility into 60-day container arrivals
- Automated lifecycle tracking across all STG locations
- Proactive alerts for free time expiration
- Ready-to-integrate API for dispatch automation
- Detailed audit trail via raw STG data storage

The system is designed for scalability, maintainability, and integration with existing dispatch workflows.
