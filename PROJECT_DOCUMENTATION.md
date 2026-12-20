# 🚢 FreightFlow Pro - Complete Project Documentation

> **Version:** 1.0.0  
> **Last Updated:** December 31, 2025  
> **Platform:** Xano (No-Code/Low-Code Backend) + React Frontend

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Directory Structure](#directory-structure)
4. [Backend (Xano)](#backend-xano)
   - [Database Tables](#database-tables)
   - [API Endpoints](#api-endpoints)
   - [Functions](#functions)
   - [AI Tools](#ai-tools)
   - [AI Agents](#ai-agents)
   - [MCP Servers](#mcp-servers)
   - [Scheduled Tasks](#scheduled-tasks)
5. [Frontend (ApeGlobal)](#frontend-apeglobal)
   - [Tech Stack](#tech-stack)
   - [Pages](#pages)
   - [Components](#components)
   - [Features](#features)
6. [Integrations](#integrations)
7. [API Schemas](#api-schemas)
8. [Development Workflow](#development-workflow)
9. [Deployment](#deployment)

---

## 📖 Project Overview

**FreightFlow Pro** is a comprehensive freight logistics management platform that combines AI-powered automation with traditional freight management capabilities. The system handles:

- **Quote Generation** - Automated freight rate quotes from multiple carriers
- **Shipment Booking** - LTL, LCL, and full container booking
- **Real-time Tracking** - Container and shipment tracking with STG integration
- **AI Agents** - Intelligent assistants for customer service, pricing, and dispatch
- **Customer Portal** - Self-service portal for customers to track quotes and shipments
- **Multi-tenant SaaS** - Support for multiple tenants with role-based access

### Key Features

| Feature | Description |
|---------|-------------|
| 🤖 **AI-Powered Agents** | Customer service, pricing, dispatch, and email parsing agents |
| 📊 **Rate Shopping** | Compare rates from TAI, Echo, Estes, and more |
| 🚚 **LTL/LCL Support** | Full support for Less-Than-Truckload and Less-Than-Container Load |
| 📧 **Email Automation** | Parse incoming quote requests and send automated responses |
| 🌐 **Multi-language** | i18n support for international operations |
| 📱 **Responsive UI** | Modern React dashboard with dark/light themes |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FreightFlow Pro                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────┐     ┌─────────────────────────────────┐   │
│  │   Frontend      │     │        Xano Backend             │   │
│  │   (ApeGlobal)   │────▶│  ┌─────────────────────────┐   │   │
│  │                 │     │  │      API Endpoints      │   │   │
│  │  - React 19     │     │  ├─────────────────────────┤   │   │
│  │  - TypeScript   │     │  │      Functions          │   │   │
│  │  - TailwindCSS  │     │  ├─────────────────────────┤   │   │
│  │  - React Router │     │  │      AI Tools           │   │   │
│  └─────────────────┘     │  ├─────────────────────────┤   │   │
│                          │  │      AI Agents          │   │   │
│  ┌─────────────────┐     │  ├─────────────────────────┤   │   │
│  │  External APIs  │◀───▶│  │      MCP Servers        │   │   │
│  │  - TAI TMS      │     │  ├─────────────────────────┤   │   │
│  │  - Echo Global  │     │  │      Scheduled Tasks    │   │   │
│  │  - Estes        │     │  └─────────────────────────┘   │   │
│  │  - Google Maps  │     │                               │   │
│  │  - SendGrid     │     │  ┌─────────────────────────┐   │   │
│  └─────────────────┘     │  │      PostgreSQL DB      │   │   │
│                          │  │      (Xano Managed)     │   │   │
│                          │  └─────────────────────────┘   │   │
│                          └─────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Directory Structure

```
Xano/
├── 📂 agents/                  # AI Agent definitions (18+ agents)
│   ├── booking/               # Booking-specific agents
│   ├── customer_service/      # Customer service agents
│   ├── dispatch/              # Dispatch management agents
│   ├── email_parser/          # Email parsing agents
│   ├── manager/               # Manager/supervisor agents
│   ├── pricing/               # Pricing calculation agents
│   └── triggers/              # Agent triggers
│
├── 📂 apis/                    # API endpoint groups (60+ groups)
│   ├── admin/                 # Admin management APIs
│   ├── auth/                  # Authentication APIs
│   ├── broker_tms_v_1_api_group/  # TAI TMS integration
│   ├── echo_global_logistics/     # Echo Global APIs
│   ├── estes_api/             # Estes Express APIs
│   ├── freight/               # Core freight operations
│   ├── pricing_agent/         # Pricing AI endpoints
│   ├── rates/                 # Rate management
│   ├── shipping_agent/        # Shipping AI endpoints
│   ├── stgusa/                # STG USA tracking
│   └── ...                    # 50+ more API groups
│
├── 📂 functions/               # Reusable backend functions (50+)
│   ├── admin/                 # Admin utilities
│   ├── api/                   # API helpers
│   ├── container_track/       # Container tracking
│   ├── door_delivery/         # Door delivery calculations
│   ├── echo/                  # Echo integration
│   ├── estes_api/             # Estes integration
│   ├── newton/                # AI/ML functions
│   ├── rates/                 # Rate calculation
│   ├── stg/                   # STG integration
│   └── tasks/                 # Background task functions
│
├── 📂 tools/                   # AI Agent tools (55+)
│   ├── Shipping tools         # Rate quotes, booking, tracking
│   ├── SEO tools              # Page analysis, recommendations
│   ├── Email tools            # Parsing, sending
│   ├── Calculation tools      # Freight class, costs
│   └── Integration tools      # External API tools
│
├── 📂 tables/                  # Database tables (100+)
│   ├── Core tables            # user, account, customer
│   ├── Quote tables           # quote, quote_item, quote_result
│   ├── Shipment tables        # shipment, shipment_event
│   ├── Rate tables            # carrier_rate, rate_agreements
│   ├── Agent tables           # agent, agent_run, agent_step
│   └── Tracking tables        # container_track, stg_alert
│
├── 📂 tasks/                   # Scheduled tasks
│   ├── lfd_monitor.xs         # Last Free Day monitoring
│   ├── quote_monitor.xs       # Quote expiration monitoring
│   ├── sync_stg_containers.xs # Container sync task
│   └── daily_quote_summary.xs # Daily summary reports
│
├── 📂 mcp_servers/             # MCP Server definitions
│   ├── freigt_flow_ai.xs      # Main FreightFlow AI server
│   └── supabase.xs            # Supabase integration
│
├── 📂 ApeGlobal/               # React Frontend Application
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── pages/             # Page components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── contexts/          # React contexts
│   │   └── types/             # TypeScript types
│   └── ...
│
├── 📂 docs/                    # Documentation & guidelines
├── 📂 static/                  # Static frontend assets
├── 📂 middlewares/             # API middleware
└── 📄 Configuration files
```

---

## 🗄️ Backend (Xano)

### Database Tables

The system uses **100+ database tables** organized by domain:

#### Core Business Tables

| Table | Description | Key Fields |
|-------|-------------|------------|
| `user` | System users and authentication | id, email, password, role |
| `account` | Company accounts | id, name, billing_info |
| `customer` | Customer records | id, name, email, credit_limit, status |
| `tenant` | Multi-tenant support | id, name, settings |

#### Quote & Shipment Tables

| Table | Description | Key Fields |
|-------|-------------|------------|
| `quote` | Generated quotes | id, quote_number, customer_id, total_cost, status |
| `quote_item` | Line items in quotes | id, quote_id, commodity, weight, dimensions |
| `quote_result` | Rate shop results | id, quote_id, carrier, rate, transit_days |
| `shipment` | Booked shipments | id, shipment_number, tracking_number, status |
| `shipment_event` | Tracking events | id, shipment_id, event_type, timestamp, location |
| `shipment_document` | BOL, POD documents | id, shipment_id, document_type, file_url |

#### Rate & Carrier Tables

| Table | Description | Key Fields |
|-------|-------------|------------|
| `carrier` | Carrier information | id, name, scac_code, api_credentials |
| `carrier_rate` | Carrier rate sheets | id, carrier_id, origin, destination, rate |
| `rate_agreements` | Contract rates | id, customer_id, carrier_id, discount |
| `import_lcl_rates` | LCL import rates | id, origin_port, destination_port, rate |
| `export_lcl_rates` | LCL export rates | id, origin_port, destination_port, rate |
| `ipi_rates` | Inland Point Intermodal | id, gateway, destination, rate |

#### AI & Agent Tables

| Table | Description | Key Fields |
|-------|-------------|------------|
| `agent` | AI agent definitions | id, name, canonical, llm_config |
| `agent_run` | Agent execution logs | id, agent_id, input, output, status |
| `agent_step` | Individual agent steps | id, run_id, step_number, action |
| `agent_tool_call` | Tool invocations | id, step_id, tool_name, input, output |
| `conversation` | Chat history | id, user_id, messages, created_at |

#### Tracking Tables

| Table | Description | Key Fields |
|-------|-------------|------------|
| `container_track` | Ocean container tracking | id, container_number, status, location |
| `stg_location` | STG facility locations | id, name, address, lat, lng |
| `stg_alert` | LFD and arrival alerts | id, container_id, alert_type, due_date |
| `stg_milestone_event` | Container milestones | id, container_id, event_type, timestamp |

---

### API Endpoints

**60+ API groups** with **300+ endpoints**:

#### Authentication APIs (`/api/auth/`)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/signup` | POST | User registration |
| `/login` | POST | User authentication |
| `/me` | GET | Get current user |
| `/refresh` | POST | Refresh auth token |
| `/forgot-password` | POST | Password reset request |

#### Freight APIs (`/api/freight/`)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/quote` | POST | Create new quote request |
| `/quote/{id}` | GET | Get quote details |
| `/quote/{id}/rates` | GET | Get rate options |
| `/shipment` | POST | Book shipment |
| `/shipment/{id}` | GET | Get shipment details |
| `/shipment/{id}/track` | GET | Get tracking events |

#### Rate APIs (`/api/rates/`)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/ltl/quote` | POST | Get LTL rates |
| `/lcl/quote` | POST | Get LCL rates |
| `/fcl/quote` | POST | Get FCL rates |
| `/compare` | POST | Compare carrier rates |

#### Admin APIs (`/api/admin/`)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/users` | GET/POST | User management |
| `/tenants` | GET/POST | Tenant management |
| `/roles` | GET/POST | Role management |
| `/api-keys` | GET/POST | API key management |
| `/metrics` | GET | System metrics |

---

### Functions

**50+ reusable functions** organized by domain:

#### Core Functions

| Function | Description |
|----------|-------------|
| `validate_address` | Validate and geocode addresses |
| `calculate_distance` | Calculate distance between points |
| `determine_freight_class` | NMFC freight class calculation |
| `generate_eid` | Generate unique entity IDs |

#### Rate Calculation Functions

| Function | Description |
|----------|-------------|
| `lcl_prepare_amass_quote_request` | Prepare LCL quote request |
| `ltl_prepare_tai_quote_request` | Prepare TAI API request |
| `door_delivery_calculate_ipi_costs` | Calculate IPI costs |
| `door_delivery_calculate_stg_terminal_fees` | STG terminal fees |

#### Integration Functions

| Function | Description |
|----------|-------------|
| `sync_to_supabase` | Sync data to Supabase |
| `sendgrid_basic_send` | Send emails via SendGrid |
| `sendgrid_dynamic_send` | Send templated emails |
| `quote_email_notification` | Send quote notifications |

#### AI/ML Functions

| Function | Description |
|----------|-------------|
| `analyze_freight_gemini` | AI freight analysis |
| `optimize_route_claude` | Route optimization |
| `log_agent` | Agent activity logging |

---

### AI Tools

**55+ AI agent tools** for automated operations:

#### Shipping Tools

| Tool | Description |
|------|-------------|
| `shipping_get_rate_quotes` | Get freight rate quotes |
| `shipment_book` | Book a shipment |
| `get_ltl_rates` | Get LTL-specific rates |
| `tai_ratequote` | TAI TMS rate quote |
| `echo_get_rates` | Echo Global rates |
| `estes_rate_quote` | Estes Express rates |

#### Calculation Tools

| Tool | Description |
|------|-------------|
| `calculate_nmfc_freight_class` | Calculate freight class |
| `calculate_ipi_costs` | Calculate IPI charges |
| `calculate_stg_terminal_fees` | Terminal fee calculation |
| `determine_freight_class` | NMFC determination |

#### Email Tools

| Tool | Description |
|------|-------------|
| `parse_incoming_email` | Extract shipment details |
| `lcl_parse_email_inquiry` | Parse LCL inquiries |
| `quote_email_notification` | Send quote emails |
| `sendgrid_basic_send` | Send basic emails |

#### SEO Tools

| Tool | Description |
|------|-------------|
| `seo_analyze_page_meta` | Analyze page metadata |
| `seo_analyze_headings` | Check heading structure |
| `seo_analyze_images` | Image optimization check |
| `seo_analyze_links` | Link analysis |
| `seo_generate_recommendations` | Generate SEO recommendations |

#### Customer Service Tools

| Tool | Description |
|------|-------------|
| `get_user_information` | Get user details |
| `update_user_information` | Update user profile |
| `create_support_ticket` | Create support ticket |
| `search_documentation` | Search help docs |
| `change_subscription` | Manage subscriptions |

---

### AI Agents

**18+ AI agents** for intelligent automation:

#### Core Agents

| Agent | Description | Canonical ID |
|-------|-------------|--------------|
| **Freight Flow Agent** | Main dispatch assistant | `7X_jSjGO` |
| **Customer Service Agent** | Customer support automation | - |
| **Pricing Agent** | Rate calculation and optimization | - |
| **Booking Agent** | Shipment booking automation | - |
| **Dispatch Agent** | Dispatch management | - |
| **Email Parser Agent** | Email parsing and routing | - |
| **Manager Agent** | Agent coordination/supervision | - |
| **SEO Agent** | Website SEO analysis | - |
| **Shipping Agent** | Shipping operations | - |

#### Agent Capabilities

```yaml
Freight Flow Agent:
  Provider: xano-free (Gemini)
  Tools:
    - shipping_getRateQuotes
    - shipment_book
    - quuote_id_result
    - shipping_getRateQuote_1
  Capabilities:
    - Quote freight rates
    - Book shipments
    - Track shipment status
    - Validate addresses

Customer Service Agent:
  Provider: Google Gemini / OpenAI
  Tools:
    - get_user_information
    - update_user_information
    - create_support_ticket
    - search_documentation
    - change_subscription
  Capabilities:
    - Answer customer inquiries
    - Update account information
    - Create/manage support tickets
    - Provide documentation help
```

---

### MCP Servers

**Model Context Protocol servers** for AI integration:

| Server | Description | Tools Exposed |
|--------|-------------|---------------|
| **FreightFlow AI** | Main MCP server | Rate quotes, booking, tracking |
| **Supabase** | Database sync server | CRUD operations |

---

### Scheduled Tasks

| Task | Schedule | Description |
|------|----------|-------------|
| `lfd_monitor` | Daily | Monitor Last Free Day alerts |
| `stg_lfd_monitor_einstein` | Daily | AI-powered LFD monitoring |
| `sync_stg_containers` | Hourly | Sync container status from STG |
| `quote_monitor` | Every 6 hours | Check quote expiration |
| `daily_quote_summary` | Daily 8AM | Generate daily quote report |

---

## 🎨 Frontend (ApeGlobal)

### Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **React** | 19.0.0 | UI Framework |
| **TypeScript** | 5.7.2 | Type Safety |
| **Vite** | 6.0.5 | Build Tool |
| **TailwindCSS** | 3.4.17 | Styling |
| **React Router** | 7.1.0 | Routing |
| **i18next** | 25.7.3 | Internationalization |
| **Lucide React** | 0.469.0 | Icons |
| **React Helmet** | 2.0.5 | SEO/Meta Tags |

### Pages

#### Public Pages

| Page | Route | Description |
|------|-------|-------------|
| Landing | `/` | Marketing homepage |
| Solutions | `/solutions` | Product solutions |
| Pricing | `/pricing` | Pricing plans |
| Blog | `/blog` | Blog listing |
| Blog Article | `/blog/:slug` | Individual articles |
| Contact | `/contact` | Contact form |
| About | `/about` | About the company |

#### Auth Pages

| Page | Route | Description |
|------|-------|-------------|
| Login | `/login` | User login |
| Signup | `/signup` | User registration |
| Forgot Password | `/forgot-password` | Password recovery |
| Reset Password | `/reset-password` | Password reset |
| Google Callback | `/auth/google/callback` | OAuth callback |

#### Admin Pages

| Page | Route | Description |
|------|-------|-------------|
| Dashboard | `/admin` | Admin overview |
| Users | `/admin/users` | User management |
| Tenants | `/admin/tenants` | Tenant management |
| Roles | `/admin/roles` | Role/permission management |
| API Keys | `/admin/api-keys` | API key management |
| Metrics | `/admin/metrics` | System metrics |
| Billing | `/admin/billing` | Billing management |
| Settings | `/admin/settings` | System settings |
| Config | `/admin/config` | Configuration |

---

### Components

#### Layout Components

| Component | Description |
|-----------|-------------|
| `Header` | Main navigation header |
| `Footer` | Site footer |
| `Sidebar` | Dashboard sidebar |
| `Logo` | Brand logo |
| `LanguageSwitcher` | i18n language selector |
| `ProtectedRoute` | Auth route guard |
| `SEO` | Meta tags management |

#### Dashboard Components

| Component | Description |
|-----------|-------------|
| `StatsCard` | Metrics display card |
| `ShipmentsTable` | Shipment listing |
| `ShipmentTracker` | Real-time tracking |
| `TrackingMap` | Geographic tracking map |
| `ActivityFeed` | Recent activity feed |
| `AgentActivityFeed` | AI agent activity |
| `AgentCommunicationHub` | Agent chat interface |
| `AIAssistant` | AI chat assistant |
| `QuickActions` | Quick action buttons |
| `PricingCalculator` | Rate calculator widget |
| `EmailIntelligenceWidget` | Email parsing display |
| `STGTrackingWidget` | STG container tracking |

#### Landing Page Sections

| Component | Description |
|-----------|-------------|
| `Hero` | Hero banner |
| `Features` | Feature highlights |
| `Testimonials` | Customer testimonials |
| `TrustBar` | Trust/partner logos |
| `CTA` | Call to action |
| `Resources` | Resource links |

---

### Features

#### Theming
- Dark/Light mode support
- System preference detection
- Persistent theme storage

#### Internationalization
- Multi-language support via i18next
- Browser language detection
- Language switcher component

#### Authentication
- JWT-based auth
- Google OAuth integration
- Protected route guards
- Role-based access control

#### Dashboard
- Real-time metrics
- AI agent integration
- Shipment tracking
- Email intelligence

---

## 🔗 Integrations

### Carrier APIs

| Carrier | Integration Type | Capabilities |
|---------|-----------------|--------------|
| **TAI TMS** | Full API | Rates, Booking, Tracking |
| **Echo Global** | Full API | Rates, Booking |
| **Estes Express** | Full API | Rates, Booking, Tracking, Documents |
| **CH Robinson** | API | Rates, Tracking |
| **TQL** | API | Rates, Booking |

### Third-Party Services

| Service | Purpose |
|---------|---------|
| **Google Maps** | Geocoding, Distance calculation |
| **SendGrid** | Email delivery |
| **Mailgun** | Email receiving |
| **Stripe** | Payment processing |
| **Google Gemini** | AI/LLM provider |
| **Anthropic Claude** | AI/LLM provider |
| **OpenAI** | AI/LLM provider |

---

## 📡 API Schemas

### TAI TMS API

#### Rate Quote Request
```json
{
  "AuthenticationKey": "{{TAI_API_KEY}}",
  "CustomerReferenceNumber": "REF-123456",
  "OriginZipCode": "90001",
  "DestinationZipCode": "85001",
  "Commodities": [
    {
      "HandlingQuantity": 4,
      "Length": 48,
      "Width": 40,
      "Height": 48,
      "WeightTotal": 2000,
      "FreightClass": 70
    }
  ],
  "AccessorialCodes": ["LFGT", "APPT"]
}
```

#### Rate Quote Response
```json
{
  "QuoteId": "TAI-Q-123456",
  "Carriers": [
    {
      "CarrierName": "XPO Logistics",
      "CarrierSCAC": "XPOL",
      "TotalCharge": 875.50,
      "TransitDays": 3
    }
  ]
}
```

### Echo Global API

#### Rate Quote Request
```json
{
  "origin": {
    "postalCode": "90001",
    "city": "Los Angeles",
    "state": "CA"
  },
  "destination": {
    "postalCode": "85001",
    "city": "Phoenix",
    "state": "AZ"
  },
  "items": [
    {
      "quantity": 4,
      "weight": 500,
      "freightClass": "70"
    }
  ],
  "accessorials": ["LFGT", "APPT"],
  "pickupDate": "2025-01-02"
}
```

---

## 🔄 Development Workflow

### 1. Backend Development (Xano)

```bash
# 1. Create/Edit database tables
tables/new_table.xs

# 2. Build reusable functions
functions/my_function.xs

# 3. Define API endpoints
apis/my_api_group/endpoint.xs

# 4. Create AI tools (if needed)
tools/my_tool.xs

# 5. Configure AI agents (if needed)
agents/my_agent.xs

# 6. Push changes to Xano
# Use: push_all_changes_to_xano tool
```

### 2. Frontend Development

```bash
# Navigate to frontend
cd ApeGlobal

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### 3. Sync Workflow

```bash
# After backend changes
1. Edit .xs files in VSCode
2. Push to Xano using push_all_changes_to_xano
3. Test API endpoints
4. Update frontend if needed
```

---

## 🚀 Deployment

### Backend (Xano)

1. **Development:** Changes sync automatically via VSCode extension
2. **Staging:** Use Xano branching feature
3. **Production:** Merge to production branch in Xano

### Frontend (Vercel)

```json
// vercel.json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/" }
  ]
}
```

```bash
# Deploy to Vercel
vercel deploy --prod
```

### Environment Variables

#### Backend (Xano)
- `TAI_API_KEY` - TAI TMS API key
- `ECHO_API_KEY` - Echo Global API key
- `GOOGLE_MAPS_KEY` - Google Maps API key
- `SENDGRID_API_KEY` - SendGrid API key
- `OPENAI_API_KEY` - OpenAI API key
- `ANTHROPIC_API_KEY` - Anthropic API key

#### Frontend (ApeGlobal)
- `VITE_XANO_URL` - Xano instance URL
- `VITE_XANO_AUTH_ENDPOINT` - Auth API endpoint
- `VITE_GOOGLE_CLIENT_ID` - Google OAuth client ID

---

## 📊 System Statistics

| Metric | Count |
|--------|-------|
| Database Tables | 100+ |
| API Groups | 60+ |
| API Endpoints | 300+ |
| Functions | 50+ |
| AI Tools | 55+ |
| AI Agents | 18+ |
| Frontend Pages | 20+ |
| React Components | 40+ |

---

## 📚 Additional Documentation

| Document | Description |
|----------|-------------|
| [database-schema.md](database-schema.md) | Detailed database schema |
| [api-schemas.md](api-schemas.md) | API request/response schemas |
| [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md) | Deployment instructions |
| [SYSTEM_OVERVIEW.md](ApeGlobal/SYSTEM_OVERVIEW.md) | Door delivery system overview |
| [FRONTEND_IMPLEMENTATION_GUIDE.md](ApeGlobal/FRONTEND_IMPLEMENTATION_GUIDE.md) | Frontend development guide |

---

## 👥 Contributors

- **Flavio** - Lead Developer

---

## 📄 License

Proprietary - All Rights Reserved

---

*Generated on December 31, 2025*
