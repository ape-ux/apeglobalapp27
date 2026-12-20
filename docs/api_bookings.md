# Freight Booking API Documentation

## Overview
The Freight Booking API enables automated conversion of LCL/FCL freight quotes into confirmed bookings with complete shipment documentation. This API manages the entire booking lifecycle from creation through confirmation, modification, cancellation, and document management.

**API Version:** v1.0
**Base URL:** `https://xjlt-4ifj-k7qu.n7e.xano.io/api:FghXk8hb`
**Resource:** `/v1/bookings`

---

## Table of Contents
1. [Authentication](#authentication)
2. [Create Booking](#create-booking)
3. [Get Booking Details](#get-booking-details)
4. [List Bookings](#list-bookings)
5. [Update Booking](#update-booking)
6. [Confirm Booking](#confirm-booking)
7. [Cancel Booking](#cancel-booking)
8. [Document Management](#document-management)
9. [Timeline & Events](#timeline--events)
10. [Error Codes](#error-codes)

---

## Authentication

All requests require a valid API key passed in the request body.

```json
{
  "api_key": "your_api_key_here"
}
```

**Security Notes:**
- API keys are workspace-specific
- Keep your API key confidential
- Rotate keys quarterly for security
- Never commit keys to version control

---

## Create Booking

Convert a quote into a confirmed booking with shipper and consignee details.

### Endpoint
`POST /v1/bookings`

### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `api_key` | string | ✅ Yes | API authentication key |
| `quote_id` | string | ✅ Yes | Reference quote ID (e.g., "AGI/2026-0121-3456") |
| `booking_type` | string | ✅ Yes | Booking type: `LCL_IMPORT`, `LCL_EXPORT`, `FCL`, `FTL`, `LTL`, `DRAYAGE` |
| `shipper` | object | ✅ Yes | Shipper company details |
| `consignee` | object | ✅ Yes | Consignee company details |
| `cargo_details` | object | ✅ Yes | Detailed cargo information |
| `ready_date` | date | ✅ Yes | Cargo ready date (YYYY-MM-DD) |
| `po_number` | string | No | Purchase order number |
| `reference_number` | string | No | Customer reference number |
| `requires_insurance` | boolean | No | Insurance requirement flag (default: false) |

### Shipper Object Structure
```json
{
  "company_name": "ABC Trading Inc",
  "contact_name": "John Smith",
  "email": "john@abctrading.com",
  "phone": "+1-555-123-4567",
  "address": "123 Main Street",
  "address_2": "Suite 200",
  "city": "Atlanta",
  "state": "GA",
  "postal_code": "30303",
  "country": "USA",
  "tax_id": "12-3456789"
}
```

### Consignee Object Structure
```json
{
  "company_name": "XYZ Imports LLC",
  "contact_name": "Jane Doe",
  "email": "jane@xyzimports.com",
  "phone": "+971-4-555-8888",
  "address": "456 Trade Center Road",
  "city": "Dubai",
  "state": "",
  "postal_code": "",
  "country": "UAE",
  "tax_id": ""
}
```

### Cargo Details Object Structure
```json
{
  "commodity": "Electronics - Consumer Goods",
  "hs_code": "8517.12.00",
  "pieces": 48,
  "packaging_type": "Cartons",
  "cbm": 5.5,
  "weight_kg": 850,
  "declared_value": 25000.00,
  "currency": "USD",
  "is_stackable": true,
  "is_hazmat": false,
  "special_instructions": "Handle with care - fragile items"
}
```

### Complete Request Example

```json
{
  "api_key": "sk_live_abc123xyz789",
  "quote_id": "AGI/2026-0121-3456",
  "booking_type": "LCL_IMPORT",
  "shipper": {
    "company_name": "ABC Trading Inc",
    "contact_name": "John Smith",
    "email": "john@abctrading.com",
    "phone": "+1-555-123-4567",
    "address": "123 Main Street",
    "city": "Atlanta",
    "state": "GA",
    "postal_code": "30303",
    "country": "USA"
  },
  "consignee": {
    "company_name": "XYZ Imports LLC",
    "contact_name": "Jane Doe",
    "email": "jane@xyzimports.com",
    "phone": "+971-4-555-8888",
    "address": "456 Trade Center Road",
    "city": "Dubai",
    "country": "UAE"
  },
  "cargo_details": {
    "commodity": "Electronics",
    "pieces": 48,
    "packaging_type": "Cartons",
    "cbm": 5.5,
    "weight_kg": 850,
    "declared_value": 25000.00,
    "is_hazmat": false
  },
  "ready_date": "2026-02-01",
  "po_number": "PO-2026-001234",
  "reference_number": "REF-ABC-001",
  "requires_insurance": true
}
```

### Success Response (HTTP 201)

```json
{
  "success": true,
  "booking_id": "AMB-2026-123456",
  "hbl_number": "HBL-AMG-1737489600",
  "status": "PENDING_CONFIRMATION",
  "quote_id": "AGI/2026-0121-3456",
  "created_at": "2026-01-21T21:30:00Z",
  "notification": {
    "sent": true,
    "recipient": "flavio.c@amassgroup.com",
    "notification_id": 789
  }
}
```

### Automatic Notifications

Upon successful booking creation, an automated email notification is sent to:
- **Recipient:** flavio.c@amassgroup.com
- **Subject:** New Booking Created: AMB-2026-123456 (LCL_IMPORT)
- **Content:** Complete booking details including customer, shipper, consignee, cargo, and pricing

---

## Get Booking Details

Retrieve complete information for a specific booking.

### Endpoint
`GET /v1/bookings/{booking_id}`

### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `api_key` | string | ✅ Yes | API authentication key |
| `booking_id` | string | ✅ Yes | Booking ID (e.g., "AMB-2026-123456") |

### Request Example

```json
{
  "api_key": "sk_live_abc123xyz789",
  "booking_id": "AMB-2026-123456"
}
```

### Success Response (HTTP 200)

```json
{
  "success": true,
  "booking": {
    "booking_id": "AMB-2026-123456",
    "hbl_number": "HBL-AMG-1737489600",
    "status": "CONFIRMED",
    "booking_type": "LCL_IMPORT",
    "quote_id": "AGI/2026-0121-3456",
    "created_at": "2026-01-21T21:30:00Z",
    "confirmed_at": "2026-01-21T22:15:00Z",
    "shipper": {
      "company_name": "ABC Trading Inc",
      "contact_name": "John Smith",
      "email": "john@abctrading.com",
      "phone": "+1-555-123-4567",
      "address": "123 Main Street",
      "city": "Atlanta",
      "state": "GA",
      "postal_code": "30303",
      "country": "USA"
    },
    "consignee": {
      "company_name": "XYZ Imports LLC",
      "contact_name": "Jane Doe",
      "email": "jane@xyzimports.com",
      "phone": "+971-4-555-8888",
      "address": "456 Trade Center Road",
      "city": "Dubai",
      "country": "UAE"
    },
    "cargo_details": {
      "commodity": "Electronics",
      "pieces": 48,
      "packaging_type": "Cartons",
      "cbm": 5.5,
      "weight_kg": 850,
      "declared_value": 25000.00,
      "is_hazmat": false
    },
    "shipment_details": {
      "origin_port": "CNSHA",
      "destination_port": "USNYC",
      "estimated_departure": "2026-02-05",
      "estimated_arrival": "2026-03-10",
      "transit_time": "33 days",
      "service_type": "DIRECT"
    },
    "pricing": {
      "currency": "USD",
      "total_amount": 1320.00,
      "payment_status": "PAID",
      "payment_method": "CREDIT_CARD"
    },
    "ready_date": "2026-02-01",
    "po_number": "PO-2026-001234",
    "reference_number": "REF-ABC-001",
    "requires_insurance": true
  }
}
```

---

## List Bookings

Retrieve all bookings with filtering, search, and pagination.

### Endpoint
`GET /v1/bookings`

### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `api_key` | string | ✅ Yes | - | API authentication key |
| `page` | integer | No | 1 | Page number for pagination |
| `per_page` | integer | No | 20 | Items per page (max: 100) |
| `status` | string | No | - | Filter by status: `PENDING`, `CONFIRMED`, `IN_TRANSIT`, `DELIVERED`, `CANCELLED` |
| `booking_type` | string | No | - | Filter by type: `LCL_IMPORT`, `LCL_EXPORT`, `FCL`, etc. |
| `date_from` | date | No | - | Filter bookings from date (YYYY-MM-DD) |
| `date_to` | date | No | - | Filter bookings until date (YYYY-MM-DD) |
| `search` | string | No | - | Search by booking_id, HBL number, or reference |

### Request Example

```json
{
  "api_key": "sk_live_abc123xyz789",
  "page": 1,
  "per_page": 20,
  "status": "CONFIRMED",
  "booking_type": "LCL_IMPORT",
  "date_from": "2026-01-01",
  "date_to": "2026-01-31"
}
```

### Success Response (HTTP 200)

```json
{
  "success": true,
  "pagination": {
    "current_page": 1,
    "per_page": 20,
    "total_pages": 5,
    "total_records": 87
  },
  "bookings": [
    {
      "booking_id": "AMB-2026-123456",
      "hbl_number": "HBL-AMG-1737489600",
      "status": "CONFIRMED",
      "booking_type": "LCL_IMPORT",
      "customer_name": "ABC Trading Inc",
      "origin": "Shanghai",
      "destination": "New York",
      "created_at": "2026-01-21T21:30:00Z",
      "total_amount": 1320.00
    },
    {
      "booking_id": "AMB-2026-123457",
      "hbl_number": "HBL-AMG-1737489700",
      "status": "CONFIRMED",
      "booking_type": "LCL_IMPORT",
      "customer_name": "Global Imports Corp",
      "origin": "Shenzhen",
      "destination": "Los Angeles",
      "created_at": "2026-01-20T14:22:00Z",
      "total_amount": 2450.00
    }
  ]
}
```

---

## Update Booking

Modify booking details before shipment departure.

### Endpoint
`PATCH /v1/bookings/{booking_id}`

### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `api_key` | string | ✅ Yes | API authentication key |
| `booking_id` | string | ✅ Yes | Booking ID to update |
| `shipper` | object | No | Updated shipper information |
| `consignee` | object | No | Updated consignee information |
| `cargo_details` | object | No | Updated cargo details |
| `special_instructions` | string | No | Special handling instructions |
| `notify_party` | object | No | Notify party information |

### Request Example

```json
{
  "api_key": "sk_live_abc123xyz789",
  "booking_id": "AMB-2026-123456",
  "consignee": {
    "contact_name": "Michael Johnson",
    "phone": "+971-4-555-9999"
  },
  "special_instructions": "Deliver to warehouse dock 3"
}
```

### Success Response (HTTP 200)

```json
{
  "success": true,
  "booking_id": "AMB-2026-123456",
  "updated_at": "2026-01-22T10:15:00Z",
  "message": "Booking updated successfully"
}
```

### Modification Restrictions

⚠️ **Cannot modify after:**
- Shipment has departed origin
- Booking status is `IN_TRANSIT`
- Booking is `CANCELLED`
- Goods are already delivered

---

## Confirm Booking

Confirm booking, process payment, and trigger shipment processing.

### Endpoint
`POST /v1/bookings/{booking_id}/confirm`

### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `api_key` | string | ✅ Yes | API authentication key |
| `booking_id` | string | ✅ Yes | Booking ID to confirm |
| `confirm_charges` | boolean | ✅ Yes | Must be `true` to acknowledge charges |
| `payment_method_id` | string | No | Stripe payment method ID (for saved methods) |

### Request Example

```json
{
  "api_key": "sk_live_abc123xyz789",
  "booking_id": "AMB-2026-123456",
  "confirm_charges": true,
  "payment_method_id": "pm_1234567890abcdef"
}
```

### Success Response (HTTP 200)

```json
{
  "success": true,
  "booking_id": "AMB-2026-123456",
  "status": "CONFIRMED",
  "confirmed_at": "2026-01-22T11:30:00Z",
  "payment": {
    "status": "PAID",
    "amount": 1320.00,
    "currency": "USD",
    "payment_method": "CREDIT_CARD",
    "transaction_id": "txn_abc123xyz789"
  },
  "next_steps": [
    "Shipment processing initiated",
    "Carrier booking in progress",
    "BOL generation scheduled",
    "You will receive updates via email"
  ]
}
```

---

## Cancel Booking

Cancel a booking with refund processing based on cancellation policy.

### Endpoint
`DELETE /v1/bookings/{booking_id}`

### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `api_key` | string | ✅ Yes | API authentication key |
| `booking_id` | string | ✅ Yes | Booking ID to cancel |
| `cancellation_reason` | string | ✅ Yes | Reason for cancellation |
| `cancel_fully` | boolean | No | Cancel entire booking (default: true) |

### Request Example

```json
{
  "api_key": "sk_live_abc123xyz789",
  "booking_id": "AMB-2026-123456",
  "cancellation_reason": "Shipment delayed by customer",
  "cancel_fully": true
}
```

### Success Response (HTTP 200)

```json
{
  "success": true,
  "booking_id": "AMB-2026-123456",
  "status": "CANCELLED",
  "cancelled_at": "2026-01-23T09:45:00Z",
  "refund": {
    "status": "PROCESSING",
    "amount": 1320.00,
    "processing_time": "5-7 business days",
    "refund_id": "ref_xyz789abc123"
  },
  "cancellation_policy": {
    "refund_percentage": 100,
    "cancellation_fee": 0.00,
    "reason": "Cancelled before shipment departure - full refund"
  }
}
```

### Cancellation Policy

| Timing | Refund | Fee |
|--------|--------|-----|
| Before confirmation | 100% | $0 |
| After confirmation, before departure | 100% | $0 |
| After departure, before arrival | 50% | 50% of total |
| After arrival | 0% | Full amount |

---

## Document Management

### Get Documents

Retrieve all shipment documents with presigned download URLs.

#### Endpoint
`GET /v1/bookings/{booking_id}/documents`

#### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `api_key` | string | ✅ Yes | API authentication key |
| `booking_id` | string | ✅ Yes | Booking ID |
| `document_type` | string | No | Filter by type: `COMMERCIAL_INVOICE`, `PACKING_LIST`, `HOUSE_BILL_OF_LADING`, `CERTIFICATE_OF_ORIGIN` |

#### Success Response (HTTP 200)

```json
{
  "success": true,
  "booking_id": "AMB-2026-123456",
  "documents": [
    {
      "document_id": "doc_001",
      "document_type": "HOUSE_BILL_OF_LADING",
      "file_name": "HBL-AMG-1737489600.pdf",
      "file_size": 245678,
      "uploaded_at": "2026-01-22T12:00:00Z",
      "download_url": "https://files.freightflowpro.com/...",
      "expires_at": "2026-01-22T18:00:00Z"
    },
    {
      "document_id": "doc_002",
      "document_type": "COMMERCIAL_INVOICE",
      "file_name": "Commercial_Invoice_123456.pdf",
      "file_size": 128456,
      "uploaded_at": "2026-01-21T22:30:00Z",
      "download_url": "https://files.freightflowpro.com/...",
      "expires_at": "2026-01-22T18:00:00Z"
    }
  ]
}
```

### Upload Document

Upload supporting documents (Commercial Invoice, Packing List, etc.).

#### Endpoint
`POST /v1/bookings/{booking_id}/documents/upload`

#### Request Parameters (multipart/form-data)

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `api_key` | string | ✅ Yes | API authentication key |
| `booking_id` | string | ✅ Yes | Booking ID |
| `document_type` | string | ✅ Yes | Document type |
| `file` | file | ✅ Yes | Document file (PDF, JPG, PNG - max 10MB) |
| `description` | string | No | Optional document description |

#### Document Types
- `COMMERCIAL_INVOICE`
- `PACKING_LIST`
- `CERTIFICATE_OF_ORIGIN`
- `EXPORT_LICENSE`
- `INSURANCE_CERTIFICATE`
- `OTHER`

#### Success Response (HTTP 201)

```json
{
  "success": true,
  "document_id": "doc_003",
  "booking_id": "AMB-2026-123456",
  "document_type": "PACKING_LIST",
  "file_name": "Packing_List_v2.pdf",
  "file_size": 89234,
  "uploaded_at": "2026-01-23T14:20:00Z"
}
```

---

## Timeline & Events

Retrieve complete event history and timeline for a booking.

### Endpoint
`GET /v1/bookings/{booking_id}/timeline`

### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `api_key` | string | ✅ Yes | API authentication key |
| `booking_id` | string | ✅ Yes | Booking ID |

### Success Response (HTTP 200)

```json
{
  "success": true,
  "booking_id": "AMB-2026-123456",
  "events": [
    {
      "event_id": "evt_001",
      "event_type": "BOOKING_CREATED",
      "timestamp": "2026-01-21T21:30:00Z",
      "description": "Booking created from quote AGI/2026-0121-3456",
      "user": "john@abctrading.com"
    },
    {
      "event_id": "evt_002",
      "event_type": "BOOKING_CONFIRMED",
      "timestamp": "2026-01-22T11:30:00Z",
      "description": "Booking confirmed and payment processed",
      "user": "system"
    },
    {
      "event_id": "evt_003",
      "event_type": "CARRIER_BOOKED",
      "timestamp": "2026-01-22T13:45:00Z",
      "description": "Carrier booking confirmed - Vessel: EVER GIVEN",
      "user": "system"
    },
    {
      "event_id": "evt_004",
      "event_type": "DOCUMENT_UPLOADED",
      "timestamp": "2026-01-23T14:20:00Z",
      "description": "Document uploaded: Packing_List_v2.pdf",
      "user": "john@abctrading.com"
    },
    {
      "event_id": "evt_005",
      "event_type": "SHIPMENT_DEPARTED",
      "timestamp": "2026-02-05T08:00:00Z",
      "description": "Shipment departed from Shanghai",
      "location": "CNSHA"
    }
  ]
}
```

---

## Error Codes

### HTTP Status Codes

| Code | Status | Description |
|------|--------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid request parameters |
| 401 | Unauthorized | Invalid or missing API key |
| 403 | Forbidden | Access denied to resource |
| 404 | Not Found | Booking not found |
| 409 | Conflict | Booking state conflict |
| 422 | Unprocessable Entity | Validation error |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |

### Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "BOOKING_NOT_FOUND",
    "message": "Booking AMB-2026-999999 does not exist",
    "timestamp": "2026-01-23T15:30:00Z",
    "request_id": "req_abc123xyz789"
  }
}
```

### Common Error Codes

| Error Code | Description | Resolution |
|------------|-------------|------------|
| `INVALID_API_KEY` | API key is invalid or inactive | Verify your API key |
| `BOOKING_NOT_FOUND` | Booking ID does not exist | Check booking ID |
| `QUOTE_EXPIRED` | Referenced quote has expired | Generate new quote |
| `INVALID_BOOKING_TYPE` | Unsupported booking type | Use valid booking type |
| `MISSING_REQUIRED_FIELD` | Required field missing | Provide all required fields |
| `BOOKING_ALREADY_CONFIRMED` | Cannot modify confirmed booking | Cancel and rebook |
| `PAYMENT_FAILED` | Payment processing failed | Check payment method |
| `DOCUMENT_TOO_LARGE` | Document exceeds 10MB limit | Compress document |
| `UNSUPPORTED_FILE_TYPE` | Invalid file format | Use PDF, JPG, or PNG |
| `RATE_LIMIT_EXCEEDED` | Too many requests | Reduce request frequency |

---

## Booking Status Workflow

```
PENDING_CONFIRMATION
       ↓
   [Confirm Booking]
       ↓
   CONFIRMED
       ↓
   [Carrier Booking]
       ↓
  CARRIER_BOOKED
       ↓
   [Shipment Departs]
       ↓
   IN_TRANSIT
       ↓
   [Arrival at Port]
       ↓
   ARRIVED
       ↓
   [Final Delivery]
       ↓
   DELIVERED

   [Any Status] → [Cancel] → CANCELLED
```

---

## Webhooks (Coming Soon)

Subscribe to real-time booking events:
- `booking.created`
- `booking.confirmed`
- `booking.updated`
- `booking.cancelled`
- `shipment.departed`
- `shipment.in_transit`
- `shipment.arrived`
- `shipment.delivered`
- `document.uploaded`
- `payment.succeeded`
- `payment.failed`

---

## Best Practices

### Data Accuracy
✅ Provide complete and accurate shipper/consignee details
✅ Include all cargo specifications (HS codes, declared values)
✅ Use proper packaging type classifications
✅ Declare hazmat status accurately

### Document Management
✅ Upload all required documents before cargo ready date
✅ Use clear, descriptive file names
✅ Keep file sizes under 5MB when possible
✅ Upload documents in PDF format for best compatibility

### Booking Modifications
✅ Make changes as early as possible
✅ Confirm all details before confirmation
✅ Communicate special requirements upfront
✅ Maintain accurate contact information

### Error Handling
✅ Implement retry logic with exponential backoff
✅ Log all API requests and responses
✅ Monitor webhook delivery status
✅ Handle rate limits gracefully

---

## Support & Resources

### Technical Support
- **Email:** booking-support@amassgroup.com
- **Phone:** +1 (555) 123-4567
- **Hours:** Monday-Friday, 9 AM - 6 PM EST

### Additional Resources
- [Booking Integration Guide](https://docs.freightflowpro.com/booking-integration)
- [Postman Collection](https://www.postman.com/freightflow-bookings)
- [Webhook Setup Guide](https://docs.freightflowpro.com/webhooks)
- [API Changelog](https://docs.freightflowpro.com/changelog)

---

**Last Updated:** January 21, 2026
**API Version:** v1.0
**Documentation Version:** 1.0
