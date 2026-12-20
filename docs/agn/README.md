# AGN - Amass Global Network API Documentation Portal

**Version:** 1.0
**Portal URL:** `https://api.amassglobal.com`
**Last Updated:** December 27, 2025

---

## Overview

AGN (Amass Global Network) is the public API documentation portal for external developers and partners to integrate with Amass freight services. This documentation covers all publicly available APIs for:

- **LCL Ocean Freight Rates** - Get competitive Less than Container Load rates
- **Freight Quoting** - Instant quote generation for shipments
- **Shipment Tracking** - Real-time container and shipment status
- **Partner Integrations** - Connect your TMS or ERP systems

---

## Documentation Structure

```
agn/
├── README.md                    # This file - Portal overview
├── getting-started.md           # Quick start guide for developers
├── authentication.md            # API key management and auth flows
├── endpoints/
│   ├── rates.md                # Rate quote endpoints
│   ├── shipments.md            # Shipment management
│   └── tracking.md             # Tracking endpoints
├── sdks/
│   └── integration-guide.md    # SDK and integration examples
└── changelog.md                # API version history
```

---

## Quick Links

| Resource | Description |
|----------|-------------|
| [Getting Started](./getting-started.md) | First steps for new developers |
| [Authentication](./authentication.md) | API key setup and security |
| [Rate Endpoints](./endpoints/rates.md) | LCL rate quoting |
| [API Changelog](./changelog.md) | Version history and updates |

---

## API Base URLs

| Environment | Base URL |
|-------------|----------|
| Production | `https://api.amassglobal.com/v1` |
| Sandbox | `https://sandbox.amassglobal.com/v1` |

---

## Support

- **Technical Support:** api-support@amassglobal.com
- **Partnership Inquiries:** partners@amassglobal.com
- **Documentation Issues:** docs@amassglobal.com
