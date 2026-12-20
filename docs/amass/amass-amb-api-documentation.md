# Amass AMB API Documentation

**Version:** 1.0
**Base URL:** `https://app.apeglobal.io/api:t1nPOzUD`
**Last Updated:** December 27, 2025

---

## Overview

Amass AMB is an internal LCL (Less than Container Load) Ocean Freight Quoting and Booking System for Amass Global Network. This API provides endpoints for:

- **Email-to-Quote Processing**: Automated parsing of freight inquiry emails
- **LCL Rate Calculation**: Ocean freight and door delivery quotes
- **TAI Cloud Integration**: Trucking rate quotes and shipment booking
- **AI-Powered Parsing**: Smart email parsing with Claude, OpenAI, and Gemini fallback

---

## Table of Contents

1. [Authentication](#authentication)
2. [Core Endpoints](#core-endpoints)
   - [newton_full](#1-newton_full---complete-quote-workflow)
   - [Auto_quote](#2-auto_quote---ltl-quote-generator)
   - [lcl_email_quote/run](#3-lcl_email_quoterun---agent-runner)
   - [lcl_door_quote](#4-lcl_door_quote---door-delivery-quote)
   - [parse_email_smart](#5-parse_email_smart---ai-email-parser)
   - [get_lcl_rate](#6-get_lcl_rate---lcl-rate-lookup)
   - [rates/quote](#7-ratesquote---freight-quote-calculator)
   - [export_lcl_rates](#8-export_lcl_rates---export-rates-list)
3. [Data Models](#data-models)
4. [Error Handling](#error-handling)
5. [Rate Calculation Logic](#rate-calculation-logic)
6. [Integrations](#integrations)

---

## Authentication

Most endpoints are **public** (no authentication required). For protected endpoints:

| Endpoint | Auth Required | Method |
|----------|---------------|--------|
| `get_lcl_rate` | Yes | API Key in query parameter |
| `import_lcl_rates` | Yes | Session/Token |

### API Key Authentication

```
GET /get_lcl_rate?api_key=YOUR_API_KEY&pol=CNSHA&pod=LAX&cbm=5&weight_kg=1000
```

---

## Core Endpoints

### 1. newton_full - Complete Quote Workflow

**The main workflow endpoint** - Processes email inquiries through a 13-step pipeline: Email parsing → IPI calculation → TAI booking → Email response.

```
POST /newton_full
```

#### Request Body

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `email_body` | text | Yes | Email body text with shipment details |
| `email_from` | text | Yes | Original sender email address |
| `email_subject` | text | Yes | Email subject line |
| `delivery_zip` | text | No | Delivery ZIP code override |

#### Example Request

```json
{
  "email_body": "Please quote for 2 CBM, 800 KG of electronics from Shanghai to Los Angeles, delivery to 90210",
  "email_from": "customer@example.com",
  "email_subject": "LCL Quote Request - Electronics",
  "delivery_zip": "90210"
}
```

#### Response

```json
{
  "success": true,
  "email_id": "EQ-123-902",
  "quote_id": 123,
  "version": "v4.5",
  "execution_id": "EXEC-20251227120000-123456",
  "booking": {
    "status": "booked",
    "tai_shipment_id": "SHP123456",
    "bol_url": "https://taicloud.net/bol/...",
    "carrier": {
      "name": "XPO Logistics",
      "scac": "XPOL",
      "service": "Standard LTL"
    },
    "http_status": 201
  },
  "routing": {
    "gateway": "LAX",
    "cfs": {
      "code": "LAX-CFS1",
      "name": "Los Angeles CFS",
      "city": "Los Angeles",
      "state": "CA"
    }
  },
  "delivery": {
    "city": "Beverly Hills",
    "state": "CA",
    "zip": "90210"
  },
  "pricing": {
    "ipi": {
      "total": 250.00,
      "rate": 125.00,
      "chargeable_wm": 2.20,
      "minimum": 150.00,
      "minimum_applied": false,
      "match_type": "exact",
      "matched_destination": "LOS ANGELES"
    },
    "terminal": 350.00,
    "trucking": 450.00,
    "total": 1050.00
  },
  "email": {
    "sent": true,
    "to": "equotes@amass-amb.com",
    "subject": "[FreightFlow] BOOKED #SHP123456 - Los Angeles to Beverly Hills"
  },
  "original_inquiry": {
    "from": "customer@example.com",
    "subject": "LCL Quote Request - Electronics"
  },
  "execution_log": [...]
}
```

#### Workflow Steps

1. **Parse Email** - AI-powered extraction of shipment details
2. **Geocode Delivery ZIP** - Convert ZIP to coordinates
3. **Find Closest CFS** - Locate nearest Container Freight Station
4. **IPI Rate Calculation** - Inland Point Intermodal charges
5. **Terminal Fees** - CFS handling charges
6. **TAI Trucking Quotes** - Get LTL carrier rates
7. **Calculate Totals** - Sum all charges
8. **Store Quote** - Save to database
9. **Book with TAI** - Create shipment
10. **Process Booking** - Update status
11. **Build Email HTML** - Generate response
12. **Send Email** - Deliver via SendGrid
13. **Return Response** - Complete JSON response

---

### 2. Auto_quote - LTL Quote Generator

Simplified LTL Door Delivery Quote Generator without booking.

```
POST /Auto_quote
```

#### Request Body

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `email_body` | text | Yes | Email content with shipment details |
| `email_from` | text | No | Sender email for tracking |
| `delivery_zip` | text | No | Override delivery ZIP code |

#### Example Request

```json
{
  "email_body": "Need quote for 1 pallet, 48x40x48, 500 lbs from NYC to Chicago 60601",
  "email_from": "shipper@company.com",
  "delivery_zip": "60601"
}
```

#### Response

```json
{
  "success": true,
  "quote_id": 456,
  "quote_reference": "AQ-20251227120000",
  "route": {
    "gateway": "NYC",
    "cfs_name": "New York CFS",
    "cfs_city": "Newark",
    "cfs_state": "NJ",
    "cfs_zip": "07102",
    "delivery_city": "Chicago",
    "delivery_state": "IL",
    "delivery_zip": "60601"
  },
  "transit": {
    "days": 3,
    "mode": "LTL",
    "trucking_days": 2
  },
  "cargo": {
    "commodity": "General Cargo",
    "quantity": 1,
    "cbm": 1.5,
    "weight_kg": 227,
    "weight_lbs": 500
  },
  "pricing": {
    "terminal_fees": 275.00,
    "trucking": 385.00,
    "grand_total": 660.00,
    "currency": "USD"
  },
  "carrier": {
    "name": "ABF Freight",
    "scac": "ABFS",
    "service": "Standard"
  },
  "all_rates": [...]
}
```

---

### 3. lcl_email_quote/run - Agent Runner

Runs the **Amass Amb Pricing Manager** AI agent for processing LCL quote requests.

```
POST /lcl_email_quote/run
```

#### Request Body

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `from` | text | Yes | - | Requester email address |
| `to` | text | No | `equote@amass-amb.com` | Receiving email address |
| `subject` | text | Yes | - | Quote request subject |
| `body_text` | text | Yes | - | Plain text content with shipment details |
| `body_html` | text | No | - | Optional HTML content |
| `metadata` | json | No | `{channel: "mcp", source: "external-agent"}` | Channel/source metadata |
| `send_email` | bool | No | false | Whether to send email response |

#### Example Request

```json
{
  "from": "agent@partner.com",
  "subject": "LCL Quote - Shanghai to Dallas",
  "body_text": "Please provide LCL rate for 3 CBM, 1200 KG of auto parts from Shanghai to Dallas TX 75201",
  "metadata": {
    "channel": "mcp",
    "source": "partner-integration"
  },
  "send_email": false
}
```

#### Response

```json
{
  "status": "ok",
  "log_id": 789,
  "agent_summary": "LCL quote processed successfully. Total: $1,250.00 USD for 3 CBM from Shanghai to Dallas.",
  "channel": "mcp",
  "source": "partner-integration",
  "email_sent": false,
  "raw_agent_response": {...}
}
```

---

### 4. lcl_door_quote - Door Delivery Quote

Calculates STG facility fees and door delivery costs.

```
POST /lcl_door_quote
```

#### Request Body

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `pol` | text | Yes | - | Port of Loading (e.g., CNSHA, INNSA) |
| `pod` | text | No | - | Port of Discharge (e.g., LAX, NYC) |
| `length` | decimal | Yes | 0 | Length in cm |
| `width` | decimal | Yes | 0 | Width in cm |
| `height` | decimal | Yes | 0 | Height in cm |
| `weight_kg` | decimal | Yes | 0 | Weight in kilograms |
| `commodity` | text | No | - | Commodity description |
| `delivery_city` | text | No | - | Delivery city |
| `delivery_state` | text | No | - | Delivery state |
| `delivery_zip` | text | No | - | Delivery ZIP code |
| `quantity` | int | No | 1 | Number of pieces |

#### Example Request

```json
{
  "pol": "CNSHA",
  "pod": "LAX",
  "length": 120,
  "width": 100,
  "height": 80,
  "weight_kg": 450,
  "commodity": "Furniture",
  "delivery_city": "Phoenix",
  "delivery_state": "AZ",
  "delivery_zip": "85001",
  "quantity": 2
}
```

---

### 5. parse_email_smart - AI Email Parser

Smart email parser with multi-provider fallback (Claude → OpenAI → Gemini).

```
POST /parse_email_smart
```

#### Request Body

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `email_body` | text | Yes | Email content to parse |
| `email_from` | text | No | Sender email for context |

#### Example Request

```json
{
  "email_body": "Hi, we need to ship 5 CBM of textiles weighing 2000 KG from Mumbai port to our warehouse at 123 Main St, Houston TX 77001. Please quote CFS to door.",
  "email_from": "buyer@textile.com"
}
```

#### Response

```json
{
  "provider": "claude",
  "ai_response": {
    "commodity": "Textiles",
    "cbm": 5,
    "weight_kg": 2000,
    "quantity": 1,
    "pol": "INNSA",
    "pod": "LAX",
    "delivery_city": "Houston",
    "delivery_state": "TX",
    "delivery_zip": "77001",
    "delivery_address": "123 Main St",
    "consignee_name": null,
    "length_cm": null,
    "width_cm": null,
    "height_cm": null,
    "delivery_type": "CFS-DOOR",
    "is_hazardous": false
  }
}
```

---

### 6. get_lcl_rate - LCL Rate Lookup

Retrieves LCL ocean freight rates. Checks Exfreight Shanghai specific rates first, then falls back to Global Tariff rates.

```
GET /get_lcl_rate
```

**Authentication Required:** API Key

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `pol` | text | Yes | Port of Loading code |
| `pod` | text | Yes | Port of Discharge code |
| `cbm` | decimal | Yes | Volume in cubic meters |
| `weight_kg` | decimal | Yes | Weight in kilograms |
| `api_key` | text | Yes | Your API key |

#### Example Request

```
GET /get_lcl_rate?pol=CNSHA&pod=LAX&cbm=3&weight_kg=1000&api_key=your_key
```

#### Response

```json
{
  "rate_found": true,
  "source": "exfreight_shanghai",
  "pol": "CNSHA",
  "pod": "LAX",
  "ocean_freight": {
    "rate_per_wm": 45.00,
    "chargeable_wm": 3.00,
    "total": 135.00
  },
  "surcharges": {
    "baf": 25.00,
    "caf": 15.00,
    "isps": 10.00
  },
  "total_ocean": 185.00,
  "currency": "USD",
  "valid_until": "2025-01-31"
}
```

---

### 7. rates/quote - Freight Quote Calculator

Calculate complete freight quote based on origin, destination, and cargo details.

```
GET /rates/quote
```

#### Query Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `direction` | text | Yes | `import` or `export` |
| `origin` | text | Yes | Origin port/city code |
| `destination` | text | Yes | Destination port/city code |
| `cbm` | decimal | Yes | Volume in CBM |
| `weight_kg` | decimal | Yes | Weight in KG |

#### Example Request

```
GET /rates/quote?direction=import&origin=CNSHA&destination=LAX&cbm=2&weight_kg=800
```

---

### 8. export_lcl_rates - Export Rates List

Retrieves paginated list of export LCL rates with optional filtering.

```
GET /export_lcl_rates
```

#### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `origin_gateway` | text | No | - | Filter by origin (case-insensitive) |
| `destination_country` | text | No | - | Filter by destination country |
| `page` | int | No | 1 | Page number |
| `per_page` | int | No | 20 | Items per page |

#### Example Request

```
GET /export_lcl_rates?origin_gateway=LAX&destination_country=China&page=1&per_page=50
```

---

## Data Models

### amass_api_key (Table ID: 89)

API key management for authenticated endpoints.

| Field | Type | Description |
|-------|------|-------------|
| `id` | int | Primary key |
| `created_at` | timestamp | Creation timestamp |
| `api_key` | text | The API key string |
| `key_name` | text | Friendly name for the key |
| `tier` | text | Access tier (standard, premium, enterprise) |
| `rate_limits` | json | Rate limiting configuration |
| `markup_percentage` | decimal | Markup to apply to quotes |
| `is_active` | bool | Whether key is active |
| `modified_at` | timestamp | Last modification |

### amass_lcl_import_charge (Table ID: 88)

LCL import charge rates by origin/destination.

| Field | Type | Description |
|-------|------|-------------|
| `id` | int | Primary key |
| `created_at` | timestamp | Creation timestamp |
| `rate_version_id` | text | Rate version identifier |
| `origin_region` | text | Origin region/country |
| `destination_gateway` | text | US destination gateway |
| `charge_type` | text | Type of charge |
| `charge_name` | text | Charge description |
| `currency` | text | Currency code (USD) |
| `rate_amount` | decimal | Rate per unit |
| `minimum_amount` | decimal | Minimum charge |
| `rate_basis` | text | Basis for rate (W/M, per shipment) |
| `applicable_conditions` | text | When this charge applies |
| `modified_at` | timestamp | Last modification |

---

## Error Handling

All endpoints return standard error responses:

```json
{
  "code": "inputerror",
  "message": "Invalid ZIP code: 99999"
}
```

### Error Codes

| Code | Description |
|------|-------------|
| `inputerror` | Invalid input parameters |
| `notfound` | Resource not found (CFS, rates, etc.) |
| `unauthorized` | Invalid or missing API key |
| `ratelimit` | Rate limit exceeded |

---

## Rate Calculation Logic

### Weight/Measure (W/M) Calculation

LCL rates are charged based on the greater of:
- **Volume (CBM)**: Actual cubic meters
- **Weight (Revenue Tons)**: Weight in KG / 1000

```
Chargeable W/M = MAX(CBM, Weight_KG / 1000)
```

For trucking rates:
```
1 CBM = 800 lbs (for LTL comparison)
```

### IPI (Inland Point Intermodal) Rates

IPI charges cover inland transportation from port to CFS:

1. **Exact Match**: Gateway + Destination city match
2. **Gateway Match**: Only gateway matches (fallback)
3. **Default**: Standard rate if no match

```
IPI Total = MAX(Rate × Chargeable_W/M, Minimum)
```

---

## Integrations

### TAI Cloud

- **Rate Quotes**: `https://www.taicloud.net/publicapi/shipping/getRateQuote`
- **Shipment Booking**: `https://atl.taicloud.net/PublicApi/Shipping/v2/Shipments`
- **Authentication**: API Key in header/params

### SendGrid

Email delivery for quote responses:
- **Sender**: `equotes@amass-amb.com`
- **Sender Name**: `Amass Global - FreightFlow`

### AI Providers (for email parsing)

1. **Claude** (Primary)
2. **OpenAI** (Fallback 1)
3. **Gemini** (Fallback 2)

---

## Port Codes Reference

### US Gateways

| Code | Port |
|------|------|
| LAX | Los Angeles |
| NYC | New York |
| CHI | Chicago |

### International Ports

| Code | Port | Country |
|------|------|---------|
| CNSHA | Shanghai | China |
| CNNBO | Ningbo | China |
| INNSA | Nhava Sheva | India |
| INMAA | Chennai | India |
| HKHKG | Hong Kong | Hong Kong |

---

## Contact

**Internal Support**: equotes@amass-amb.com
**API Issues**: Contact FreightFlow development team
