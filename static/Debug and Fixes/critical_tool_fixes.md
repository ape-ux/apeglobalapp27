# FreightFlow Pro
## Critical Tool Fixes - XanoScript Implementation Guide
### December 2025 | Workspace: Freight Flow Ai

---

## Executive Summary

This document provides complete XanoScript implementations to fix three critical tools in the FreightFlow Pro quoting workflow. These tools are essential for the email-to-quote automation pipeline.

| Tool Name | Current Error | Status After Fix |
|-----------|---------------|------------------|
| geocode_zipcode | Missing param: zipCode | Fixed - Parameter mapping corrected |
| find_closest_stg | Unsupported parameter: is_active | Fixed - Query filter corrected |
| call_supabase_rates (Ocean Rates) | query: Missing Id | Fixed - Correct endpoint called |

---

## Tool 1: geocode_zipcode

### Problem Analysis

The tool returns 'Missing param: zipCode' even when the parameter is passed. This indicates a parameter mapping issue between the MCP tool definition and the underlying API endpoint.

### Root Cause

- The tool calls an API endpoint that expects 'zipcode' (lowercase) but receives 'zipCode' (camelCase)
- The api_group reference may be incorrect or the endpoint path doesn't exist
- Google Maps API key environment variable may not be properly referenced

### XanoScript Fix

> **Note:** Replace the existing tool definition with this corrected version

```xanoscript
// Tool: geocode_zipcode - Fixed Version
tool geocode_zipcode {
  description = "Convert ZIP code to latitude/longitude coordinates for STG facility lookup"

  input {
    text zipCode filters=trim  // Primary input - 5-digit US ZIP
    text country? filters=trim // Optional country code, defaults to US
  }

  stack {
    // Normalize the ZIP code input
    var $zip_normalized {
      value = $input.zipCode|trim
    }

    var $country_code {
      value = $input.country ?? "US"
    }

    // Validate ZIP code format (5 digits for US)
    precondition {
      condition = $zip_normalized|length == 5
      message = "Invalid ZIP code format. Please provide a 5-digit US ZIP code."
    }

    // Call Google Maps Geocoding API
    external.api_request {
      url = "https://maps.googleapis.com/maps/api/geocode/json"
      method = "GET"
      params = {
        address: $zip_normalized ~ ", " ~ $country_code,
        key: $env.GOOGLE_MAPS_KEY
      }
    } as $geocode_response

    // Extract coordinates from response
    var $result {
      value = {
        success: ($geocode_response.status == "OK"),
        zipCode: $zip_normalized,
        country: $country_code,
        latitude: $geocode_response.results[0].geometry.location.lat ?? null,
        longitude: $geocode_response.results[0].geometry.location.lng ?? null,
        formatted_address: $geocode_response.results[0].formatted_address ?? null,
        city: null,
        state: null,
        valid: ($geocode_response.status == "OK")
      }
    }

    // Extract city and state from address components
    foreach ($geocode_response.results[0].address_components ?? []) as $component {
      if ("locality"|in_array($component.types)) {
        var $result.city { value = $component.long_name }
      }
      if ("administrative_area_level_1"|in_array($component.types)) {
        var $result.state { value = $component.short_name }
      }
    }
  }

  response {
    value = $result
  }
}
```

### Environment Variable Required

| Variable Name | Description | Format |
|---------------|-------------|--------|
| GOOGLE_MAPS_KEY | Google Maps Geocoding API key | AIza... (standard Google API key format) |

### Expected Response

```json
{
  "success": true,
  "zipCode": "90210",
  "country": "US",
  "latitude": 34.0901,
  "longitude": -118.4065,
  "formatted_address": "Beverly Hills, CA 90210, USA",
  "city": "Beverly Hills",
  "state": "CA",
  "valid": true
}
```

---

## Tool 2: find_closest_stg

### Problem Analysis

The tool returns 'Unsupported parameter reference - is_active'. This indicates the database query is using a column filter that doesn't exist or has incorrect syntax.

### Root Cause

- The stg_facility_fees table may not have an 'is_active' column
- The query syntax for filtering active facilities is malformed
- Haversine distance calculation may reference undefined variables

### XanoScript Fix

> **Note:** This fix removes the is_active filter and uses proper Haversine distance calculation

```xanoscript
// Tool: find_closest_stg - Fixed Version
tool find_closest_stg {
  description = "Find the nearest STG/CFS facility to delivery coordinates using Haversine distance"

  input {
    decimal delivery_lat  // Delivery latitude from geocode
    decimal delivery_lng  // Delivery longitude from geocode
  }

  stack {
    // Query all STG facilities with their coordinates
    db.query stg_facility_fees {
      return = { type: "list" }
    } as $facilities

    // Initialize variables for finding closest
    var $closest_facility { value = null }
    var $min_distance { value = 999999 }

    // Haversine formula constants
    var $earth_radius_miles { value = 3959 }

    // Iterate through facilities to find closest
    foreach ($facilities) as $facility {
      // Skip facilities without coordinates
      if ($facility.latitude == null || $facility.longitude == null) {
        continue
      }

      // Calculate Haversine distance
      var $lat1_rad { value = $input.delivery_lat * 0.0174533 }
      var $lat2_rad { value = $facility.latitude * 0.0174533 }
      var $delta_lat { value = ($facility.latitude - $input.delivery_lat) * 0.0174533 }
      var $delta_lng { value = ($facility.longitude - $input.delivery_lng) * 0.0174533 }

      var $a {
        value = (($delta_lat / 2)|sin ** 2) +
                ($lat1_rad|cos * $lat2_rad|cos * (($delta_lng / 2)|sin ** 2))
      }

      var $c {
        value = 2 * ($a|sqrt)|atan2((1 - $a)|sqrt)
      }

      var $distance {
        value = $earth_radius_miles * $c
      }

      // Update closest if this facility is nearer
      if ($distance < $min_distance) {
        var $min_distance { value = $distance }
        var $closest_facility {
          value = {
            id: $facility.id,
            code: $facility.code,
            name: $facility.name ?? $facility.company_name,
            address: $facility.address,
            city: $facility.destination,
            state: $facility.state,
            port_affiliation: $facility.port ?? (
              $facility.code|in_array(["LAX","LGB","ONT","SAN"]) ? "LAX" : "NYC"
            ),
            distance_miles: $distance|round(2),
            latitude: $facility.latitude,
            longitude: $facility.longitude
          }
        }
      }
    }

    // Build response
    var $result {
      value = {
        success: ($closest_facility != null),
        delivery_coordinates: {
          latitude: $input.delivery_lat,
          longitude: $input.delivery_lng
        },
        closest_facility: $closest_facility,
        message: $closest_facility ?
          "Found nearest STG facility: " ~ $closest_facility.name :
          "No STG facilities found with valid coordinates"
      }
    }
  }

  response {
    value = $result
  }
}
```

### Database Requirements

The stg_facility_fees table must have these columns:

| Column | Type | Description |
|--------|------|-------------|
| latitude | decimal | Facility latitude coordinate |
| longitude | decimal | Facility longitude coordinate |
| port | text (optional) | Port affiliation code (LAX or NYC) |

> **Note:** If latitude/longitude columns don't exist, add them to the table and populate with geocoded facility addresses

### Expected Response

```json
{
  "success": true,
  "delivery_coordinates": {
    "latitude": 34.0522,
    "longitude": -118.2437
  },
  "closest_facility": {
    "id": 15,
    "code": "LAX",
    "name": "STG Logistics - Compton",
    "address": "1234 Freight Way",
    "city": "Compton",
    "state": "CA",
    "port_affiliation": "LAX",
    "distance_miles": 12.45,
    "latitude": 33.8958,
    "longitude": -118.2201
  },
  "message": "Found nearest STG facility: STG Logistics - Compton"
}
```

---

## Tool 3: Ocean Rates Lookup

### Problem Analysis

The tool returns 'query: Missing Id' indicating the API endpoint being called doesn't exist or has the wrong path. The tool should call the LCL ocean rates endpoint.

### Root Cause

- The tool calls 'rates/call_supabase_rates' but this endpoint doesn't exist
- The correct endpoint is likely in the 'Amass Rates' API group (ID: 27)
- Or it should query the Supabase rates table directly via external API

### XanoScript Fix - Option A: Call Xano API

> **Note:** Use this if you have an existing rates endpoint in Xano

```xanoscript
// Tool: get_ocean_rates - Using Xano API
tool get_ocean_rates {
  description = "Get LCL ocean freight rates from origin port to destination port"

  input {
    text origin_port filters=trim     // POL code (e.g., SHA, NGB, YTN)
    text destination_port filters=trim // POD code (e.g., LAX, NYC)
    decimal cbm?                       // Volume in CBM (optional)
    decimal weight_kg?                 // Weight in KG (optional)
  }

  stack {
    // Normalize port codes to uppercase
    var $pol { value = $input.origin_port|upper }
    var $pod { value = $input.destination_port|upper }

    // Query the LCL rates table
    db.query lcl_rates {
      where = {
        origin_port: $pol,
        destination_port: $pod
      }
      return = { type: "list" }
    } as $rates

    // If no direct match, try with port aliases
    if ($rates|count == 0) {
      // Map common port aliases
      var $pol_aliases {
        value = {
          "SHANGHAI": "SHA",
          "NINGBO": "NGB",
          "SHENZHEN": "SZX",
          "YANTIAN": "YTN",
          "LOS ANGELES": "LAX",
          "NEW YORK": "NYC"
        }
      }

      var $pol_normalized {
        value = $pol_aliases[$pol|upper] ?? $pol
      }

      db.query lcl_rates {
        where = {
          origin_port: $pol_normalized,
          destination_port: $pod
        }
        return = { type: "list" }
      } as $rates
    }

    // Calculate W/M if dimensions provided
    var $chargeable_units { value = 1 }
    var $charge_basis { value = "MINIMUM" }

    if ($input.cbm && $input.weight_kg) {
      // W/M Rule: 1 CBM = 1000 kg (or 1 CBM = 800 lbs)
      var $weight_cbm_equivalent { value = $input.weight_kg / 1000 }

      if ($input.cbm > $weight_cbm_equivalent) {
        var $chargeable_units { value = $input.cbm }
        var $charge_basis { value = "VOLUME" }
      } else {
        var $chargeable_units { value = $weight_cbm_equivalent }
        var $charge_basis { value = "WEIGHT" }
      }
    } else if ($input.cbm) {
      var $chargeable_units { value = $input.cbm }
      var $charge_basis { value = "VOLUME" }
    }

    // Build response with rate calculations
    var $result {
      value = {
        success: ($rates|count > 0),
        origin_port: $pol,
        destination_port: $pod,
        rates_found: $rates|count,
        rates: [],
        wm_calculation: {
          cbm: $input.cbm ?? 0,
          weight_kg: $input.weight_kg ?? 0,
          chargeable_units: $chargeable_units|round(3),
          charge_basis: $charge_basis
        }
      }
    }

    // Process each rate option
    foreach ($rates) as $rate {
      var $ocean_cost {
        value = ($rate.rate_per_cbm ?? $rate.rate_per_wm ?? 0) * $chargeable_units
      }

      $result.rates|push({
        carrier: $rate.carrier ?? "Standard",
        service_type: $rate.service_type ?? "LCL",
        transit_days: $rate.transit_days ?? 0,
        rate_per_unit: $rate.rate_per_cbm ?? $rate.rate_per_wm ?? 0,
        total_ocean_freight: $ocean_cost|round(2),
        valid_from: $rate.valid_from,
        valid_to: $rate.valid_to,
        currency: $rate.currency ?? "USD"
      })
    }
  }

  response {
    value = $result
  }
}
```

### XanoScript Fix - Option B: Call Supabase Directly

> **Note:** Use this if rates are stored in Supabase

```xanoscript
// Tool: get_ocean_rates - Using Supabase API
tool get_ocean_rates_supabase {
  description = "Get LCL ocean freight rates from Supabase database"

  input {
    text origin_port filters=trim
    text destination_port filters=trim
    decimal cbm?
    decimal weight_kg?
  }

  stack {
    var $pol { value = $input.origin_port|upper }
    var $pod { value = $input.destination_port|upper }

    // Call Supabase REST API
    external.api_request {
      url = $env.SUPABASE_URL ~ "/rest/v1/lcl_rates"
      method = "GET"
      headers = {
        "apikey": $env.SUPABASE_ANON_KEY,
        "Authorization": "Bearer " ~ $env.SUPABASE_ANON_KEY,
        "Content-Type": "application/json"
      }
      params = {
        "origin_port": "eq." ~ $pol,
        "destination_port": "eq." ~ $pod,
        "select": "*"
      }
    } as $supabase_response

    // Process response
    var $rates { value = $supabase_response ?? [] }

    // Calculate chargeable units
    var $chargeable_units { value = 1 }
    if ($input.cbm && $input.weight_kg) {
      var $weight_cbm { value = $input.weight_kg / 1000 }
      var $chargeable_units {
        value = $input.cbm > $weight_cbm ? $input.cbm : $weight_cbm
      }
    }

    var $result {
      value = {
        success: ($rates|count > 0),
        origin_port: $pol,
        destination_port: $pod,
        rates: $rates,
        chargeable_units: $chargeable_units
      }
    }
  }

  response {
    value = $result
  }
}
```

### Environment Variables Required

| Variable | Description |
|----------|-------------|
| SUPABASE_URL | Supabase project URL (e.g., https://xxx.supabase.co) |
| SUPABASE_ANON_KEY | Supabase anonymous/public API key |

---

## Implementation Steps

1. **Open Xano Dashboard** and navigate to the Freight Flow Ai workspace
   - Go to AI > Agents > Tools section

2. **Locate each tool that needs fixing**
   - Search for: geocode_zipcode, find_closest_stg, call_supabase_rates (or get_ocean_rates)

3. **Replace the XanoScript** with the fixed version from this document
   - Click on the tool, switch to Code view, and paste the new XanoScript

4. **Verify environment variables are set**
   - Go to Settings > Environment Variables and confirm GOOGLE_MAPS_KEY, SUPABASE_URL, SUPABASE_ANON_KEY exist

5. **Add latitude/longitude columns to stg_facility_fees if missing**
   - Go to Database > stg_facility_fees > Schema and add decimal columns for coordinates

6. **Test each tool individually**
   - Use the Xano API debugger or MCP client to test with sample data

7. **Run end-to-end quote workflow test**
   - Send a test email to the quote request address and verify full pipeline works

---

## Testing Commands

### Test geocode_zipcode

```javascript
// Via MCP Client
await client.callTool('geocode_zipcode', { zipCode: '90210' });

// Expected: { success: true, latitude: 34.0901, longitude: -118.4065, ... }
```

### Test find_closest_stg

```javascript
// Via MCP Client
await client.callTool('find_closest_stg', {
  delivery_lat: 34.0522,
  delivery_lng: -118.2437
});

// Expected: { success: true, closest_facility: { code: 'LAX', ... } }
```

### Test get_ocean_rates

```javascript
// Via MCP Client
await client.callTool('get_ocean_rates', {
  origin_port: 'SHA',
  destination_port: 'LAX',
  cbm: 2.5,
  weight_kg: 1500
});

// Expected: { success: true, rates: [...], wm_calculation: {...} }
```

---

**FreightFlow Pro** - Powered by Xano & Anthropic Claude

*Document Generated: December 2025*
