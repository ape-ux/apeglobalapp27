# FreightFlow Pro Frontend Architecture Plan
## Multi-Platform Ecosystem Design & Implementation Roadmap

**Version:** 1.0  
**Date:** January 10, 2026  
**Platforms:** 3 Frontend Applications + Shared Component Library

---

## 🎯 Executive Summary

**Vision:** Build a **unified frontend ecosystem** consisting of three distinct web applications, each serving different user personas while sharing a common design system and component library.

### **The Three Applications:**

1. **FreightFlow Pro** (Customer Portal) - B2C/B2B Customer Platform
2. **AGN API Portal** (Developer Portal) - External API Documentation & Management
3. **Amass Internal** (Operations Portal) - Internal Operations & Agent Management

### **Shared Infrastructure:**
- Design System & Component Library
- Authentication (Auth0/OAuth)
- Payment Processing (Stripe)
- API Gateway (Xano)
- Monitoring & Analytics

---

## 📋 Table of Contents

1. [Platform Overview](#platform-overview)
2. [FreightFlow Pro - Customer Portal](#freightflow-pro---customer-portal)
3. [AGN API Portal - Developer Platform](#agn-api-portal---developer-platform)
4. [Amass Internal - Operations Portal](#amass-internal---operations-portal)
5. [Shared Component Library](#shared-component-library)
6. [Technical Stack](#technical-stack)
7. [Implementation Roadmap](#implementation-roadmap)
8. [Infrastructure & Deployment](#infrastructure--deployment)

---

## 🏢 Platform Overview

### **Architecture Diagram**

```
┌─────────────────────────────────────────────────────────────────┐
│                     Shared Component Library                     │
│  ┌──────────────┬──────────────┬──────────────┬──────────────┐ │
│  │ Design System│ UI Components│ API Client   │ Auth Module  │ │
│  │ (Tailwind)   │ (React)      │ (Axios)      │ (Auth0)      │ │
│  └──────────────┴──────────────┴──────────────┴──────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│ FreightFlow   │    │   AGN API     │    │    Amass      │
│     Pro       │    │    Portal     │    │   Internal    │
├───────────────┤    ├───────────────┤    ├───────────────┤
│ Customer      │    │ Developer     │    │ Operations    │
│ Portal        │    │ Portal        │    │ Portal        │
├───────────────┤    ├───────────────┤    ├───────────────┤
│ - Quote       │    │ - API Docs    │    │ - Quote Mgmt  │
│ - Book        │    │ - API Keys    │    │ - Booking Mgmt│
│ - Track       │    │ - Analytics   │    │ - Agent Mgmt  │
│ - Pay         │    │ - Sandbox     │    │ - Finance     │
│ - Documents   │    │ - SDKs        │    │ - Reports     │
└───────────────┘    └───────────────┘    └───────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │   Xano Backend  │
                    │   API Gateway   │
                    └─────────────────┘
```

### **User Personas**

| Platform | Primary Users | Use Cases |
|----------|--------------|-----------|
| **FreightFlow Pro** | Importers, Exporters, E-commerce | Get quotes, book shipments, track cargo, pay invoices |
| **AGN API Portal** | Developers, TMS vendors, Integration partners | API documentation, sandbox testing, analytics |
| **Amass Internal** | Operations staff, Overseas agents, Finance team | Manage bookings, coordinate agents, financial reporting |

---

## 🚢 FreightFlow Pro - Customer Portal

### **Purpose**
Self-service freight platform for customers to get instant quotes, book shipments, track cargo, and manage their logistics end-to-end.

### **Target URL**
- Production: `https://app.freightflowpro.com`
- Staging: `https://staging.freightflowpro.com`

---

### **Feature Overview**

#### **1. Public Website (Marketing)**
**URL:** `https://www.freightflowpro.com`

**Pages:**
- Home - Hero, features, pricing preview
- How It Works - Process flow, benefits
- Pricing - Subscription tiers
- Resources - Blog, guides, case studies
- About Us - Company info, team
- Contact - Contact form, support

**Tech Stack:**
- Framework: Next.js 14 (SSG for SEO)
- Styling: Tailwind CSS
- Animations: Framer Motion
- Forms: React Hook Form
- CMS: Contentful (for blog)

---

#### **2. Authentication & Onboarding**

**Sign Up Flow:**
```
Step 1: Email & Password
  ↓
Step 2: Company Information
  - Company name
  - Industry type
  - Monthly shipment volume
  ↓
Step 3: Subscription Selection
  - Free Trial (30 days)
  - Starter ($99/mo)
  - Professional ($299/mo)
  - Enterprise (Custom)
  ↓
Step 4: Payment (Stripe)
  - Credit card info
  - Billing address
  ↓
Step 5: Email Verification
  ↓
Step 6: Onboarding Tutorial
  - Interactive product tour
  - Sample quote creation
```

**Auth Provider:** Auth0 or Xano Auth
**Features:**
- Email/password login
- Google OAuth
- Microsoft OAuth
- SSO for enterprise (SAML)
- Two-factor authentication
- Password reset flow

---

#### **3. Main Dashboard**

**Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│  [Logo]  Dashboard  Quotes  Bookings  Tracking  [Profile▼] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   Pending   │  │   Active    │  │  Completed  │        │
│  │   Quotes    │  │  Shipments  │  │  Shipments  │        │
│  │     12      │  │      8      │  │     156     │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
│                                                             │
│  Recent Activity                          Quick Actions    │
│  ┌─────────────────────────────────┐  ┌────────────────┐  │
│  │ ☐ Quote Q-2026-001234 created   │  │ + New Quote    │  │
│  │ ☐ Shipment APHU123 in transit   │  │ + New Booking  │  │
│  │ ☐ Invoice INV-456 paid           │  │ 📊 Reports     │  │
│  └─────────────────────────────────┘  └────────────────┘  │
│                                                             │
│  Shipments in Transit (Map View)                           │
│  ┌───────────────────────────────────────────────────────┐ │
│  │         [Interactive World Map with Pins]             │ │
│  │   CNSHA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━→ USMIA   │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

**Widgets:**
1. **Stats Cards** - Pending quotes, active shipments, completed shipments
2. **Activity Feed** - Recent actions, status updates
3. **Quick Actions** - New quote, new booking, reports
4. **Shipment Map** - Real-time tracking visualization
5. **Notifications** - Important alerts, reminders
6. **Upcoming Deliveries** - ETAs for active shipments

---

#### **4. Quote Module**

**Quote Creation Wizard:**

**Step 1: Shipment Type**
```
┌─────────────────────────────────────────────────────┐
│  Select Shipment Type                               │
│                                                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐         │
│  │   🚢     │  │   🚛     │  │   📦     │         │
│  │   LCL    │  │   FCL    │  │   FTL    │         │
│  │  Ocean   │  │  Ocean   │  │  Truck   │         │
│  └──────────┘  └──────────┘  └──────────┘         │
│                                                     │
│  ┌──────────┐  ┌──────────┐                        │
│  │   🏗️     │  │   ✈️     │                        │
│  │ Drayage  │  │   Air    │  (Coming Soon)        │
│  │Container │  │  Freight │                        │
│  └──────────┘  └──────────┘                        │
└─────────────────────────────────────────────────────┘
```

**Step 2: Origin & Destination**
```
┌─────────────────────────────────────────────────────┐
│  Origin                          Destination        │
│  ┌─────────────────────┐        ┌────────────────┐ │
│  │ 🇨🇳 China           │        │ 🇺🇸 USA        │ │
│  │ Shanghai            │   →    │ Miami, FL      │ │
│  │ CNSHA               │        │ 33166          │ │
│  └─────────────────────┘        └────────────────┘ │
│                                                     │
│  ☐ Include pickup from supplier                    │
│  ☐ Include delivery to warehouse                   │
└─────────────────────────────────────────────────────┘
```

**Step 3: Cargo Details**
```
┌─────────────────────────────────────────────────────┐
│  Cargo Information                                  │
│                                                     │
│  Volume (CBM)    [  5.5  ]   Weight (kg) [ 850  ]  │
│                                                     │
│  Commodity       [Electronics Equipment       ▼]   │
│                                                     │
│  ☐ Hazardous Materials                             │
│  ☐ Refrigerated (Reefer)                           │
│  ☐ Oversized/Heavy                                 │
│                                                     │
│  Special Instructions                               │
│  ┌─────────────────────────────────────────────┐   │
│  │ Fragile items - handle with care           │   │
│  └─────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

**Step 4: Quote Results**
```
┌──────────────────────────────────────────────────────────┐
│  Your Quotes (3 results)                      Sort: Price│
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ ⭐ RECOMMENDED                                     │ │
│  │ Amass Global Network - Standard LCL               │ │
│  │                                                    │ │
│  │ $1,785.50 USD              32 days transit        │ │
│  │                                                    │ │
│  │ ✓ Origin charges included   ✓ IPI drayage        │ │
│  │ ✓ Door delivery             ✓ Tracking included  │ │
│  │                                                    │ │
│  │ [View Details]  [Book Now]                        │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ ExFreight Competitive Rate                         │ │
│  │ $1,650.00 USD              35 days transit        │ │
│  │ [View Details]  [Book Now]                        │ │
│  └────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

**Quote Details Modal:**
```
┌──────────────────────────────────────────────────────┐
│  Quote Details - Q-2026-001234        [×]            │
├──────────────────────────────────────────────────────┤
│  Route: Shanghai → Miami                             │
│  Valid Until: Jan 17, 2026                           │
│                                                      │
│  Cost Breakdown                                      │
│  ┌────────────────────────────────────────────────┐ │
│  │ Origin Charges              $125.00            │ │
│  │  • CFS Handling                     $85.00     │ │
│  │  • Documentation Fee                $40.00     │ │
│  │                                                │ │
│  │ Ocean Freight               $850.00            │ │
│  │  • 5.5 CBM @ $85/CBM               $467.50     │ │
│  │  • Freight ton pricing              $382.50    │ │
│  │                                                │ │
│  │ Destination Charges         $810.50            │ │
│  │  • Terminal Handling                $185.00    │ │
│  │  • IPI Drayage (Port→33166)        $165.50     │ │
│  │  • STG Fees                          $45.00    │ │
│  │  • Customs Clearance                $415.00    │ │
│  │                                                │ │
│  │ Total                     $1,785.50            │ │
│  └────────────────────────────────────────────────┘ │
│                                                      │
│  [Download PDF]  [Email Quote]  [Book Shipment]     │
└──────────────────────────────────────────────────────┘
```

---

#### **5. Booking Module**

**Booking Form:**
```
┌──────────────────────────────────────────────────────┐
│  New Booking - Quote Q-2026-001234                   │
├──────────────────────────────────────────────────────┤
│  Shipper Information                                 │
│  Company      [Acme Corp                        ]    │
│  Contact      [John Smith                       ]    │
│  Email        [john@acme.com                    ]    │
│  Phone        [+1 305-555-0100                  ]    │
│  Address      [123 Main St, Miami, FL 33166    ]    │
│                                                      │
│  Consignee Information                               │
│  Company      [ABC Imports                      ]    │
│  Contact      [Jane Doe                         ]    │
│  Email        [jane@abc.com                     ]    │
│  Phone        [+86 21-5555-0200                 ]    │
│  Address      [456 Nanjing Rd, Shanghai, China ]    │
│                                                      │
│  Cargo Details                                       │
│  Commodity    [Electronics Equipment            ]    │
│  HS Code      [8471.60.90                       ]    │
│  Value        [$12,500.00 USD                   ]    │
│                                                      │
│  Documents Upload                                    │
│  ☑ Commercial Invoice (invoice.pdf)                 │
│  ☑ Packing List (packing-list.xlsx)                 │
│  ☐ Certificate of Origin                            │
│                                                      │
│  [Cancel]  [Save Draft]  [Submit Booking]           │
└──────────────────────────────────────────────────────┘
```

**Booking Confirmation:**
```
┌──────────────────────────────────────────────────────┐
│  ✓ Booking Confirmed!                                │
│                                                      │
│  Booking Number: BK-2026-001234                      │
│  HBL Number: AMASS123456789                          │
│                                                      │
│  Next Steps:                                         │
│  1. ☐ Payment due by Jan 12, 2026                   │
│  2. ☐ Cargo ready date: Jan 15, 2026                │
│  3. ☐ Upload final documents (if needed)            │
│                                                      │
│  Estimated Timeline:                                 │
│  • Pickup: Jan 15, 2026                              │
│  • ETD: Feb 01, 2026                                 │
│  • ETA: Mar 05, 2026                                 │
│  • Delivery: Mar 07, 2026                            │
│                                                      │
│  [View Booking]  [Make Payment]  [Download Docs]    │
└──────────────────────────────────────────────────────┘
```

---

#### **6. Tracking Module**

**Tracking Dashboard:**
```
┌──────────────────────────────────────────────────────────────┐
│  Track Shipment                              [Search: HBL#] │
├──────────────────────────────────────────────────────────────┤
│  Shipment: AMASS123456789                    Status: 🚢 In Transit
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Origin              →  In Transit  →  Destination     │ │
│  │  CNSHA (Shanghai)        PACIFIC          USMIA (Miami)│ │
│  │  ✓ Completed             ● Current        ○ Pending    │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  Current Location: Pacific Ocean                            │
│  Last Update: Jan 10, 2026 10:30 AM EST                     │
│  ETA: Mar 05, 2026                                           │
│                                                              │
│  Timeline                                                    │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ ✓ Jan 15  Cargo picked up from supplier                │ │
│  │ ✓ Jan 20  Arrived at Shanghai CFS                      │ │
│  │ ✓ Feb 01  Container loaded on vessel MV Ocean Express  │ │
│  │ ✓ Feb 01  Vessel departed Shanghai                     │ │
│  │ ● Feb 25  Vessel in transit (60% complete)             │ │
│  │ ○ Mar 05  ETA Miami Port                               │ │
│  │ ○ Mar 06  Customs clearance                            │ │
│  │ ○ Mar 07  Delivery to warehouse                        │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  Container Details                                           │
│  Container #: APHU1234567                                   │
│  Size: 40' HC                                                │
│  Type: Dry Container                                         │
│  Seal #: SEAL789456                                          │
│                                                              │
│  STG Information                                             │
│  Available for Pickup: No                                    │
│  Last Free Day: Mar 12, 2026                                 │
│  Warehouse: STG Miami CFS                                    │
│  Holds: None                                                 │
│                                                              │
│  [Get Updates via Email]  [Download BOL]  [Contact Support] │
└──────────────────────────────────────────────────────────────┘
```

---

#### **7. Payment & Invoicing**

**Invoice View:**
```
┌──────────────────────────────────────────────────────┐
│  Invoice #INV-2026-001234               Status: Due  │
├──────────────────────────────────────────────────────┤
│  Bill To: Acme Corp                                  │
│  Date: Jan 10, 2026                                  │
│  Due Date: Jan 17, 2026                              │
│                                                      │
│  Description                          Amount         │
│  ──────────────────────────────────────────────     │
│  Shipment BK-2026-001234             $1,785.50      │
│   • Ocean Freight                       $850.00     │
│   • Origin Charges                      $125.00     │
│   • Destination Charges                 $810.50     │
│                                                      │
│  Subtotal                             $1,785.50      │
│  Tax (0%)                                  $0.00     │
│  ──────────────────────────────────────────────     │
│  Total Due                           $1,785.50      │
│                                                      │
│  Payment Methods                                     │
│  ● Credit Card (Visa •••• 4242)                      │
│  ○ Bank Transfer                                     │
│  ○ PayPal                                            │
│                                                      │
│  [Pay Now]  [Download PDF]  [Email Invoice]         │
└──────────────────────────────────────────────────────┘
```

**Stripe Payment Modal:**
```
┌──────────────────────────────────────────────────────┐
│  Pay Invoice - $1,785.50                             │
├──────────────────────────────────────────────────────┤
│  Card Number                                         │
│  [4242 4242 4242 4242                          ]     │
│                                                      │
│  Expiry        CVV                                   │
│  [12 / 28 ]   [123]                                  │
│                                                      │
│  Name on Card                                        │
│  [John Smith                                    ]    │
│                                                      │
│  Billing Address                                     │
│  [123 Main St                                   ]    │
│  [Miami, FL 33166                               ]    │
│                                                      │
│  ☑ Save card for future payments                    │
│                                                      │
│  [Cancel]  [Pay $1,785.50]                          │
│                                                      │
│  🔒 Secured by Stripe                                │
└──────────────────────────────────────────────────────┘
```

---

#### **8. Documents Center**

**Document Library:**
```
┌──────────────────────────────────────────────────────────┐
│  Documents                  [🔍 Search]  [+ Upload]      │
├──────────────────────────────────────────────────────────┤
│  Shipment: BK-2026-001234                                │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ 📄 House Bill of Lading (HBL)                      │ │
│  │    AMASS123456789.pdf                   2.1 MB     │ │
│  │    Updated: Feb 01, 2026                           │ │
│  │    [View] [Download] [Share]                       │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ 📊 Commercial Invoice                              │ │
│  │    Invoice-001234.pdf                   856 KB     │ │
│  │    Updated: Jan 15, 2026                           │ │
│  │    [View] [Download] [Share]                       │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ 📋 Packing List                                    │ │
│  │    Packing-List.xlsx                    124 KB     │ │
│  │    Updated: Jan 15, 2026                           │ │
│  │    [View] [Download] [Share]                       │ │
│  └────────────────────────────────────────────────────┘ │
│                                                          │
│  ┌────────────────────────────────────────────────────┐ │
│  │ 📜 Arrival Notice                                  │ │
│  │    Arrival-Notice.pdf                   512 KB     │ │
│  │    Updated: Mar 05, 2026                           │ │
│  │    [View] [Download] [Share]                       │ │
│  └────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────┘
```

---

#### **9. Settings & Profile**

**Account Settings:**
- **Profile** - User info, avatar, contact details
- **Company** - Company name, address, tax ID
- **Team** - Add/remove team members, roles
- **Notifications** - Email/SMS preferences
- **Integrations** - TMS/WMS connections, API keys
- **Billing** - Subscription plan, payment methods, invoices
- **Security** - Password, 2FA, sessions

---

### **FreightFlow Pro Tech Stack**

```yaml
Framework: Next.js 14 (App Router)
UI Library: React 18
Styling: Tailwind CSS v4
Component Library: shadcn/ui
State Management: Zustand
Forms: React Hook Form + Zod
Data Fetching: React Query (TanStack Query)
Charts: Recharts
Maps: Mapbox GL JS
Tables: TanStack Table
Date Picker: React Day Picker
File Upload: react-dropzone
Auth: Auth0 or NextAuth.js
Payments: Stripe Elements
API Client: Axios
Testing: Jest + React Testing Library
E2E Testing: Playwright
```

---

## 💻 AGN API Portal - Developer Platform

### **Purpose**
Developer portal for external customers to access API documentation, manage API keys, view analytics, and test endpoints in sandbox environment.

### **Target URL**
- Production: `https://developer.amassglobal.com`
- Staging: `https://developer-staging.amassglobal.com`

---

### **Feature Overview**

#### **1. Landing Page**

```
┌─────────────────────────────────────────────────────────────┐
│  [AGN Logo]  Docs  Guides  API Reference  Pricing  [Login] │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│           Freight API for the Modern World                  │
│                                                             │
│      Build logistics apps with a single API                 │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ POST /v1/quotes/lcl/import                           │  │
│  │ {                                                    │  │
│  │   "origin": "CNSHA",                                 │  │
│  │   "destination": "33166",                            │  │
│  │   "cbm": 5.5                                         │  │
│  │ }                                                    │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  [Get Started - Free]  [View Documentation]                 │
│                                                             │
│  ✓ 100 free quotes/month    ✓ No credit card required      │
│  ✓ Complete landed cost     ✓ Real-time tracking           │
└─────────────────────────────────────────────────────────────┘
```

---

#### **2. Interactive API Documentation**

**Swagger/OpenAPI UI:**
```
┌─────────────────────────────────────────────────────────────┐
│  AGN API v1.0                    [Authorize 🔑]            │
├─────────────────────────────────────────────────────────────┤
│  Sidebar                         Main Content               │
│  ┌────────────┐  ┌──────────────────────────────────────┐  │
│  │ Getting    │  │ POST /v1/quotes/lcl/import           │  │
│  │ Started    │  │                                      │  │
│  │            │  │ Get LCL import freight quotes        │  │
│  │ Auth       │  │                                      │  │
│  │            │  │ Parameters                           │  │
│  │ Quotes  ▼  │  │ ┌──────────────────────────────────┐ │  │
│  │  • LCL     │  │ │ origin         object  Required  │ │  │
│  │  • FCL     │  │ │ destination    object  Required  │ │  │
│  │  • FTL     │  │ │ cargo          object  Required  │ │  │
│  │  • Drayage │  │ │ services       object  Optional  │ │  │
│  │            │  │ └──────────────────────────────────┘ │  │
│  │ Bookings   │  │                                      │  │
│  │            │  │ Request Body (application/json)      │  │
│  │ Tracking   │  │ ┌──────────────────────────────────┐ │  │
│  │            │  │ │ {                                │ │  │
│  │ Webhooks   │  │ │   "origin": {                    │ │  │
│  │            │  │ │     "country": "CN",             │ │  │
│  │ Errors     │  │ │     "city": "Shanghai"           │ │  │
│  │            │  │ │   },                             │ │  │
│  └────────────┘  │ │   "destination": {               │ │  │
│                  │ │     "country": "US",             │ │  │
│                  │ │     "zip": "33166"               │ │  │
│                  │ │   },                             │ │  │
│                  │ │   "cargo": {                     │ │  │
│                  │ │     "cbm": 5.5,                  │ │  │
│                  │ │     "weight_kg": 850             │ │  │
│                  │ │   }                              │ │  │
│                  │ │ }                                │ │  │
│                  │ └──────────────────────────────────┘ │  │
│                  │                                      │  │
│                  │ [Try it out]                         │  │
│                  │                                      │  │
│                  │ Responses                            │  │
│                  │ 200 Success                          │  │
│                  │ 400 Bad Request                      │  │
│                  │ 401 Unauthorized                     │  │
│                  └──────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

#### **3. Developer Dashboard**

```
┌─────────────────────────────────────────────────────────────┐
│  [Logo]  Overview  API Keys  Analytics  Billing  [Profile] │
├─────────────────────────────────────────────────────────────┤
│  Dashboard                                                  │
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   API Calls  │  │    Quotes    │  │   Success    │     │
│  │     Today    │  │  This Month  │  │     Rate     │     │
│  │     1,247    │  │     458      │  │    99.8%     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                             │
│  API Usage (Last 30 Days)                                   │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  [Line Chart: API Calls over Time]                    │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Recent API Calls                                           │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ POST /v1/quotes/lcl/import    200  125ms  Jan 10 10:30│ │
│  │ GET  /v1/tracking/AMASS123    200   45ms  Jan 10 10:28│ │
│  │ POST /v1/bookings             201  340ms  Jan 10 10:25│ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  API Keys                                                   │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Production  pk_live_••••••••4242  [Revoke]            │ │
│  │ Sandbox     pk_test_••••••••1234  [Revoke]            │ │
│  │                                                        │ │
│  │ [+ Create New Key]                                     │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

#### **4. API Key Management**

```
┌─────────────────────────────────────────────────────────────┐
│  API Keys                                     [+ New Key]   │
├─────────────────────────────────────────────────────────────┤
│  Active Keys                                                │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Production Key                              ⚠️ Live   │ │
│  │ pk_live_1234567890abcdefghijklmnop                    │ │
│  │                                                        │ │
│  │ Created: Dec 15, 2025                                  │ │
│  │ Last Used: 2 hours ago                                 │ │
│  │ Permissions: All endpoints                             │ │
│  │                                                        │ │
│  │ [👁️ View] [🔄 Rotate] [🗑️ Delete]                      │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Sandbox Key                              🧪 Test      │ │
│  │ pk_test_0987654321zyxwvutsrqponml                     │ │
│  │                                                        │ │
│  │ Created: Dec 15, 2025                                  │ │
│  │ Last Used: Never                                       │ │
│  │ Permissions: All endpoints                             │ │
│  │                                                        │ │
│  │ [👁️ View] [🔄 Rotate] [🗑️ Delete]                      │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Security Best Practices                                    │
│  • Rotate keys every 90 days                                │
│  • Never share keys publicly                                │
│  • Use environment variables                                │
│  • Revoke unused keys                                       │
└─────────────────────────────────────────────────────────────┘
```

---

#### **5. Analytics Dashboard**

```
┌─────────────────────────────────────────────────────────────┐
│  Analytics                     [Last 30 Days ▼]            │
├─────────────────────────────────────────────────────────────┤
│  Overview                                                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │  12,458  │ │   458    │ │  99.8%   │ │  125ms   │      │
│  │ API Calls│ │  Quotes  │ │ Success  │ │Avg Latency│     │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│                                                             │
│  Requests by Endpoint                                       │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ POST /v1/quotes/lcl/import         8,234  (66%)       │ │
│  │ POST /v1/quotes/fcl                2,145  (17%)       │ │
│  │ GET  /v1/tracking/{id}             1,523  (12%)       │ │
│  │ POST /v1/bookings                    456   (4%)       │ │
│  │ Other                                100   (1%)       │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Response Times (P50, P95, P99)                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  [Line Chart: Latency over time]                      │ │
│  │  P50: 125ms   P95: 340ms   P99: 850ms                 │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Error Rate by Status Code                                  │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 200 OK              12,234  (98.2%)                    │ │
│  │ 400 Bad Request        156   (1.3%)                    │ │
│  │ 401 Unauthorized        45   (0.4%)                    │ │
│  │ 500 Server Error        23   (0.1%)                    │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

#### **6. Sandbox Environment**

**Interactive Playground:**
```
┌─────────────────────────────────────────────────────────────┐
│  API Playground                 [Environment: Sandbox ▼]   │
├─────────────────────────────────────────────────────────────┤
│  Endpoint                                                   │
│  [POST ▼] [/v1/quotes/lcl/import                        ]  │
│                                                             │
│  Headers                                                    │
│  Authorization: Bearer pk_test_•••••••1234                  │
│  Content-Type: application/json                             │
│                                                             │
│  Request Body                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ {                                                   │   │
│  │   "origin": {                                       │   │
│  │     "country": "CN",                                │   │
│  │     "city": "Shanghai",                             │   │
│  │     "unlocode": "CNSHA"                             │   │
│  │   },                                                │   │
│  │   "destination": {                                  │   │
│  │     "country": "US",                                │   │
│  │     "zip": "33166"                                  │   │
│  │   },                                                │   │
│  │   "cargo": {                                        │   │
│  │     "cbm": 5.5,                                     │   │
│  │     "weight_kg": 850                                │   │
│  │   }                                                 │   │
│  │ }                                                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  [Send Request]  [Clear]  [Load Example]                   │
│                                                             │
│  Response (200 OK - 145ms)                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ {                                                   │   │
│  │   "quote_id": "AMQ-TEST-001234",                    │   │
│  │   "total_usd": 1785.50,                             │   │
│  │   "transit_days": 32,                               │   │
│  │   "breakdown": { ... }                              │   │
│  │ }                                                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  [Copy cURL]  [Copy Code (JS/Python/PHP)]                  │
└─────────────────────────────────────────────────────────────┘
```

---

### **AGN API Portal Tech Stack**

```yaml
Framework: Next.js 14 (App Router)
UI Library: React 18
Styling: Tailwind CSS v4
Component Library: shadcn/ui
API Docs: Swagger UI / Scalar
Code Editor: Monaco Editor (VS Code)
Charts: Recharts
Syntax Highlighting: Prism.js
Markdown: react-markdown
State Management: Zustand
Auth: Same as FreightFlow Pro
```

---

## 🏢 Amass Internal - Operations Portal

### **Purpose**
Internal operations platform for Amass Global staff, overseas agents, and finance team to manage quotes, bookings, coordinate with agents, and generate financial reports.

### **Target URL**
- Production: `https://ops.amassglobal.com`
- Staging: `https://ops-staging.amassglobal.com`

---

### **User Roles**

| Role | Permissions |
|------|-------------|
| **Admin** | Full access to all modules |
| **Operations Manager** | Manage bookings, quotes, agents |
| **Agent** | View/update assigned shipments |
| **Finance** | Billing, invoicing, reports |
| **Customer Service** | View shipments, customer support |

---

### **Feature Overview**

#### **1. Operations Dashboard**

```
┌─────────────────────────────────────────────────────────────┐
│  [Logo]  Dashboard  Quotes  Bookings  Agents  Finance  [👤]│
├─────────────────────────────────────────────────────────────┤
│  Operations Dashboard                    Week of Jan 6-12   │
│                                                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │   45     │ │   128    │ │   $1.2M  │ │   38     │      │
│  │New Quotes│ │  Active  │ │ Revenue  │ │ Pending  │      │
│  │This Week │ │Shipments │ │This Month│ │ Actions  │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│                                                             │
│  Action Items                                               │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ ⚠️  15 quotes awaiting approval                       │ │
│  │ ⚠️   8 shipments require document review             │ │
│  │ ⚠️   5 payments overdue                               │ │
│  │ ℹ️  12 containers arriving this week                  │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Recent Activity                                            │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Quote Q-2026-001234 created by john@acme.com         │ │
│  │ Booking BK-2026-456 confirmed for CNSHA→USMIA         │ │
│  │ Container APHU123 arrived at Miami                    │ │
│  │ Payment received for Invoice INV-789                  │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Performance Metrics                                        │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Quote-to-Booking Conversion: 68% ↑                    │ │
│  │ On-Time Delivery Rate: 94% →                          │ │
│  │ Average Quote Response Time: 2.3 hours ↓              │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

#### **2. Quote Management**

**Quote Queue:**
```
┌─────────────────────────────────────────────────────────────┐
│  Quote Management        [Filter: Pending ▼]  [🔍 Search]  │
├─────────────────────────────────────────────────────────────┤
│  Tabs: [All] [Pending] [Approved] [Booked] [Expired]       │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Q-2026-001234              Status: Pending Approval   │ │
│  │ Shanghai → Miami  •  5.5 CBM  •  Electronics          │ │
│  │ Customer: Acme Corp (john@acme.com)                   │ │
│  │ Created: Jan 10, 2026 10:30 AM  •  Expires: Jan 17    │ │
│  │ Total: $1,785.50                                      │ │
│  │                                                        │ │
│  │ [View Details] [Approve] [Reject] [Request Changes]  │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Q-2026-001235              Status: Awaiting Documents │ │
│  │ Shenzhen → Los Angeles  •  12 CBM  •  Furniture       │ │
│  │ Customer: Beta Inc (jane@beta.com)                    │ │
│  │ Created: Jan 10, 2026 9:15 AM  •  Expires: Jan 17     │ │
│  │ Total: $2,450.00                                      │ │
│  │                                                        │ │
│  │ [View Details] [Request Docs] [Contact Customer]     │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

**Quote Detail View:**
```
┌─────────────────────────────────────────────────────────────┐
│  Quote Q-2026-001234                    [Edit] [Approve]   │
├─────────────────────────────────────────────────────────────┤
│  Customer Information                                       │
│  Company: Acme Corp                                         │
│  Contact: John Smith (john@acme.com)                        │
│  Phone: +1 305-555-0100                                     │
│                                                             │
│  Shipment Details                                           │
│  Route: Shanghai (CNSHA) → Miami (USMIA)                    │
│  Cargo: 5.5 CBM, 850 kg                                     │
│  Commodity: Electronics Equipment                           │
│  Service: Door-to-door                                      │
│                                                             │
│  Cost Breakdown                                             │
│  Origin Charges: $125.00                                    │
│  Ocean Freight: $850.00                                     │
│  Destination Charges: $810.50                               │
│  Total: $1,785.50                                           │
│                                                             │
│  Margin Analysis                                            │
│  Cost: $1,425.00                                            │
│  Markup: $360.50 (25.3%)                                    │
│  Profit: $360.50                                            │
│                                                             │
│  Internal Notes                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Customer is price-sensitive. Competitor quote was   │   │
│  │ $1,850. This is our best rate.                      │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Activity Log                                               │
│  • Jan 10 10:30 - Quote created via API                    │
│  • Jan 10 10:32 - Email sent to john@acme.com              │
│  • Jan 10 11:15 - Customer viewed quote                    │
│                                                             │
│  [Approve Quote] [Modify & Resend] [Reject]                │
└─────────────────────────────────────────────────────────────┘
```

---

#### **3. Booking Management**

**Booking Pipeline:**
```
┌─────────────────────────────────────────────────────────────┐
│  Bookings                [Filter: All ▼]  [Export CSV]     │
├─────────────────────────────────────────────────────────────┤
│  Pipeline View                                              │
│                                                             │
│  Pending (12)   │  Confirmed (45)  │  In Transit (128)     │
│  ─────────────────────────────────────────────────────      │
│                                                             │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────┐      │
│  │ BK-001234   │   │ BK-001235   │   │ BK-001236   │      │
│  │ Acme Corp   │   │ Beta Inc    │   │ Gamma Ltd   │      │
│  │ CNSHA→USMIA │   │ CNSZX→USLAX │   │ CNYTN→USNYC │      │
│  │ 5.5 CBM     │   │ 12 CBM      │   │ 8 CBM       │      │
│  │ ETD: Feb 1  │   │ ETD: Feb 5  │   │ ETA: Feb 15 │      │
│  └─────────────┘   └─────────────┘   └─────────────┘      │
│                                                             │
│  Delivered (89) │  Cancelled (3)                            │
│  ─────────────────────────────────                          │
│                                                             │
│  [Drag cards to move between stages]                        │
└─────────────────────────────────────────────────────────────┘
```

**Booking Detail:**
```
┌─────────────────────────────────────────────────────────────┐
│  Booking BK-2026-001234           Status: In Transit        │
├─────────────────────────────────────────────────────────────┤
│  Customer: Acme Corp (john@acme.com)                        │
│  HBL: AMASS123456789                                        │
│  MBL: MAEU987654321                                         │
│                                                             │
│  Route                                                      │
│  CNSHA (Shanghai) → USMIA (Miami)                           │
│  Vessel: MV Ocean Express (Voyage OE-2026-03)               │
│  ETD: Feb 01, 2026  •  ETA: Mar 05, 2026                   │
│                                                             │
│  Cargo                                                      │
│  5.5 CBM, 850 kg                                            │
│  Electronics Equipment (HS Code: 8471.60.90)                │
│  Container: APHU1234567 (40' HC Dry)                        │
│                                                             │
│  Parties                                                    │
│  Shipper: XYZ Manufacturing (Shanghai)                      │
│  Consignee: Acme Corp (Miami)                               │
│  Notify: Same as consignee                                  │
│                                                             │
│  Documents                                                  │
│  ☑ Commercial Invoice                                      │
│  ☑ Packing List                                            │
│  ☑ Bill of Lading                                          │
│  ☐ Certificate of Origin (Pending)                         │
│                                                             │
│  Financial                                                  │
│  Total Charges: $1,785.50                                   │
│  Payment Status: Paid (Invoice INV-2026-001234)             │
│  Payment Date: Jan 12, 2026                                 │
│                                                             │
│  Agent Coordination                                         │
│  Origin Agent: Shanghai Office (agent-sh@amass.com)         │
│  Last Update: Container loaded on vessel                    │
│                                                             │
│  Destination Agent: Miami Office (agent-mia@amass.com)      │
│  Action Required: Arrange customs clearance                 │
│                                                             │
│  [Update Status] [Add Note] [Contact Agent] [Generate Doc] │
└─────────────────────────────────────────────────────────────┘
```

---

#### **4. Agent Management**

**Agent Directory:**
```
┌─────────────────────────────────────────────────────────────┐
│  Agents                   [🔍 Search]  [+ Add Agent]       │
├─────────────────────────────────────────────────────────────┤
│  Filters: [All Regions] [Active] [Performance: High]        │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 🇨🇳 Shanghai Office                                    │ │
│  │ Contact: Li Wei (agent-sh@amass.com)                  │ │
│  │ Phone: +86 21-5555-0100                               │ │
│  │                                                        │ │
│  │ Active Shipments: 45                                   │ │
│  │ Performance Score: 98% (Excellent)                     │ │
│  │ Avg Response Time: 2.1 hours                           │ │
│  │                                                        │ │
│  │ Services: CFS, Documentation, Customs                  │ │
│  │                                                        │ │
│  │ [View Details] [Contact] [Assign Shipment]            │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 🇺🇸 Miami Office                                       │ │
│  │ Contact: Maria Garcia (agent-mia@amass.com)           │ │
│  │ Phone: +1 305-555-0200                                │ │
│  │                                                        │ │
│  │ Active Shipments: 38                                   │ │
│  │ Performance Score: 96% (Excellent)                     │ │
│  │ Avg Response Time: 1.8 hours                           │ │
│  │                                                        │ │
│  │ Services: Drayage, Customs, Warehousing               │ │
│  │                                                        │ │
│  │ [View Details] [Contact] [Assign Shipment]            │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

**Agent Performance Dashboard:**
```
┌─────────────────────────────────────────────────────────────┐
│  Agent Performance - Shanghai Office          [Export PDF] │
├─────────────────────────────────────────────────────────────┤
│  Period: Last 30 Days                                       │
│                                                             │
│  Key Metrics                                                │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │   98%    │ │  2.1 hrs │ │   45     │ │   $45K   │      │
│  │On-Time   │ │ Response │ │  Active  │ │ Revenue  │      │
│  │ Delivery │ │   Time   │ │Shipments │ │Generated │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│                                                             │
│  Shipment Volume Trend                                      │
│  ┌───────────────────────────────────────────────────────┐ │
│  │  [Line Chart: Shipments over time]                    │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Issue Resolution                                           │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Total Issues: 8                                        │ │
│  │ Resolved: 7 (87.5%)                                    │ │
│  │ Pending: 1                                             │ │
│  │ Avg Resolution Time: 4.2 hours                         │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Customer Feedback                                          │
│  ⭐⭐⭐⭐⭐ 4.8/5.0 (Based on 23 reviews)                      │
└─────────────────────────────────────────────────────────────┘
```

---

#### **5. Finance & Reporting**

**Financial Dashboard:**
```
┌─────────────────────────────────────────────────────────────┐
│  Finance                    [Period: January 2026 ▼]       │
├─────────────────────────────────────────────────────────────┤
│  Revenue Overview                                           │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│  │   $1.2M      │ │   $285K      │ │   31.2%      │        │
│  │ Total Revenue│ │ Total Profit │ │ Profit Margin│        │
│  └──────────────┘ └──────────────┘ └──────────────┘        │
│                                                             │
│  Revenue by Service                                         │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ LCL Import         $680K  (57%)                        │ │
│  │ LCL Export         $320K  (27%)                        │ │
│  │ FCL                $150K  (13%)                        │ │
│  │ Drayage             $50K   (4%)                        │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Outstanding Invoices                                       │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Total Outstanding: $125,450                            │ │
│  │ 0-30 days: $85,000 (68%)                               │ │
│  │ 31-60 days: $32,450 (26%)                              │ │
│  │ 60+ days: $8,000 (6%) ⚠️                               │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  Top Customers (by Revenue)                                 │
│  1. Acme Corp - $45,230                                     │
│  2. Beta Inc - $38,560                                      │
│  3. Gamma Ltd - $32,110                                     │
│                                                             │
│  [Generate Report] [Export to Excel] [Email Summary]       │
└─────────────────────────────────────────────────────────────┘
```

**Invoice Management:**
```
┌─────────────────────────────────────────────────────────────┐
│  Invoices               [Filter: Unpaid ▼]  [+ New Invoice]│
├─────────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────────────┐ │
│  │ INV-2026-001234           Status: Overdue ⚠️          │ │
│  │ Customer: Acme Corp                                   │ │
│  │ Amount: $1,785.50                                     │ │
│  │ Due Date: Jan 10, 2026 (3 days overdue)              │ │
│  │                                                        │ │
│  │ [Send Reminder] [View Invoice] [Record Payment]      │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ INV-2026-001235           Status: Paid ✓              │ │
│  │ Customer: Beta Inc                                    │ │
│  │ Amount: $2,450.00                                     │ │
│  │ Paid Date: Jan 08, 2026                               │ │
│  │                                                        │ │
│  │ [View Invoice] [Download PDF]                         │ │
│  └───────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

### **Amass Internal Tech Stack**

```yaml
Framework: Next.js 14 (App Router)
UI Library: React 18
Styling: Tailwind CSS v4
Component Library: shadcn/ui
State Management: Zustand
Tables: TanStack Table with server-side pagination
Forms: React Hook Form + Zod
Charts: Recharts
Date Range: React Day Picker
Kanban Board: dnd-kit
File Upload: react-dropzone
PDF Generation: jsPDF / Puppeteer
Excel Export: xlsx
Auth: Auth0 with role-based access
```

---

## 📦 Shared Component Library

### **Purpose**
Create a unified design system and component library shared across all three applications to ensure consistency, reduce duplication, and speed up development.

### **Package Name:** `@freightflow/ui`

---

### **Component Categories**

#### **1. Foundations**
- **Colors** - Brand colors, semantic colors, gradients
- **Typography** - Font families, sizes, weights
- **Spacing** - Margin/padding scales
- **Shadows** - Elevation system
- **Breakpoints** - Responsive design tokens
- **Icons** - Lucide React icon set

#### **2. Primitive Components**
- Button
- Input
- TextArea
- Select
- Checkbox
- Radio
- Switch
- Slider
- Avatar
- Badge
- Label
- Tooltip
- Popover
- Dialog/Modal
- Dropdown Menu
- Context Menu
- Toast/Notification

#### **3. Complex Components**
- **DataTable** - Sortable, filterable, paginated tables
- **Form** - Form builder with validation
- **DatePicker** - Date and date range selection
- **FileUpload** - Drag-and-drop file upload
- **Tabs** - Tabbed interfaces
- **Accordion** - Collapsible content
- **Card** - Content container
- **Breadcrumb** - Navigation trail
- **Pagination** - Page navigation
- **Progress** - Progress bars and indicators
- **Skeleton** - Loading placeholders
- **Empty State** - No data illustrations

#### **4. Business Components**
- **QuoteCard** - Display freight quotes
- **ShipmentCard** - Display shipment info
- **TrackingTimeline** - Shipment milestone timeline
- **PriceBreakdown** - Itemized cost display
- **LocationPicker** - City/port/zip selection
- **CargoPicker** - CBM/weight input
- **StatusBadge** - Shipment status indicator
- **InvoiceTable** - Invoice list display
- **AgentCard** - Agent information display

#### **5. Layout Components**
- **AppShell** - Application layout wrapper
- **Header** - Navigation header
- **Sidebar** - Collapsible sidebar navigation
- **Footer** - Page footer
- **Container** - Content container with max-width
- **Grid** - Responsive grid system
- **Stack** - Vertical/horizontal stack layout

---

### **Directory Structure**

```
@freightflow/ui/
├── src/
│   ├── components/
│   │   ├── primitives/
│   │   │   ├── Button/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Button.stories.tsx
│   │   │   │   ├── Button.test.tsx
│   │   │   │   └── index.ts
│   │   │   ├── Input/
│   │   │   └── ...
│   │   ├── complex/
│   │   │   ├── DataTable/
│   │   │   ├── Form/
│   │   │   └── ...
│   │   ├── business/
│   │   │   ├── QuoteCard/
│   │   │   ├── ShipmentCard/
│   │   │   └── ...
│   │   └── layout/
│   │       ├── AppShell/
│   │       ├── Header/
│   │       └── ...
│   ├── lib/
│   │   ├── api-client.ts       # Axios instance
│   │   ├── auth.ts             # Auth utilities
│   │   └── utils.ts            # Helper functions
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useToast.ts
│   │   └── ...
│   ├── styles/
│   │   ├── globals.css
│   │   └── theme.css
│   └── index.ts                # Main export
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

---

### **Usage Example**

```tsx
// In FreightFlow Pro
import { QuoteCard, Button, DataTable } from '@freightflow/ui';

function QuotesPage() {
  return (
    <div>
      <QuoteCard
        quoteId="Q-2026-001234"
        origin="CNSHA"
        destination="USMIA"
        total={1785.50}
        transitDays={32}
        onBook={() => console.log('Book')}
      />
      
      <DataTable
        columns={quoteColumns}
        data={quotes}
        pagination
        sorting
      />
    </div>
  );
}
```

---

## 🛠️ Technical Stack Summary

### **Frontend Frameworks**

| Application | Framework | Routing | Deployment |
|-------------|-----------|---------|------------|
| **FreightFlow Pro** | Next.js 14 | App Router | Vercel |
| **AGN API Portal** | Next.js 14 | App Router | Vercel |
| **Amass Internal** | Next.js 14 | App Router | Vercel |
| **Component Library** | React 18 | N/A | NPM Package |

### **Shared Technologies**

```yaml
UI Framework: React 18
Styling: Tailwind CSS v4
Component Library: shadcn/ui
State Management: Zustand
Form Handling: React Hook Form + Zod
Data Fetching: React Query (TanStack Query)
API Client: Axios
Testing: Jest + React Testing Library
E2E Testing: Playwright
Package Manager: pnpm
Monorepo: Turborepo
TypeScript: 5.3+
```

### **Backend Integration**

```yaml
API Gateway: Xano
Authentication: Auth0 (or Xano Auth)
Payment Processing: Stripe
File Storage: AWS S3
CDN: Cloudflare
Analytics: PostHog / Mixpanel
Error Tracking: Sentry
Monitoring: New Relic / Datadog
```

---

## 📅 Implementation Roadmap

### **Phase 1: Foundation (Weeks 1-4)**

#### **Week 1: Setup & Infrastructure**
- [ ] Create Turborepo monorepo
- [ ] Set up Next.js projects for all 3 apps
- [ ] Initialize shared component library (@freightflow/ui)
- [ ] Configure Tailwind CSS v4
- [ ] Set up TypeScript configs
- [ ] Configure ESLint + Prettier
- [ ] Set up Vercel deployment pipelines

#### **Week 2: Design System**
- [ ] Define color palette
- [ ] Typography system
- [ ] Spacing scale
- [ ] Shadow/elevation tokens
- [ ] Build 20 primitive components
- [ ] Storybook setup for component library
- [ ] Documentation site for design system

#### **Week 3: Auth & Layouts**
- [ ] Auth0 integration
- [ ] Login/signup pages for all apps
- [ ] AppShell layout component
- [ ] Header/sidebar navigation
- [ ] User profile dropdown
- [ ] Role-based access control (Amass Internal)

#### **Week 4: Shared API Client**
- [ ] Axios client configuration
- [ ] API error handling
- [ ] React Query setup
- [ ] Auth token management
- [ ] API hooks (useQuotes, useBookings, etc.)
- [ ] Loading states & error boundaries

**Milestone 1:** ✅ All 3 apps deployed with auth + basic navigation

---

### **Phase 2: FreightFlow Pro MVP (Weeks 5-8)**

#### **Week 5: Quote Module**
- [ ] Quote creation wizard (4 steps)
- [ ] Quote results page
- [ ] Quote details modal
- [ ] Save quote to favorites
- [ ] Email quote functionality
- [ ] Quote comparison view

#### **Week 6: Booking Module**
- [ ] Booking form (shipper/consignee)
- [ ] Document upload
- [ ] Booking confirmation
- [ ] Booking list/grid view
- [ ] Booking details page
- [ ] Edit/cancel booking

#### **Week 7: Tracking & Documents**
- [ ] Tracking page with timeline
- [ ] Container map visualization
- [ ] STG integration display
- [ ] Document library
- [ ] PDF viewer
- [ ] Document download/share

#### **Week 8: Payment & Testing**
- [ ] Invoice view
- [ ] Stripe payment integration
- [ ] Payment history
- [ ] Subscription management (Stripe Customer Portal)
- [ ] E2E testing with Playwright
- [ ] User acceptance testing

**Milestone 2:** ✅ FreightFlow Pro MVP ready for beta users

---

### **Phase 3: AGN API Portal (Weeks 9-10)**

#### **Week 9: Documentation**
- [ ] Landing page
- [ ] API documentation (Swagger UI)
- [ ] Getting started guide
- [ ] Interactive code examples
- [ ] SDK documentation
- [ ] Webhook guide

#### **Week 10: Developer Dashboard**
- [ ] Developer dashboard
- [ ] API key management
- [ ] Usage analytics
- [ ] API playground/sandbox
- [ ] Billing integration
- [ ] Support/contact form

**Milestone 3:** ✅ Developer portal live

---

### **Phase 4: Amass Internal (Weeks 11-14)**

#### **Week 11: Operations Dashboard**
- [ ] Dashboard with KPIs
- [ ] Quote management queue
- [ ] Quote approval workflow
- [ ] Internal notes system
- [ ] Activity feed

#### **Week 12: Booking & Agents**
- [ ] Booking pipeline (Kanban)
- [ ] Booking detail view
- [ ] Agent directory
- [ ] Agent performance dashboard
- [ ] Agent communication tools

#### **Week 13: Finance Module**
- [ ] Financial dashboard
- [ ] Invoice management
- [ ] Payment tracking
- [ ] Revenue reports
- [ ] Excel export functionality

#### **Week 14: Polish & Launch**
- [ ] User roles & permissions
- [ ] Audit logging
- [ ] Performance optimization
- [ ] Security audit
- [ ] Training documentation
- [ ] Internal rollout

**Milestone 4:** ✅ All platforms production-ready

---

### **Phase 5: Enhancement (Ongoing)**

- Mobile-responsive improvements
- Progressive Web App (PWA) features
- Real-time notifications (WebSockets)
- Advanced analytics
- White-label customization
- Multi-language support
- Accessibility (WCAG 2.1 AA)

---

## 🏗️ Infrastructure & Deployment

### **Hosting Architecture**

```
┌─────────────────────────────────────────────────────────┐
│                      Cloudflare                         │
│              (CDN, DNS, DDoS Protection)                │
└─────────────────┬───────────────────────────────────────┘
                  │
    ┌─────────────┼─────────────┐
    │             │             │
    ▼             ▼             ▼
┌─────────┐ ┌─────────┐ ┌─────────┐
│Vercel   │ │Vercel   │ │Vercel   │
│FreightF │ │AGN API  │ │Amass    │
│low Pro  │ │Portal   │ │Internal │
└────┬────┘ └────┬────┘ └────┬────┘
     │           │           │
     └───────────┼───────────┘
                 │
                 ▼
         ┌───────────────┐
         │  Xano Backend │
         │  API Gateway  │
         └───────┬───────┘
                 │
     ┌───────────┼───────────┐
     │           │           │
     ▼           ▼           ▼
┌─────────┐ ┌─────────┐ ┌─────────┐
│Postgres │ │  Redis  │ │   S3    │
│Database │ │  Cache  │ │Documents│
└─────────┘ └─────────┘ └─────────┘
```

### **Environments**

| Environment | URL Pattern | Purpose |
|-------------|-------------|---------|
| **Development** | localhost:3000 | Local development |
| **Staging** | staging.*.com | QA & testing |
| **Production** | *.com | Live customer-facing |

### **CI/CD Pipeline**

```yaml
# GitHub Actions Workflow
name: Deploy

on:
  push:
    branches: [main, staging, dev]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - Checkout code
      - Install dependencies (pnpm)
      - Run tests (Jest + Playwright)
      - Build applications
      - Deploy to Vercel
      - Run smoke tests
      - Notify Slack
```

---

## 📊 Success Metrics

### **Development Velocity**
- Component reuse rate: > 80%
- Time to build new feature: < 2 weeks
- Bug fix turnaround: < 24 hours
- Test coverage: > 85%

### **User Experience**
- Page load time: < 2 seconds
- Time to Interactive: < 3 seconds
- Lighthouse score: > 90
- Core Web Vitals: All green

### **Business Metrics**
- User activation rate: > 60%
- Feature adoption: > 40% (within 30 days)
- Support tickets: < 5% of active users
- Customer satisfaction: > 4.5/5

---

## ✅ Summary & Next Steps

### **What We're Building**

**Three interconnected platforms:**
1. **FreightFlow Pro** - Customer self-service portal
2. **AGN API Portal** - Developer documentation & management
3. **Amass Internal** - Operations & agent coordination

**Unified by:**
- Shared design system (@freightflow/ui)
- Common authentication (Auth0)
- Single API gateway (Xano)
- Consistent UX patterns

### **Technology Choices**

- **Framework:** Next.js 14 (proven, great DX, excellent performance)
- **Styling:** Tailwind CSS v4 (utility-first, customizable)
- **Components:** shadcn/ui (accessible, customizable, free)
- **State:** Zustand (simple, powerful)
- **Deployment:** Vercel (zero-config, edge network)

### **Timeline**

- **Week 1-4:** Foundation & component library
- **Week 5-8:** FreightFlow Pro MVP
- **Week 9-10:** AGN API Portal
- **Week 11-14:** Amass Internal
- **Total:** 14 weeks to full platform launch

### **Immediate Next Steps**

1. ✅ **Approve architecture & tech stack**
2. ✅ **Set up Turborepo monorepo**
3. ✅ **Create Next.js apps (3)**
4. ✅ **Initialize component library**
5. ✅ **Design Figma mockups** (optional but recommended)
6. ✅ **Kick off Week 1 development**

---

## 🚀 Let's Build This!

**You have:**
- ✅ Complete backend infrastructure (Xano)
- ✅ All API integrations (Amass, Maersk, Xenon, STG)
- ✅ Authentication (Auth0)
- ✅ Payment processing (Stripe)

**You need:**
- 🛠️ Frontend development (14 weeks)
- 🎨 UI/UX design (optional, can use shadcn defaults)
- 🧪 Quality assurance
- 📚 Documentation

**Expected outcome:**
- Modern, fast, beautiful web applications
- Unified design system
- Scalable architecture
- Production-ready in Q1 2026

---

**Ready to start building? Let's create the frontend that brings your vision to life! 🎯**
