# Fixed API #1255 - Version 2 (Corrected Sort Logic)
**Date**: 2026-01-17
**Issue**: Sort order must use conditional logic, not variable

---

## The Problem

XanoScript doesn't allow variables in the `sort` order field. This error occurs:
```
Exception: Param: __self.return.list.sort.0.orderBy - Input "sort_order" is not one of the allowable values.
```

## The Solution

Use conditional logic to build the sort dynamically based on user input.

---

## Corrected XanoScript for API #1255

```xs
query "cfs/containers" verb=GET {
  description = "List containers with filtering for dashboard display"

  input {
    text status?
    text cfs_code?
    text lifecycle_stage?
    text q?
    int limit?=60
    int offset?=0
    text sort_by?="ata"
    text sort_order?="desc"
  }

  stack {
    // Build the sort dynamically based on input
    var $sort_config {
      value = []
    }

    conditional {
      if ($input.sort_order == "asc") {
        conditional {
          if ($input.sort_by == "ata") {
            var.update $sort_config {
              value = [{field: "ata", order: "asc"}]
            }
          }
          elseif ($input.sort_by == "created_at") {
            var.update $sort_config {
              value = [{field: "created_at", order: "asc"}]
            }
          }
          elseif ($input.sort_by == "container_number") {
            var.update $sort_config {
              value = [{field: "container_number", order: "asc"}]
            }
          }
          elseif ($input.sort_by == "vessel_eta") {
            var.update $sort_config {
              value = [{field: "vessel_eta", order: "asc"}]
            }
          }
          elseif ($input.sort_by == "pier_lfd") {
            var.update $sort_config {
              value = [{field: "pier_lfd", order: "asc"}]
            }
          }
          else {
            var.update $sort_config {
              value = [{field: "ata", order: "asc"}]
            }
          }
        }
      }
      else {
        conditional {
          if ($input.sort_by == "ata") {
            var.update $sort_config {
              value = [{field: "ata", order: "desc"}]
            }
          }
          elseif ($input.sort_by == "created_at") {
            var.update $sort_config {
              value = [{field: "created_at", order: "desc"}]
            }
          }
          elseif ($input.sort_by == "container_number") {
            var.update $sort_config {
              value = [{field: "container_number", order: "desc"}]
            }
          }
          elseif ($input.sort_by == "vessel_eta") {
            var.update $sort_config {
              value = [{field: "vessel_eta", order: "desc"}]
            }
          }
          elseif ($input.sort_by == "pier_lfd") {
            var.update $sort_config {
              value = [{field: "pier_lfd", order: "desc"}]
            }
          }
          else {
            var.update $sort_config {
              value = [{field: "ata", order: "desc"}]
            }
          }
        }
      }
    }

    db.query stg_container_arrival {
      where = $db.stg_container_arrival.is_active && $db.stg_container_arrival.alert_status ==? $input.status && $db.stg_container_arrival.cfs_code ==? $input.cfs_code && $db.stg_container_arrival.lifecycle_stage ==? $input.lifecycle_stage && ($db.stg_container_arrival.container_number includes? $input.q || $db.stg_container_arrival.master_bill_number includes? $input.q || $db.stg_container_arrival.customer_reference includes? $input.q || $db.stg_container_arrival.job_number includes? $input.q)
      sort = $sort_config
      return = {
        type  : "list"
        paging: {
          page    : (($input.offset / $input.limit) + 1)
          per_page: $input.limit
          totals  : true
        }
      }
    } as $result
  }

  response = $result
  history = 100
}
```

---

## What Changed

**Before** (Broken):
```xs
sort = {stg_container_arrival[$input.sort_by]: $input.sort_order}
```

**After** (Working):
```xs
// Build sort config with conditional logic
var $sort_config { value = [] }

conditional {
  if ($input.sort_order == "asc") {
    // ... set sort to asc for chosen field
  }
  else {
    // ... set sort to desc for chosen field
  }
}

sort = $sort_config
```

---

## Supported Sort Fields

- `ata` - Actual Time of Arrival
- `created_at` - Record creation date
- `container_number` - Container number (alphabetical)
- `vessel_eta` - Estimated vessel arrival
- `pier_lfd` - Pier Last Free Day

Default: `ata desc` (most recent arrivals first)

---

## Sample API Calls

### Test 1: Default sorting (recent arrivals)
```
GET /cfs/containers?limit=10
```

### Test 2: Sort by ATA ascending (oldest first)
```
GET /cfs/containers?sort_by=ata&sort_order=asc&limit=10
```

### Test 3: Filter WARNING status, sort by pier LFD
```
GET /cfs/containers?status=WARNING&sort_by=pier_lfd&sort_order=asc&limit=20
```

### Test 4: Search with sorting
```
GET /cfs/containers?q=ABCD&sort_by=container_number&sort_order=asc
```

### Test 5: CFS location filter
```
GET /cfs/containers?cfs_code=LA5&sort_by=ata&sort_order=desc&limit=50
```

### Test 6: Lifecycle stage filter
```
GET /cfs/containers?lifecycle_stage=AT_CFS&sort_by=pier_lfd&sort_order=asc
```

### Test 7: Combined filters
```
GET /cfs/containers?status=CRITICAL&cfs_code=LA5&lifecycle_stage=AT_CFS&sort_by=pier_lfd&sort_order=asc&limit=30
```

---

## Sample Input for Testing in Xano UI

If testing directly in Xano's API test interface:

```json
{
  "status": "WARNING",
  "cfs_code": "",
  "lifecycle_stage": "",
  "q": "",
  "limit": 10,
  "offset": 0,
  "sort_by": "ata",
  "sort_order": "desc"
}
```

Or minimal test:

```json
{
  "limit": 5,
  "sort_by": "ata",
  "sort_order": "desc"
}
```

---

## Expected Response

```json
{
  "items": [
    {
      "id": 123,
      "container_number": "ABCD1234567",
      "master_bill_number": "MBL123456",
      "cfs_code": "LA5",
      "lifecycle_stage": "AT_CFS",
      "alert_status": "WARNING",
      "ata": "2026-01-15T10:30:00Z",
      "pier_lfd": "2026-01-20",
      "days_until_pier_lfd": 3,
      ...
    },
    ...
  ],
  "curPage": 1,
  "nextPage": 2,
  "prevPage": null,
  "itemsTotal": 45
}
```

---

## Why This Fix Works

XanoScript's `sort` parameter requires literal string values for `order`:
- ✅ `order: "asc"` - Works
- ✅ `order: "desc"` - Works
- ❌ `order: $variable` - Fails with "not one of allowable values" error

The solution is to use conditional logic to build the correct sort configuration with literal values, then pass that configuration to the query.
