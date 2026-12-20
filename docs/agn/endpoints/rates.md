# Rate Endpoints

LCL ocean freight rate quoting endpoints.

---

## GET /v1/rates/lcl

Get LCL rate quote for a shipment.

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `origin.port` | string | Yes | Origin port code (e.g., CNSHA, CNNBO) |
| `destination.port` | string | Yes | Destination port code (e.g., LAX, NYC) |
| `destination.zip` | string | No | Delivery ZIP for door rates |
| `cargo.cbm` | number | Yes | Cubic meters |
| `cargo.weight_kg` | number | Yes | Weight in kilograms |

### Supported Ports

| Code | Port |
|------|------|
| CNSHA | Shanghai, China |
| CNNBO | Ningbo, China |
| HKHKG | Hong Kong |
| INNSA | Nhava Sheva, India |
| INMAA | Chennai, India |
| LAX | Los Angeles, USA |
| NYC | New York, USA |
| CHI | Chicago, USA |

### W/M Calculation

Rates use Weight/Measure (W/M) calculation:
- 1 CBM = 800 lbs for comparison
- Higher of weight or volume rate applies

---

## POST /v1/rates/quote

Generate a detailed freight quote with all charges.

### Request Body

```json
{
  "origin": {
    "port": "CNSHA",
    "address": "Shanghai Warehouse"
  },
  "destination": {
    "port": "LAX",
    "zip": "90210",
    "address": "123 Main St, Beverly Hills, CA"
  },
  "cargo": {
    "cbm": 5.0,
    "weight_kg": 1000,
    "commodity": "Electronics",
    "pieces": 10
  },
  "services": {
    "door_delivery": true,
    "insurance": false
  }
}
```

### Response

Returns complete quote with ocean freight, origin charges, destination charges, and door delivery options.
