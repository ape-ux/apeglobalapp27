# LCL Complete Quote API Documentation

## Overview
The LCL Complete Quote API provides instant door-to-door freight pricing for both import and export LCL (Less than Container Load) shipments. The API calculates competitive rates with a 20% margin and supports flexible location lookups using either UN/LOCODE codes or city names.

**API Version:** v3.0
**Base URL:** `https://xjlt-4ifj-k7qu.n7e.xano.io/api:wAERh9Zm`
**Endpoint:** `POST /lcl/complete-quote`

---

## Features

### Import Quotes (AGI)
- Sources rates from global tariff database (Table #76)
- Includes ocean freight + destination charges
- Supports direct and transshipment services
- Quote prefix: `AGI/2026-MMDD-XXXX`

### Export Quotes (AGE)
- Sources rates from Amass export database (Table #70)
- Includes ocean freight + origin charges
- Comprehensive origin charge calculation
- Quote prefix: `AGE/2026-MMDD-XXXX`

### Key Capabilities
- ✅ Flexible location lookup (UN/LOCODE or city name)
- ✅ Automatic W/M (Weight/Measure) calculation
- ✅ 20% margin applied to all quotes
- ✅ Real-time rate validation
- ✅ Quote persistence in database
- ✅ Sub-second response times

---

## Authentication

All requests require a valid API key passed in the request body.

```json
{
  "api_key": "your_api_key_here"
}
```

**Obtaining an API Key:**
Contact your Amass Freight account manager or email api@amassgroup.com

---

## Request Specification

### HTTP Method
`POST`

### Headers
```
Content-Type: application/json
```

### Request Body Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `api_key` | string | ✅ Yes | - | Your API authentication key |
| `direction` | string | No | `"import"` | Quote direction: `"import"` or `"export"` |
| `origin_city_code` | string | ✅ Yes | - | Origin location (UN/LOCODE or city name) |
| `destination_city_code` | string | ✅ Yes | - | Destination location (UN/LOCODE or city name) |
| `cbm` | decimal | ✅ Yes | - | Cargo volume in cubic meters |
| `weight_kg` | decimal | ✅ Yes | - | Total weight in kilograms |
| `pieces` | integer | No | `0` | Number of pieces/packages |
| `commodity` | string | No | `""` | Cargo commodity description |
| `is_hazmat` | boolean | No | `false` | Hazardous materials flag |
| `customer_name` | string | No | `""` | Customer company name |
| `customer_email` | string | No | `""` | Customer email address |
| `requested_by` | string | No | `""` | Name of person requesting quote |
| `include_cost_breakdown` | boolean | No | `true` | Include detailed cost breakdown |

---

## Request Examples

### Import Quote Example
```json
{
  "api_key": "sk_live_abc123xyz789",
  "direction": "import",
  "origin_city_code": "CNSHA",
  "destination_city_code": "USNYC",
  "cbm": 5.5,
  "weight_kg": 850,
  "pieces": 15,
  "commodity": "Electronics",
  "customer_name": "ABC Trading Inc",
  "customer_email": "john@abctrading.com",
  "requested_by": "John Smith"
}
```

### Export Quote Example
```json
{
  "api_key": "sk_live_abc123xyz789",
  "direction": "export",
  "origin_city_code": "Atlanta",
  "destination_city_code": "Dubai",
  "cbm": 12.3,
  "weight_kg": 2500,
  "pieces": 48,
  "commodity": "Industrial Equipment",
  "is_hazmat": false,
  "customer_name": "Global Exports LLC",
  "customer_email": "sales@globalexports.com"
}
```

### Using City Names (Alternative)
```json
{
  "api_key": "sk_live_abc123xyz789",
  "direction": "import",
  "origin_city_code": "Shanghai",
  "destination_city_code": "New York",
  "cbm": 3.2,
  "weight_kg": 450
}
```

---

## Response Specification

### Success Response (HTTP 200)

```json
{
  "success": true,
  "version": "v3.0-import-export",
  "direction": "import",
  "quote_id": "AGI/2026-0121-3456",
  "lcl_quote_id": 12345,
  "timestamp": "2026-01-21T21:15:35Z",
  "table_used": "global_tariff_rates_api (#76)",
  "lookup_mode": "Supports both UN/LOCODE and city names",
  "customer": "ABC Trading Inc",
  "cargo": {
    "cbm": 5.5,
    "weight_kg": 850,
    "weight_lbs": 1874.39,
    "weight_tons": 0.85,
    "weight_cbm_equivalent": 2.343,
    "charge_basis": "VOLUME",
    "chargeable_wm": 5.5,
    "wm_rule": "1 CBM = 800 lbs",
    "pieces": 15
  },
  "pricing": {
    "currency": "USD",
    "ocean_freight": 825.00,
    "origin_charges": 0.00,
    "destination_charges": 275.00,
    "subtotal": 1100.00,
    "margin": {
      "percentage": "20%",
      "amount": 220.00
    },
    "grand_total": 1320.00
  }
}
```

### Response Fields Explained

#### Top-Level Fields
| Field | Type | Description |
|-------|------|-------------|
| `success` | boolean | Request processing status |
| `version` | string | API version identifier |
| `direction` | string | Quote direction (import/export) |
| `quote_id` | string | Unique quote identifier (AGI/AGE format) |
| `lcl_quote_id` | integer | Database record ID |
| `timestamp` | string | Quote generation timestamp (ISO 8601) |
| `table_used` | string | Source rate table reference |
| `lookup_mode` | string | Location lookup method used |
| `customer` | string | Customer company name |

#### Cargo Object
| Field | Type | Description |
|-------|------|-------------|
| `cbm` | decimal | Actual cargo volume (cubic meters) |
| `weight_kg` | decimal | Actual weight (kilograms) |
| `weight_lbs` | decimal | Converted weight (pounds) |
| `weight_tons` | decimal | Converted weight (metric tons) |
| `weight_cbm_equivalent` | decimal | Weight expressed in CBM equivalent |
| `charge_basis` | string | Billing basis: "VOLUME" or "WEIGHT" |
| `chargeable_wm` | decimal | Final chargeable W/M value |
| `wm_rule` | string | W/M conversion rule applied |
| `pieces` | integer | Number of pieces |

#### Pricing Object
| Field | Type | Description |
|-------|------|-------------|
| `currency` | string | Currency code (always "USD") |
| `ocean_freight` | decimal | Ocean freight charges |
| `origin_charges` | decimal | Origin handling charges (export only) |
| `destination_charges` | decimal | Destination charges (import only) |
| `subtotal` | decimal | Total before margin |
| `margin.percentage` | string | Margin percentage applied |
| `margin.amount` | decimal | Margin amount in USD |
| `grand_total` | decimal | **Final price with margin** |

---

## W/M (Weight/Measure) Calculation

The API automatically calculates the higher of actual volume or weight-equivalent volume:

### Import (AGI) - 1 CBM = 800 lbs
```
Weight Equivalent (CBM) = Weight (lbs) ÷ 800
Chargeable W/M = MAX(Actual CBM, Weight Equivalent CBM)
```

**Example:**
- Cargo: 5 CBM, 850 kg (1874.39 lbs)
- Weight equivalent: 1874.39 ÷ 800 = 2.343 CBM
- Chargeable W/M: MAX(5, 2.343) = **5 CBM** ✓

### Export (AGE) - 1 CBM = 1000 kg (1 Metric Ton)
```
Weight Equivalent (CBM) = Weight (kg) ÷ 1000
Chargeable W/M = MAX(Actual CBM, Weight Tons)
```

**Example:**
- Cargo: 12 CBM, 2500 kg (2.5 tons)
- Weight equivalent: 2.5 tons
- Chargeable W/M: MAX(12, 2.5) = **12 CBM** ✓

---

## Quote ID Format

### Import Quotes (AGI)
```
AGI/2026-MMDD-XXXX
└┬┘ └┬─┘ └┬┘ └┬─┘
 │   │    │   └── Sequence (0001-9999)
 │   │    └────── Day of month (01-31)
 │   └─────────── Month (01-12)
 └─────────────── Import prefix
```

**Example:** `AGI/2026-0121-3456`
- Created: January 21, 2026
- Sequence: 3456

### Export Quotes (AGE)
```
AGE/2026-MMDD-XXXX
└┬┘ └┬─┘ └┬┘ └┬─┘
 │   │    │   └── Sequence (0001-9999)
 │   │    └────── Day of month (01-31)
 │   └─────────── Month (01-12)
 └─────────────── Export prefix
```

**Example:** `AGE/2026-0815-0042`
- Created: August 15, 2026
- Sequence: 0042

---

## Error Responses

### Invalid API Key (401 Unauthorized)
```json
{
  "code": "Unauthorized",
  "message": "Invalid or inactive API key"
}
```

### Invalid Direction (400 Bad Request)
```json
{
  "code": "InvalidRequest",
  "message": "Direction must be 'import' or 'export'"
}
```

### Missing Required Fields (400 Bad Request)
```json
{
  "code": "InvalidRequest",
  "message": "Missing origin_city_code or destination_city_code"
}
```

### Invalid Cargo Dimensions (400 Bad Request)
```json
{
  "code": "InvalidRequest",
  "message": "CBM and weight_kg must be positive"
}
```

### No Rate Found (404 Not Found)
```json
{
  "code": "NotFound",
  "message": "No active import rate found for this origin-destination pair"
}
```

---

## Rate Tables Reference

### Import Rates (Table #76: global_tariff_rates_api)
- **Coverage:** Major global trade lanes
- **Rate Types:** Direct and transshipment services
- **Components:** Ocean freight + destination charges
- **Update Frequency:** Weekly
- **Active Flag:** Must be "Y" (active)

### Export Rates (Table #70: amass_export_lcl_rates_api)
- **Coverage:** USA gateways to worldwide destinations
- **Gateways:** Atlanta, Los Angeles, New York, Chicago, Miami
- **Components:** Ocean freight only
- **Update Frequency:** Bi-weekly
- **Active Flag:** Must be "Y" (active)

### Export Origin Charges (Table #156: amass_export_origin_charges)
- **Charge Types:** HBL fee, handling, documentation, security
- **Calculation:** Per WM, per TON, or flat fee
- **Hazmat Support:** Additional charges for hazardous cargo
- **File Type:** Must be "export"

---

## Pricing Components

### Import Quote Breakdown
```
Ocean Freight:        $150/CBM × 5.5 CBM = $825.00
Destination Charges:
  - Documentation Fee:    $75.00
  - Handling:             $200.00
                          --------
Subtotal:                 $1,100.00
Margin (20%):             $220.00
                          --------
GRAND TOTAL:              $1,320.00
```

### Export Quote Breakdown
```
Ocean Freight:        $95/CBM × 12 CBM = $1,140.00
Origin Charges:
  - HBL Fee:              $85.00
  - Handling:             $240.00
  - Documentation:        $50.00
  - Security:             $35.00
                          --------
Subtotal:                 $1,550.00
Margin (20%):             $310.00
                          --------
GRAND TOTAL:              $1,860.00
```

---

## Best Practices

### Location Lookup
✅ **Recommended:** Use UN/LOCODE for accuracy
```json
{
  "origin_city_code": "CNSHA",
  "destination_city_code": "USNYC"
}
```

✅ **Alternative:** Use full city names
```json
{
  "origin_city_code": "Shanghai",
  "destination_city_code": "New York"
}
```

❌ **Avoid:** Abbreviations or incomplete names
```json
{
  "origin_city_code": "SHA",  // May not match
  "destination_city_code": "NY"  // Too vague
}
```

### Cargo Specifications
- Always provide accurate CBM and weight
- Round CBM to 3 decimal places maximum
- Round weight to 2 decimal places maximum
- Declare hazmat status if applicable

### Quote Validity
- Import quotes: Valid for 7 days
- Export quotes: Valid for 14 days
- Rates subject to change without notice
- Contact sales for extended validity

---

## Rate Limits

| Plan | Requests/Minute | Requests/Day | Concurrent |
|------|----------------|--------------|------------|
| Free | 10 | 100 | 2 |
| Starter | 60 | 5,000 | 5 |
| Professional | 300 | 50,000 | 20 |
| Enterprise | Unlimited | Unlimited | Unlimited |

**Rate Limit Headers:**
```
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1737489600
```

---

## Support & Resources

### Technical Support
- **Email:** api-support@amassgroup.com
- **Response Time:** < 4 hours (business days)
- **Emergency:** +1 (555) 123-4567

### Additional Resources
- [API Changelog](https://docs.freightflowpro.com/changelog)
- [Rate Updates](https://docs.freightflowpro.com/rates)
- [Integration Guide](https://docs.freightflowpro.com/integration)
- [Postman Collection](https://www.postman.com/freightflow-api)

### Status Page
Monitor API uptime: [status.freightflowpro.com](https://status.freightflowpro.com)

---

## Changelog

### v3.0 (2026-01-21)
- ✨ Added export quote support (AGE prefix)
- ✨ Implemented 20% margin calculation
- ✨ Added flexible location lookup (UN/LOCODE + city names)
- ✨ Improved timestamp format (ISO 8601)
- 🐛 Fixed quote ID generation (MMDD-XXXX format)
- 📝 Enhanced response documentation

### v2.2 (2026-01-03)
- ✨ Added origin charges calculation
- ✨ Improved error handling
- 🔧 Optimized database queries

### v2.0 (2025-12-20)
- ✨ Initial import quote support
- ✨ API key authentication
- ✨ W/M calculation engine

---

**Last Updated:** January 21, 2026
**API Version:** v3.0-import-export
**Documentation Version:** 1.0
