# FreightFlow Pro API Schemas

## TAI TMS API

### Authentication
- Header: `AuthenticationKey` (from environment variable `TAI_API_KEY`)
- Base URL: Configured in BrokerTMS API group

### Rate Quote Request

```json
{
  "AuthenticationKey": "{{TAI_API_KEY}}",
  "CustomerReferenceNumber": "REF-123456",
  "OriginZipCode": "90001",
  "OriginCountry": 1,
  "DestinationZipCode": "85001",
  "DestinationCountry": 1,
  "DimensionUnits": "in",
  "WeightUnits": "lb",
  "Commodities": [
    {
      "HandlingQuantity": 4,
      "Length": 48,
      "Width": 40,
      "Height": 48,
      "WeightTotal": 2000,
      "PiecesTotal": 4,
      "FreightClass": 70,
      "Description": "General Freight",
      "PackagingType": 120,
      "HazardousMaterial": false
    }
  ],
  "AccessorialCodes": ["LFGT", "APPT"]
}
```

### Rate Quote Response

```json
{
  "QuoteId": "TAI-Q-123456",
  "Carriers": [
    {
      "CarrierName": "XPO Logistics",
      "CarrierSCAC": "XPOL",
      "ServiceType": "Standard LTL",
      "TotalCharge": 875.50,
      "TransitDays": 3,
      "PickupDate": "2025-01-02",
      "DeliveryDate": "2025-01-05",
      "Breakdown": {
        "LineHaul": 650.00,
        "FuelSurcharge": 125.50,
        "Accessorials": 100.00
      }
    }
  ]
}
```

### Shipment Booking Request

```json
{
  "AuthenticationKey": "{{TAI_API_KEY}}",
  "QuoteId": "TAI-Q-123456",
  "CarrierSCAC": "XPOL",
  "Shipper": {
    "Name": "Origin Warehouse",
    "Address1": "123 Warehouse Blvd",
    "City": "Los Angeles",
    "State": "CA",
    "ZipCode": "90001",
    "Country": "US",
    "ContactName": "John Smith",
    "Phone": "310-555-1234"
  },
  "Consignee": {
    "Name": "Destination Customer",
    "Address1": "456 Customer Way",
    "City": "Phoenix",
    "State": "AZ",
    "ZipCode": "85001",
    "Country": "US",
    "ContactName": "Jane Doe",
    "Phone": "602-555-5678"
  },
  "PickupDate": "2025-01-02",
  "PickupTimeWindow": {
    "Start": "08:00",
    "End": "17:00"
  },
  "SpecialInstructions": "Call before delivery"
}
```

### Shipment Booking Response

```json
{
  "ShipmentId": "TAI-S-789012",
  "ProNumber": "123456789",
  "BOLNumber": "BOL-2025-001234",
  "Status": "CONFIRMED",
  "PickupConfirmation": "2025-01-02",
  "EstimatedDelivery": "2025-01-05",
  "TrackingUrl": "https://tracking.carrier.com/123456789"
}
```

## Echo Global API

### Authentication
- Header: `X-API-Key` (from environment variable `ECHO_API_KEY`)
- Base URL: `https://api.echo.com/v2`

### Rate Quote Request

```json
{
  "origin": {
    "postalCode": "90001",
    "city": "Los Angeles",
    "state": "CA",
    "country": "US"
  },
  "destination": {
    "postalCode": "85001",
    "city": "Phoenix",
    "state": "AZ",
    "country": "US"
  },
  "items": [
    {
      "quantity": 4,
      "length": 48,
      "width": 40,
      "height": 48,
      "weight": 500,
      "freightClass": "70",
      "description": "General Freight",
      "packageType": "PALLET"
    }
  ],
  "accessorials": ["LFGT", "APPT"],
  "pickupDate": "2025-01-02"
}
```

### Rate Quote Response

```json
{
  "quoteId": "ECHO-Q-456789",
  "rates": [
    {
      "carrier": "Estes Express",
      "scac": "ESTH",
      "service": "LTL Standard",
      "totalCost": 892.00,
      "transitDays": 3,
      "pickupDate": "2025-01-02",
      "deliveryDate": "2025-01-05",
      "costs": {
        "freight": 680.00,
        "fuel": 112.00,
        "accessorials": 100.00
      },
      "guaranteedService": false
    }
  ]
}
```

## Accessorial Codes

### Origin Accessorials (pickup)
| Code | Description |
|------|-------------|
| LFGT | Liftgate at Origin |
| INSD | Inside Pickup |
| APPT | Appointment Required |
| RSDP | Residential Pickup |
| CNSP | Construction Site Pickup |
| LIMP | Limited Access Pickup |

### Destination Accessorials (delivery)
| Code | Description |
|------|-------------|
| LFGD | Liftgate at Destination |
| INDD | Inside Delivery |
| APTD | Appointment Required |
| RSDD | Residential Delivery |
| CNSD | Construction Site Delivery |
| LIMD | Limited Access Delivery |
| NTFD | Notify Before Delivery |
| SORT | Sort and Segregate |

### Special Services
| Code | Description |
|------|-------------|
| HAND | Extra Handling |
| PROT | Protect From Freezing |
| HAZM | Hazardous Materials |
| GUAR | Guaranteed Service |
| EXPO | Expedited Service |
| TEAM | Team Driver Required |

## Package Type Codes

| Code | Description |
|------|-------------|
| 120 | Pallet |
| 100 | Carton/Box |
| 130 | Crate |
| 140 | Drum |
| 150 | Bundle |
| 160 | Roll |
| 170 | Skid |
| 180 | Tote |

## SendGrid API

### Send Basic Email

```json
POST https://api.sendgrid.com/v3/mail/send
Headers:
  Authorization: Bearer {{SENDGRID_API_KEY}}
  Content-Type: application/json

{
  "personalizations": [
    {
      "to": [{ "email": "customer@example.com" }]
    }
  ],
  "from": { "email": "quotes@amas-amb.com" },
  "subject": "Your Freight Quote - Q-2025-001234",
  "content": [
    {
      "type": "text/plain",
      "value": "Quote details..."
    }
  ]
}
```

### Send Dynamic Template Email

```json
{
  "personalizations": [
    {
      "to": [{ "email": "customer@example.com" }],
      "dynamic_template_data": {
        "quote_id": "Q-2025-001234",
        "total": "$2,585.00",
        "transit_days": 18,
        "valid_until": "January 7, 2025"
      }
    }
  ],
  "from": { "email": "quotes@amas-amb.com" },
  "template_id": "d-abc123def456"
}
```

### Inbound Parse Webhook Payload

```json
{
  "from": "customer@example.com",
  "to": "quotes@amas-amb.com",
  "subject": "Quote Request - 4 pallets LA to Phoenix",
  "text": "Hi, I need a quote for:\n4 pallets\n48x40x48 inches\n500 lbs each\nPickup: Los Angeles, CA\nDelivery: 123 Main St, Phoenix, AZ 85001\nThanks!",
  "html": "<p>Hi, I need a quote for:...</p>",
  "attachments": 0,
  "envelope": "{\"from\":\"customer@example.com\",\"to\":[\"quotes@amas-amb.com\"]}"
}
```

## Google Maps Geocoding API

### Request

```
GET https://maps.googleapis.com/maps/api/geocode/json
  ?address=85001
  &key={{GOOGLE_MAPS_KEY}}
```

### Response

```json
{
  "results": [
    {
      "geometry": {
        "location": {
          "lat": 33.4484,
          "lng": -112.0740
        }
      },
      "formatted_address": "Phoenix, AZ 85001, USA"
    }
  ],
  "status": "OK"
}
```

## Error Response Formats

### TAI Error
```json
{
  "ErrorCode": "ERROR_CODE_ACCESS_DENIED",
  "ErrorMessage": "Invalid authentication key"
}
```

### Echo Error
```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Missing required field: origin.postalCode"
  }
}
```

### Xano Tool Error
```json
{
  "success": false,
  "error": "Missing param: zipCode",
  "code": "VALIDATION_ERROR"
}
```
