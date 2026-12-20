# 🚢 FreightFlow Pro - Complete Workspace Documentation

> **Generated:** December 31, 2025  
> **Platform:** Xano (No-Code/Low-Code Backend) + React Frontend  
> **Project:** Freight Logistics Management System

---

## 📋 Table of Contents

1. [Executive Summary](#executive-summary)
2. [Project Architecture](#project-architecture)
3. [Directory Structure](#directory-structure)
4. [Backend Components](#backend-components)
   - [Database Tables](#database-tables)
   - [API Endpoints](#api-endpoints)
   - [Functions](#functions)
   - [AI Tools](#ai-tools)
   - [AI Agents](#ai-agents)
   - [MCP Servers](#mcp-servers)
   - [Scheduled Tasks](#scheduled-tasks)
5. [Frontend Application](#frontend-application)
6. [External Integrations](#external-integrations)
7. [Environment Variables](#environment-variables)
8. [Development Workflow](#development-workflow)
9. [Deployment Guide](#deployment-guide)
10. [File Inventory](#file-inventory)

---

## 📖 Executive Summary

**FreightFlow Pro** is a comprehensive freight logistics management platform combining AI-powered automation with traditional freight management capabilities. Built on the Xano no-code/low-code platform with a React frontend.

### Core Capabilities

| Capability | Description |
|------------|-------------|
| **Quote Generation** | Automated freight rate quotes from multiple carriers (TAI, Echo, Estes) |
| **Shipment Booking** | LTL, LCL, and full container booking with tracking |
| **Container Tracking** | Real-time STG container tracking with LFD alerts |
| **AI Agents** | 18+ intelligent agents for customer service, pricing, dispatch, and email parsing |
| **Multi-tenant SaaS** | Role-based access control with tenant isolation |
| **Email Automation** | Parse incoming quote requests and send automated responses |

### System Statistics

| Metric | Count |
|--------|-------|
| Database Tables | **100+** |
| API Groups | **60+** |
| API Endpoints | **300+** |
| Reusable Functions | **50+** |
| AI Tools | **55+** |
| AI Agents | **18+** |
| Scheduled Tasks | **7** |
| MCP Servers | **2** |

---

## 🏗️ Project Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         FreightFlow Pro Platform                        │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────────────────┐         ┌──────────────────────────────────┐ │
│  │   Frontend (React)   │         │         Xano Backend             │ │
│  │   (ApeGlobal/)       │◀───────▶│                                  │ │
│  │                      │   REST  │  ┌──────────────────────────┐    │ │
│  │  • React 19          │   API   │  │    60+ API Groups        │    │ │
│  │  • TypeScript        │         │  │    300+ Endpoints        │    │ │
│  │  • TailwindCSS       │         │  ├──────────────────────────┤    │ │
│  │  • React Router 7    │         │  │    50+ Functions         │    │ │
│  │  • i18next           │         │  ├──────────────────────────┤    │ │
│  └──────────────────────┘         │  │    55+ AI Tools          │    │ │
│                                   │  ├──────────────────────────┤    │ │
│  ┌──────────────────────┐         │  │    18+ AI Agents         │    │ │
│  │  External Services   │◀───────▶│  ├──────────────────────────┤    │ │
│  │                      │         │  │    7 Scheduled Tasks     │    │ │
│  │  • TAI TMS API       │         │  ├──────────────────────────┤    │ │
│  │  • Echo Global API   │         │  │    MCP Servers           │    │ │
│  │  • Estes API         │         │  └──────────────────────────┘    │ │
│  │  • STG USA API       │         │                                  │ │
│  │  • Google Maps       │         │  ┌──────────────────────────┐    │ │
│  │  • SendGrid          │         │  │   PostgreSQL Database    │    │ │
│  │  • Stripe            │         │  │   (100+ Tables)          │    │ │
│  │  • OpenAI/Gemini     │         │  └──────────────────────────┘    │ │
│  └──────────────────────┘         └──────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 📁 Directory Structure

```
Xano/
├── 📂 agents/                    # AI Agent definitions (18+ agents)
│   ├── 1_simple_google_agent.xs
│   ├── 3_freight_flow_agent.xs   # Main freight assistant
│   ├── 6_customer_support_agent.xs
│   ├── amass_amb_pricing_manager.xs
│   ├── booking_agent.xs
│   ├── customer_service_agent.xs
│   ├── customer_service_agent_v2.xs
│   ├── dispatch_agent.xs
│   ├── email_parser_agent.xs
│   ├── manager_agent.xs
│   ├── pricing_agent.xs
│   ├── pricing_agent_v2.xs
│   ├── seo_agent.xs
│   ├── shipping_agent.xs
│   └── 📂 subdirectories/        # Domain-specific agents
│       ├── booking/
│       ├── customer_service/
│       ├── dispatch/
│       ├── email_parser/
│       ├── manager/
│       ├── pricing/
│       └── triggers/
│
├── 📂 apis/                      # API Endpoint Groups (60+)
│   ├── admin/                    # Administration APIs
│   ├── agent/                    # Agent management
│   ├── ai/                       # AI service endpoints
│   ├── amass_rates/              # AMASS rate management
│   ├── auth/                     # Authentication
│   ├── broker_tms_v_1_api_group/ # TAI TMS v1 integration
│   ├── broker_tms_v_2_api_group/ # TAI TMS v2 integration
│   ├── carriers_courriers/       # Carrier management
│   ├── ch_robinson_api_group/    # CH Robinson
│   ├── customer_service_agent/   # Customer service AI
│   ├── echo_global_logistics/    # Echo Global APIs
│   ├── estes_api/                # Estes Express APIs
│   ├── freight/                  # Core freight operations
│   ├── google_maps/              # Geocoding services
│   ├── maersk/                   # Maersk integration
│   ├── pricing_agent/            # Pricing AI
│   ├── rates/                    # Rate management
│   ├── sendgrid_inbound/         # Email webhooks
│   ├── shipping_agent/           # Shipping AI
│   ├── stgusa/                   # STG USA tracking
│   ├── stg_arrival_tracking_api_group/
│   ├── stg_guarantee_api_group/
│   ├── stg_operations/           # STG operations
│   ├── stripe/                   # Payment processing
│   ├── tql_api_v_1_group/        # TQL v1
│   ├── tql_api_v_2_group/        # TQL v2
│   └── ...                       # 40+ more groups
│
├── 📂 functions/                 # Reusable Backend Functions (50+)
│   ├── 5_determine_freight_class.xs
│   ├── 6_validate_address.xs
│   ├── 7_calculate_distance.xs
│   ├── 12_determine_container_status.xs
│   ├── 15_generate_eid.xs
│   ├── analyze_freight_gemini.xs
│   ├── optimize_route_claude.xs
│   ├── sync_to_supabase.xs
│   ├── 📂 admin/                 # Admin utilities
│   ├── 📂 api/                   # API helpers
│   ├── 📂 api_keys/              # API key management
│   ├── 📂 container_track/       # Container tracking
│   ├── 📂 door_delivery/         # Door delivery calculations
│   ├── 📂 echo/                  # Echo integration
│   ├── 📂 estes_api/             # Estes integration
│   ├── 📂 integrations/          # Third-party integrations
│   ├── 📂 newton/                # AI/ML functions
│   ├── 📂 rates/                 # Rate calculation
│   ├── 📂 seed/                  # Database seeding
│   ├── 📂 stg/                   # STG integration
│   └── 📂 tasks/                 # Background task functions
│
├── 📂 tools/                     # AI Agent Tools (55+)
│   ├── 1_search_xano_docs.xs
│   ├── 2_shipping_get_rate_quotes.xs
│   ├── 3_get_rate_quote.xs
│   ├── 5_shipment_book.xs
│   ├── 8_get_ltl_rates.xs
│   ├── 10_parse_email_smart_shipping.xs
│   ├── 11_api_geocode_zipcode.xs
│   ├── 12_door_delivery_find_closest_stg.xs
│   ├── 13_door_delivery_calculate_ipi_costs.xs
│   ├── 14_door_delivery_calculate_stg_terminal_fees.xs
│   ├── 17_process_email_agent.xs
│   ├── 19_shipment_book_1.xs
│   ├── 23_get_user_information.xs
│   ├── 24_update_user_information.xs
│   ├── 25_send_verification_code.xs
│   ├── 26_change_subscription.xs
│   ├── 27_search_documentation.xs
│   ├── 28_create_support_ticket.xs
│   ├── 32_calculate_nmfc_freight_class.xs
│   ├── 34_xano_get_freight_quote.xs
│   ├── 36_xano_book_shipment.xs
│   ├── 37_tai_ratequote.xs
│   ├── 39_parse_incoming_email_to_extract_shipment_details.xs
│   ├── 47_stg_location.xs
│   ├── calculate_ipi_costs.xs
│   ├── calculate_stg_terminal_fees.xs
│   ├── determine_freight_class.xs
│   ├── echo_get_rates.xs
│   ├── estes_get_document.xs
│   ├── estes_rate_quote.xs
│   ├── estes_track_shipment.xs
│   ├── invoke_agent.xs
│   ├── lcl_email_quote.xs
│   ├── lcl_parse_email_inquiry.xs
│   ├── log_agent.xs
│   ├── quote_email_notification.xs
│   ├── sendgrid_basic_send.xs
│   ├── seo_analyze_headings.xs
│   ├── seo_analyze_images.xs
│   ├── seo_analyze_links.xs
│   ├── seo_analyze_page_meta.xs
│   └── seo_generate_recommendations.xs
│
├── 📂 tables/                    # Database Tables (100+)
│   ├── Core: 1_user.xs, 2_account.xs, 8_customer.xs
│   ├── Quotes: 11_quote.xs, 12_quote_item.xs, 13_quote_result.xs
│   ├── Shipments: 14_shipment.xs, 18_shipment_event.xs
│   ├── Carriers: 6_carrier.xs, 21_carrier_rate.xs
│   ├── Tracking: 24_container_track.xs, 25_lfd_alert.xs, 26_stg_location.xs
│   ├── AI/Agent: 52_agent_user.xs - 56_agent.xs
│   ├── Rates: 69-72_*_rates.xs
│   └── System: 30_tenant.xs, 31_role.xs, 32_permission.xs
│
├── 📂 tasks/                     # Scheduled Tasks (7)
│   ├── 1_lfd_monitor.xs          # Last Free Day monitoring
│   ├── 2_stg_lfd_monitor_einstein.xs  # AI-powered LFD
│   ├── daily_quote_summary.xs    # Daily reports
│   ├── quote_monitor.xs          # Quote expiration
│   └── sync_stg_containers.xs    # Container sync
│
├── 📂 mcp_servers/               # MCP Server Definitions
│   ├── 2_freigt_flow_ai.xs       # Main MCP server
│   ├── 7_supabase.xs             # Supabase sync
│   └── triggers/
│
├── 📂 ApeGlobal/                 # React Frontend Application
│   ├── src/
│   │   ├── components/           # React components
│   │   │   ├── dashboard/        # Dashboard widgets
│   │   │   ├── sections/         # Landing page sections
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── ...
│   │   ├── pages/                # Page components
│   │   │   ├── admin/            # Admin pages
│   │   │   ├── auth/             # Auth pages
│   │   │   ├── LandingPage.tsx
│   │   │   ├── DashboardPage.tsx
│   │   │   └── ...
│   │   ├── hooks/                # Custom hooks
│   │   ├── contexts/             # React contexts
│   │   ├── types/                # TypeScript types
│   │   └── lib/                  # Utilities
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
│
├── 📂 docs/                      # XanoScript Documentation
│   ├── table_guideline.md
│   ├── function_guideline.md
│   ├── api_query_guideline.md
│   ├── agent_guideline.md
│   ├── tool_guideline.md
│   ├── db_query_guideline.md
│   ├── expression_guideline.md
│   └── functions.md
│
├── 📂 static/                    # Static Frontend Assets
│   ├── agent_test_suite.html
│   ├── chatbot.html
│   ├── quote_tracker.html
│   └── amass/
│
├── 📄 Configuration Files
│   ├── AGENTS.md                 # Agent development guide
│   ├── CLAUDE.md                 # Claude AI instructions
│   ├── README.md                 # Project README
│   ├── PROJECT_DOCUMENTATION.md  # Full documentation
│   ├── database-schema.md        # Database schema
│   ├── api-schemas.md            # API schemas
│   ├── DEPLOYMENT-GUIDE.md       # Deployment instructions
│   └── xano-mcp-config.json      # MCP configuration
│
└── 📂 Supporting Directories
    ├── addons/                   # Xano addons (empty)
    ├── middlewares/              # API middleware (empty)
    ├── realtime/                 # Realtime channels
    ├── workflow_tests/           # Test workflows (empty)
    ├── migrations/               # Database migrations
    └── xano_instance/            # Instance configuration
```

---

## 🗄️ Backend Components

### Database Tables

#### Core Business Tables (10)

| Table | File | Description |
|-------|------|-------------|
| `user` | `1_user.xs` | System users and authentication |
| `account` | `2_account.xs` | Company accounts |
| `customer` | `8_customer.xs` | Customer records with credit info |
| `customer_staff` | `9_customer_staff.xs` | Customer employee contacts |
| `tenant` | `30_tenant.xs` | Multi-tenant support |
| `role` | `31_role.xs` | User roles |
| `permission` | `32_permission.xs` | Role permissions |
| `user_role` | `33_user_role.xs` | User-role assignments |
| `session` | `51_session.xs` | User sessions |
| `api_key` | `34_api_key.xs` | API key management |

#### Quote & Shipment Tables (15)

| Table | File | Description |
|-------|------|-------------|
| `quote` | `11_quote.xs` | Generated quotes |
| `quote_item` | `12_quote_item.xs` | Quote line items |
| `quote_result` | `13_quote_result.xs` | Rate shop results |
| `shipment` | `14_shipment.xs` | Booked shipments |
| `shipment_item` | `15_shipment_item.xs` | Shipment items |
| `shipment_accessorial` | `16_shipment_accessorial.xs` | Shipment accessorials |
| `shipment_location` | `17_shipment_location.xs` | Origin/destination |
| `shipment_event` | `18_shipment_event.xs` | Tracking events |
| `shipment_document` | `19_shipment_document.xs` | BOL, POD documents |
| `email_quote` | `100_email_quote.xs` | Email quote requests |
| `notification` | `20_notification.xs` | User notifications |
| `house_bill_number` | `27_house_bill_number.xs` | HBL tracking |
| `rates_user_generated` | `28_rates_user_generated.xs` | Custom rates |
| `address` | `64_address.xs` | Address book |
| `shipping_location` | `97_shipping_location.xs` | Shipping locations |

#### Carrier & Rate Tables (12)

| Table | File | Description |
|-------|------|-------------|
| `carrier` | `6_carrier.xs` | Carrier information |
| `carrier_rate` | `21_carrier_rate.xs` | Carrier rate sheets |
| `accessorial` | `7_accessorial.xs` | Accessorial services |
| `accessorials` | `23_accessorials.xs` | Accessorial catalog |
| `rate_agreements` | `60_rate_agreements.xs` | Contract rates |
| `import_lcl_rates` | `69_import_lcl_rates.xs` | LCL import rates |
| `export_lcl_rates` | `70_export_lcl_rates.xs` | LCL export rates |
| `ipi_rates` | `71_ipi_rates.xs` | IPI inland rates |
| `gateway_origins` | `72_gateway_origins.xs` | Gateway ports |
| `rate_shop_log` | `46_rate_shop_log.xs` | Rate shopping history |
| `amass_lcl_import_charge` | `70_amass_lcl_import_charge.xs` | AMASS charges |
| `amass_api_key` | `72_amass_api_key.xs` | AMASS API keys |

#### STG Tracking Tables (10)

| Table | File | Description |
|-------|------|-------------|
| `container_track` | `24_container_track.xs` | Container tracking |
| `lfd_alert` | `25_lfd_alert.xs` | LFD expiration alerts |
| `stg_location` | `26_stg_location.xs` | STG facility locations |
| `stg_facility_fees` | `79_stg_facility_fees.xs` | Terminal fees |
| `stg_alert` | `stg_alert.xs` | STG alerts |
| `stg_container_arrival` | `stg_container_arrival.xs` | Arrival tracking |
| `stg_milestone_event` | `stg_milestone_event.xs` | Container milestones |
| `stg_partner_locations` | `stg_partner_locations.xs` | Partner CFS locations |
| `sync_status` | `74_sync_status.xs` | Sync status tracking |
| `route` | `75_route.xs` | Shipping routes |

#### AI & Agent Tables (12)

| Table | File | Description |
|-------|------|-------------|
| `agent` | `56_agent.xs` | AI agent definitions |
| `agent_user` | `52_agent_user.xs` | Agent-user mapping |
| `agent_run` | `53_agent_run.xs` | Agent execution logs |
| `agent_step` | `54_agent_step.xs` | Agent steps |
| `agent_tool_call` | `55_agent_tool_call.xs` | Tool invocations |
| `agent_sessions` | `agent_sessions.xs` | Agent sessions |
| `agent_tasks` | `agent_tasks.xs` | Agent task queue |
| `agent_message` | `agent_message.xs` | Agent messages |
| `agent_handoffs` | `agent_handoffs.xs` | Agent handoffs |
| `conversation` | `4_conversation.xs` | Chat history |
| `message` | `5_message.xs` | Chat messages |
| `ai_request` | `82_ai_request.xs` | AI API requests |

#### Integration Tables (15)

| Table | File | Description |
|-------|------|-------------|
| `estes_auth_tokens` | `estes_auth_tokens.xs` | Estes API tokens |
| `estes_rate_quotes` | `estes_rate_quotes.xs` | Estes quotes |
| `estes_shipments` | `estes_shipments.xs` | Estes shipments |
| `estes_pickup_requests` | `estes_pickup_requests.xs` | Pickup requests |
| `echo_credentials` | `45_echo_credentials.xs` | Echo API creds |
| `tql_token` | `57_tql_token.xs` | TQL tokens |
| `chr_events` | `59_chr_events.xs` | CH Robinson events |
| `webhook` | `58_webhook.xs` | Webhook configs |
| `integration` | `37_integration.xs` | Integration settings |
| `api_usage_log` | `101_api_usage_log.xs` | API usage tracking |
| `api_rate_limit` | `102_api_rate_limit.xs` | Rate limiting |
| `api_log` | `63_api_log.xs` | API request logs |
| `provider_credential` | `103_provider_credential.xs` | Provider credentials |
| `document` | `35_document.xs` | Document storage |
| `document_template` | `36_document_template.xs` | Doc templates |

#### SaaS & Billing Tables (6)

| Table | File | Description |
|-------|------|-------------|
| `subscription_plan` | `47_subscription_plan.xs` | Subscription plans |
| `subscription` | `48_subscription.xs` | Active subscriptions |
| `payment_method` | `49_payment_method.xs` | Payment methods |
| `billing_history` | `50_billing_history.xs` | Billing records |
| `workflow` | `38_workflow.xs` | Workflow definitions |
| `workflow_run` | `39_workflow_run.xs` | Workflow executions |

---

### API Endpoints

#### Major API Groups

| Group | Path | Endpoints | Description |
|-------|------|-----------|-------------|
| **Authentication** | `/api/auth/` | 8 | Login, signup, OAuth |
| **Admin** | `/api/admin/` | 15 | User/tenant management |
| **Freight** | `/api/freight/` | 20 | Core freight operations |
| **Rates** | `/api/rates/` | 25 | Rate management |
| **STG Operations** | `/api/stg_operations/` | 12 | Container tracking |
| **Echo Global** | `/api/echo/` | 10 | Echo integration |
| **Estes API** | `/api/estes/` | 8 | Estes integration |
| **TAI TMS** | `/api/broker_tms/` | 15 | TAI integration |
| **Pricing Agent** | `/api/pricing_agent/` | 6 | AI pricing |
| **Shipping Agent** | `/api/shipping_agent/` | 6 | AI shipping |
| **Sendgrid** | `/api/sendgrid/` | 4 | Email webhooks |
| **Stripe** | `/api/stripe/` | 8 | Payment processing |

#### Key Authentication Endpoints

```
POST /api/auth/signup          - User registration
POST /api/auth/login           - User authentication
GET  /api/auth/me              - Get current user
POST /api/auth/refresh         - Refresh token
POST /api/auth/forgot-password - Password reset
POST /api/auth/google          - Google OAuth
```

#### Key Freight Endpoints

```
POST /api/freight/quote              - Create quote request
GET  /api/freight/quote/{id}         - Get quote details
GET  /api/freight/quote/{id}/rates   - Get rate options
POST /api/freight/shipment           - Book shipment
GET  /api/freight/shipment/{id}      - Get shipment
GET  /api/freight/shipment/{id}/track - Get tracking
```

#### Key Rate Endpoints

```
POST /api/rates/ltl/quote    - Get LTL rates
POST /api/rates/lcl/quote    - Get LCL rates
POST /api/rates/compare      - Compare carrier rates
GET  /api/rates/carriers     - List carriers
```

#### Key STG Endpoints

```
POST /api/stg_operations/track/single    - Track container
POST /api/stg_operations/track/bulk      - Bulk track
GET  /api/stg_operations/alerts          - Get LFD alerts
GET  /api/stg_operations/locations       - Get CFS locations
```

---

### Functions

#### Core Functions

| Function | File | Description |
|----------|------|-------------|
| `validate_address` | `6_validate_address.xs` | Address validation/geocoding |
| `calculate_distance` | `7_calculate_distance.xs` | Distance calculation |
| `determine_freight_class` | `5_determine_freight_class.xs` | NMFC freight class |
| `generate_eid` | `15_generate_eid.xs` | Entity ID generation |
| `determine_container_status` | `12_determine_container_status.xs` | Container status |

#### Rate Calculation Functions

| Function | File | Description |
|----------|------|-------------|
| `lcl_prepare_amass_quote_request` | `49_lcl_prepare_amass_quote_request.xs` | AMASS LCL request |
| `ltl_prepare_tai_quote_request` | `41_lcl_prepare_tai_quote_request.xs` | TAI LTL request |
| `calculate_ipi_costs` | `door_delivery/33_calculate_ipi_costs.xs` | IPI costs |
| `calculate_stg_terminal_fees` | `door_delivery/34_calculate_stg_terminal_fees.xs` | Terminal fees |
| `calculate_total_costs` | `door_delivery/32_calculate_total_costs.xs` | Total costs |
| `find_closest_stg` | `door_delivery/31_find_closest_stg.xs` | Nearest CFS |

#### Integration Functions

| Function | File | Description |
|----------|------|-------------|
| `echo_get_rates` | `echo/29_echo_get_rates.xs` | Echo rate quotes |
| `echo_create_shipment` | `echo/20_echo_create_shipment.xs` | Echo booking |
| `echo_get_tracking` | `echo/22_echo_get_tracking.xs` | Echo tracking |
| `estes_authenticate` | `estes_api/authenticate.xs` | Estes auth |
| `sync_to_supabase` | `sync_to_supabase.xs` | Supabase sync |

#### Email Functions

| Function | File | Description |
|----------|------|-------------|
| `sendgrid_basic_send` | `44_sendgrid_basic_send.xs` | Basic email |
| `sendgrid_dynamic_send` | `45_sendgrid_dynamic_send.xs` | Template email |
| `quote_email_notification` | `43_quote_email_notification.xs` | Quote emails |
| `lcl_parse_email_inquiry` | `40_lcl_parse_email_inquiry.xs` | Parse inquiries |
| `log_inbound_email` | `50_log_inbound_email.xs` | Email logging |

#### AI/ML Functions

| Function | File | Description |
|----------|------|-------------|
| `analyze_freight_gemini` | `analyze_freight_gemini.xs` | AI freight analysis |
| `optimize_route_claude` | `optimize_route_claude.xs` | AI route optimization |
| `log_agent` | `28_log_agent.xs` | Agent activity logging |
| `parse_email_with_fallback` | `newton/parse_email_with_fallback.xs` | Smart parsing |

#### STG Functions

| Function | File | Description |
|----------|------|-------------|
| `process_container_lifecycle` | `stg/process_container_lifecycle.xs` | Container lifecycle |
| `generate_stg_alerts` | `stg/generate_stg_alerts.xs` | Alert generation |
| `calculate_free_time_status` | `stg/calculate_free_time_status.xs` | Free time calc |
| `geocode_stg_table` | `stg/47_geocode_stg_table.xs` | Geocode locations |

---

### AI Tools

#### Shipping & Rate Tools

| Tool | File | Description |
|------|------|-------------|
| `shipping_get_rate_quotes` | `2_shipping_get_rate_quotes.xs` | Get freight rates |
| `get_rate_quote` | `3_get_rate_quote.xs` | Single rate quote |
| `get_ltl_rates` | `8_get_ltl_rates.xs` | LTL-specific rates |
| `tai_ratequote` | `37_tai_ratequote.xs` | TAI rate quote |
| `echo_get_rates` | `echo_get_rates.xs` | Echo rates |
| `estes_rate_quote` | `estes_rate_quote.xs` | Estes rates |
| `xano_get_freight_quote` | `34_xano_get_freight_quote.xs` | Unified quotes |

#### Booking & Tracking Tools

| Tool | File | Description |
|------|------|-------------|
| `shipment_book` | `5_shipment_book.xs` | Book shipment |
| `shipment_book_1` | `19_shipment_book_1.xs` | Alt booking |
| `xano_book_shipment` | `36_xano_book_shipment.xs` | Unified booking |
| `estes_track_shipment` | `estes_track_shipment.xs` | Estes tracking |
| `estes_get_document` | `estes_get_document.xs` | Get documents |

#### Calculation Tools

| Tool | File | Description |
|------|------|-------------|
| `calculate_nmfc_freight_class` | `32_calculate_nmfc_freight_class.xs` | NMFC class |
| `calculate_ipi_costs` | `calculate_ipi_costs.xs` | IPI charges |
| `calculate_stg_terminal_fees` | `calculate_stg_terminal_fees.xs` | Terminal fees |
| `determine_freight_class` | `determine_freight_class.xs` | Freight class |
| `door_delivery_find_closest_stg` | `12_door_delivery_find_closest_stg.xs` | Find CFS |

#### Email Tools

| Tool | File | Description |
|------|------|-------------|
| `parse_email_smart_shipping` | `10_parse_email_smart_shipping.xs` | Smart parsing |
| `parse_incoming_email` | `39_parse_incoming_email.xs` | Extract details |
| `lcl_parse_email_inquiry` | `lcl_parse_email_inquiry.xs` | LCL inquiry |
| `quote_email_notification` | `quote_email_notification.xs` | Send quotes |
| `sendgrid_basic_send` | `sendgrid_basic_send.xs` | Basic email |
| `lcl_email_quote` | `lcl_email_quote.xs` | LCL quote email |

#### Customer Service Tools

| Tool | File | Description |
|------|------|-------------|
| `get_user_information` | `23_get_user_information.xs` | Get user info |
| `update_user_information` | `24_update_user_information.xs` | Update user |
| `send_verification_code` | `25_send_verification_code.xs` | Send code |
| `change_subscription` | `26_change_subscription.xs` | Manage subs |
| `search_documentation` | `27_search_documentation.xs` | Search docs |
| `create_support_ticket` | `28_create_support_ticket.xs` | Create ticket |

#### SEO Tools

| Tool | File | Description |
|------|------|-------------|
| `seo_analyze_page_meta` | `seo_analyze_page_meta.xs` | Analyze meta |
| `seo_analyze_headings` | `seo_analyze_headings.xs` | Check headings |
| `seo_analyze_images` | `seo_analyze_images.xs` | Image analysis |
| `seo_analyze_links` | `seo_analyze_links.xs` | Link analysis |
| `seo_generate_recommendations` | `seo_generate_recommendations.xs` | SEO tips |

#### Utility Tools

| Tool | File | Description |
|------|------|-------------|
| `search_xano_docs` | `1_search_xano_docs.xs` | Search docs |
| `api_geocode_zipcode` | `11_api_geocode_zipcode.xs` | Geocode ZIP |
| `stg_location` | `47_stg_location.xs` | STG locations |
| `invoke_agent` | `invoke_agent.xs` | Call agent |
| `log_agent` | `log_agent.xs` | Log activity |
| `process_email_agent` | `17_process_email_agent.xs` | Email agent |

---

### AI Agents

| Agent | File | Provider | Purpose |
|-------|------|----------|---------|
| **Simple Google Agent** | `1_simple_google_agent.xs` | xano-free | Basic assistant |
| **Freight Flow Agent** | `3_freight_flow_agent.xs` | xano-free | Main freight assistant |
| **Customer Support** | `6_customer_support_agent.xs` | Gemini/OpenAI | Customer service |
| **AMASS Pricing Manager** | `amass_amb_pricing_manager.xs` | Gemini | AMASS pricing |
| **Booking Agent** | `booking_agent.xs` | Gemini | Shipment booking |
| **Customer Service v2** | `customer_service_agent_v2.xs` | OpenAI | Enhanced CS |
| **Dispatch Agent** | `dispatch_agent.xs` | Gemini | Dispatch management |
| **Email Parser** | `email_parser_agent.xs` | Gemini | Email parsing |
| **Manager Agent** | `manager_agent.xs` | Gemini | Agent coordination |
| **Pricing Agent** | `pricing_agent.xs` | Gemini | Rate calculation |
| **Pricing Agent v2** | `pricing_agent_v2.xs` | OpenAI | Enhanced pricing |
| **SEO Agent** | `seo_agent.xs` | Gemini | SEO analysis |
| **Shipping Agent** | `shipping_agent.xs` | Gemini | Shipping ops |

#### Agent Configuration Example

```yaml
Freight Flow Agent:
  canonical: "7X_jSjGO"
  provider: xano-free (Gemini)
  tools:
    - shipping_getRateQuotes
    - shipment_book
    - quuote_id_result
    - shipping_getRateQuote_1
  capabilities:
    - Quote freight rates from multiple carriers
    - Book shipments with carrier selection
    - Track shipment status
    - Validate addresses

Customer Service Agent:
  provider: Google Gemini / OpenAI
  tools:
    - get_user_information
    - update_user_information
    - create_support_ticket
    - search_documentation
    - change_subscription
  capabilities:
    - Answer customer inquiries
    - Update account information
    - Create/manage support tickets
    - Provide documentation help
```

---

### MCP Servers

| Server | File | Description |
|--------|------|-------------|
| **FreightFlow AI** | `2_freigt_flow_ai.xs` | Main MCP server exposing shipping tools |
| **Supabase** | `7_supabase.xs` | Database sync server |

---

### Scheduled Tasks

| Task | File | Schedule | Description |
|------|------|----------|-------------|
| **LFD Monitor** | `1_lfd_monitor.xs` | Daily | Monitor Last Free Day alerts |
| **STG LFD Einstein** | `2_stg_lfd_monitor_einstein.xs` | Daily | AI-powered LFD monitoring |
| **Quote Monitor** | `quote_monitor.xs` | Every 15 min | Check quote expiration |
| **Daily Quote Summary** | `daily_quote_summary.xs` | Daily 8AM | Generate daily reports |
| **Sync STG Containers** | `sync_stg_containers.xs` | Hourly | Sync container status |

---

## 🎨 Frontend Application

### Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19.0.0 | UI Framework |
| TypeScript | 5.7.2 | Type Safety |
| Vite | 6.0.5 | Build Tool |
| TailwindCSS | 3.4.17 | Styling |
| React Router | 7.1.0 | Routing |
| i18next | 25.7.3 | Internationalization |
| Lucide React | 0.469.0 | Icons |
| React Helmet | 2.0.5 | SEO/Meta Tags |

### Pages

#### Public Pages

| Page | File | Route |
|------|------|-------|
| Landing | `LandingPage.tsx` | `/` |
| Solutions | `SolutionsPage.tsx` | `/solutions` |
| Pricing | `PricingPage.tsx` | `/pricing` |
| Blog | `BlogPage.tsx` | `/blog` |
| Blog Article | `BlogArticlePage.tsx` | `/blog/:slug` |
| Contact | `ContactPage.tsx` | `/contact` |
| About | `AboutPage.tsx` | `/about` |

#### Auth Pages (in `auth/`)

| Page | Route |
|------|-------|
| Login | `/login` |
| Signup | `/signup` |
| Forgot Password | `/forgot-password` |
| Reset Password | `/reset-password` |
| Google Callback | `/auth/google/callback` |

#### Admin Pages (in `admin/`)

| Page | File | Route |
|------|------|-------|
| Dashboard | `AdminDashboardPage.tsx` | `/admin` |
| Users | `AdminUsersPage.tsx` | `/admin/users` |
| Tenants | `AdminTenantsPage.tsx` | `/admin/tenants` |
| Roles | `AdminRolesPage.tsx` | `/admin/roles` |
| API Keys | `AdminAPIKeysPage.tsx` | `/admin/api-keys` |
| Metrics | `AdminMetricsPage.tsx` | `/admin/metrics` |
| Billing | `AdminBillingPage.tsx` | `/admin/billing` |
| Settings | `AdminSettingsPage.tsx` | `/admin/settings` |
| Config | `AdminConfigPage.tsx` | `/admin/config` |

### Dashboard Components

| Component | File | Description |
|-----------|------|-------------|
| StatsCard | `StatsCard.tsx` | Metrics display |
| ShipmentsTable | `ShipmentsTable.tsx` | Shipment listing |
| ShipmentTracker | `ShipmentTracker.tsx` | Real-time tracking |
| TrackingMap | `TrackingMap.tsx` | Geographic map |
| ActivityFeed | `ActivityFeed.tsx` | Recent activity |
| AgentActivityFeed | `AgentActivityFeed.tsx` | AI agent activity |
| AgentCommunicationHub | `AgentCommunicationHub.tsx` | Agent chat |
| AIAssistant | `AIAssistant.tsx` | AI chat widget |
| QuickActions | `QuickActions.tsx` | Quick action buttons |
| PricingCalculator | `PricingCalculator.tsx` | Rate calculator |
| EmailIntelligenceWidget | `EmailIntelligenceWidget.tsx` | Email parsing |
| STGTrackingWidget | `STGTrackingWidget.tsx` | STG tracking |

### Layout Components

| Component | File | Description |
|-----------|------|-------------|
| Header | `Header.tsx` | Main navigation |
| Footer | `Footer.tsx` | Site footer |
| Sidebar | `Sidebar.tsx` | Dashboard sidebar |
| Logo | `Logo.tsx` | Brand logo |
| LanguageSwitcher | `LanguageSwitcher.tsx` | i18n selector |
| ProtectedRoute | `ProtectedRoute.tsx` | Auth guard |
| SEO | `SEO.tsx` | Meta tags |

---

## 🔗 External Integrations

### Carrier APIs

| Carrier | Integration | Capabilities |
|---------|-------------|--------------|
| **TAI TMS** | Full API | Rates, Booking, Tracking |
| **Echo Global** | Full API | Rates, Booking, Documents |
| **Estes Express** | Full API | Rates, Booking, Tracking, Documents |
| **CH Robinson** | API | Rates, Tracking |
| **TQL** | API | Rates, Booking |
| **Maersk** | API | Schedules, Tracking |

### Third-Party Services

| Service | Purpose | Env Variable |
|---------|---------|--------------|
| Google Maps | Geocoding, Distance | `GOOGLE_MAPS_KEY` |
| SendGrid | Email delivery | `SENDGRID_API_KEY` |
| Mailgun | Email receiving | `MAILGUN_API_KEY` |
| Stripe | Payments | `STRIPE_SECRET_KEY` |
| Google Gemini | AI/LLM | `GEMINI_API_KEY` |
| Anthropic Claude | AI/LLM | `ANTHROPIC_API_KEY` |
| OpenAI | AI/LLM | `OPENAI_API_KEY` |
| STG USA | Container tracking | `STG_VALIDATION_KEY` |

---

## 🔐 Environment Variables

### Backend (Xano)

```bash
# Carrier APIs
TAI_API_KEY=
ECHO_API_KEY=
ESTES_API_KEY=
TQL_API_KEY=

# STG Tracking
STG_CUSTOMER_CODE=
STG_VALIDATION_KEY=

# Email
SENDGRID_API_KEY=

# AI Providers
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GEMINI_API_KEY=

# Maps
GOOGLE_MAPS_KEY=

# Payments
STRIPE_SECRET_KEY=
```

### Frontend (ApeGlobal)

```bash
# Xano Connection
VITE_XANO_URL=https://your-instance.xano.io
VITE_XANO_AUTH_ENDPOINT=/api:xxx/auth

# Google OAuth
VITE_GOOGLE_CLIENT_ID=
```

---

## 🔄 Development Workflow

### 1. Backend Development

```bash
# 1. Create/Edit database tables
# Edit files in tables/*.xs

# 2. Build reusable functions
# Edit files in functions/*.xs

# 3. Define API endpoints
# Edit files in apis/<group>/*.xs

# 4. Create AI tools (if needed)
# Edit files in tools/*.xs

# 5. Configure AI agents (if needed)
# Edit files in agents/*.xs

# 6. Push changes to Xano
# Use: push_all_changes_to_xano tool
```

### 2. Frontend Development

```bash
cd ApeGlobal

# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build
```

### 3. Sync Workflow

```bash
# After backend changes:
1. Edit .xs files in VSCode
2. Push to Xano (push_all_changes_to_xano)
3. Test API endpoints
4. Update frontend if needed
```

---

## 🚀 Deployment Guide

### Backend (Xano)

1. **Development:** Changes sync via VSCode extension
2. **Staging:** Use Xano branching feature
3. **Production:** Merge to production branch

### Frontend (Vercel)

```bash
# Deploy to Vercel
vercel deploy --prod
```

### Environment Setup

See [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md) for complete deployment instructions including:
- SendGrid webhook configuration
- Scheduled task deployment
- MCP server setup

---

## 📄 File Inventory

### Configuration Files

| File | Description |
|------|-------------|
| `README.md` | Project overview |
| `PROJECT_DOCUMENTATION.md` | Full documentation |
| `WORKSPACE_DOCUMENTATION.md` | This file |
| `database-schema.md` | Database schema |
| `api-schemas.md` | API request/response schemas |
| `DEPLOYMENT-GUIDE.md` | Deployment instructions |
| `AGENTS.md` | Agent development guide |
| `CLAUDE.md` | Claude AI instructions |
| `xano-mcp-config.json` | MCP configuration |
| `mcp-servers-config.json` | MCP servers config |

### Data Files

| File | Description |
|------|-------------|
| `destination_charges.csv` | Destination charges data |
| `ipi_rates.csv` | IPI rates data |
| `lcl_rates_export.csv` | Export LCL rates |
| `lcl_rates_import.csv` | Import LCL rates |

### Static Assets

| File | Description |
|------|-------------|
| `static/agent_test_suite.html` | Agent testing UI |
| `static/chatbot.html` | Chatbot interface |
| `static/quote_tracker.html` | Quote tracking UI |
| `index.html` | Root HTML |

### Skill Files

| File | Description |
|------|-------------|
| `freight-logistics-dev.skill` | Development skill |
| `freightflow-pro.skill` | Production skill |

---

## 📊 Summary Statistics

| Category | Count |
|----------|-------|
| **Total XanoScript Files** | **370+** |
| Database Tables | 100+ |
| API Groups | 60+ |
| API Endpoints | 300+ |
| Functions | 50+ |
| AI Tools | 55+ |
| AI Agents | 18+ |
| Scheduled Tasks | 7 |
| MCP Servers | 2 |
| Frontend Pages | 20+ |
| React Components | 40+ |

---

*Documentation generated on December 31, 2025*
