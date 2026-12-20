# Getting Started with AGN API

This guide will help you make your first API call to the Amass Global Network API.

---

## Prerequisites

Before you begin, you'll need:

1. **AGN API Key** - Request one from partners@amassglobal.com
2. **HTTP Client** - cURL, Postman, or any programming language with HTTP support

---

## Step 1: Get Your API Key

Contact the Amass partnerships team to request API access:

```
Email: partners@amassglobal.com
Subject: AGN API Access Request - [Your Company Name]
```

You'll receive:
- `api_key` - Your unique API key
- `tier` - Your access tier (standard, premium, enterprise)
- Rate limits based on your tier

---

## Step 2: Make Your First Request

### Get an LCL Rate Quote

```bash
curl -X GET "https://api.amassglobal.com/v1/rates/lcl" \
  -H "X-API-Key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "origin": {
      "port": "CNSHA",
      "country": "CN"
    },
    "destination": {
      "port": "LAX",
      "country": "US",
      "zip": "90210"
    },
    "cargo": {
      "cbm": 5.0,
      "weight_kg": 1000,
      "commodity": "General Merchandise"
    }
  }'
```

### Response

```json
{
  "success": true,
  "quote_id": "QT-2025122700001",
  "rates": {
    "ocean_freight": {
      "rate_per_cbm": 45.00,
      "rate_per_wm": 36.00,
      "applied_rate": "W/M",
      "total": 225.00,
      "currency": "USD"
    },
    "origin_charges": {
      "handling": 50.00,
      "documentation": 35.00,
      "total": 85.00
    },
    "destination_charges": {
      "cfs_charge": 125.00,
      "handling": 50.00,
      "customs_clearance": 150.00,
      "total": 325.00
    },
    "door_delivery": {
      "available": true,
      "rate": 285.00,
      "carrier": "XPO Logistics",
      "transit_days": 3
    },
    "total_estimate": {
      "port_to_port": 635.00,
      "door_to_door": 920.00,
      "currency": "USD"
    }
  },
  "validity": {
    "from": "2025-12-27",
    "to": "2026-01-26"
  },
  "transit_time": {
    "ocean_days": 14,
    "total_days_to_door": 21
  }
}
```

---

## Step 3: Handle Errors

The API returns standard HTTP status codes:

| Status | Description |
|--------|-------------|
| `200` | Success |
| `400` | Bad Request - Check your parameters |
| `401` | Unauthorized - Invalid or missing API key |
| `403` | Forbidden - Insufficient permissions |
| `404` | Not Found - Resource doesn't exist |
| `429` | Too Many Requests - Rate limit exceeded |
| `500` | Server Error - Contact support |

### Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "INVALID_PORT_CODE",
    "message": "The origin port code 'INVALID' is not recognized",
    "field": "origin.port",
    "suggestion": "Use ISO port codes like CNSHA, CNNBO, HKHKG"
  }
}
```

---

## Step 4: Explore More Endpoints

Now that you've made your first call, explore:

- [Rate Endpoints](./endpoints/rates.md) - Full rate quoting capabilities
- [Shipment Endpoints](./endpoints/shipments.md) - Book and manage shipments
- [Tracking Endpoints](./endpoints/tracking.md) - Track shipments in real-time

---

## Rate Limits

| Tier | Requests/Hour | Requests/Day |
|------|---------------|--------------|
| Standard | 100 | 1,000 |
| Premium | 500 | 10,000 |
| Enterprise | Unlimited | Unlimited |

Rate limit headers are included in every response:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1703678400
```

---

## Next Steps

1. Review [Authentication](./authentication.md) for security best practices
2. Explore the [Rate Endpoints](./endpoints/rates.md) for all quoting options
3. Check the [Integration Guide](./sdks/integration-guide.md) for code samples
