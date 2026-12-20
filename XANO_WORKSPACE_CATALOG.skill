# FreightFlow Pro - Xano Workspace Complete Catalog

**Generated**: January 1, 2026  
**Workspace ID**: 1 (MVP)  
**Platform**: Xano Backend + React Frontend  
**Project**: FreightFlow Pro - AI-Powered Freight Brokerage Platform

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Directory Structure](#directory-structure)
3. [Database Tables](#database-tables)
4. [API Groups & Endpoints](#api-groups--endpoints)
5. [Reusable Functions](#reusable-functions)
6. [AI Agent Tools](#ai-agent-tools)
7. [AI Agents](#ai-agents)
8. [MCP Servers](#mcp-servers)
9. [Scheduled Tasks](#scheduled-tasks)
10. [Static Assets](#static-assets)
11. [Documentation](#documentation)
12. [Migrations](#migrations)
13. [External Integrations](#external-integrations)
14. [Environment Variables](#environment-variables)

---

## Executive Summary

FreightFlow Pro is a comprehensive freight logistics management system built on Xano with AI agent integration. The platform automates quote generation, shipment booking, container tracking, and customer service through 18+ AI agents.

### Workspace Statistics

| Metric | Count |
|--------|-------|
| Database Tables | 100+ |
| API Groups | 60+ |
| API Endpoints | 300+ |
| Reusable Functions | 50+ |
| AI Tools | 55+ |
| AI Agents | 18+ |
| Scheduled Tasks | 7 |
| MCP Servers | 2 |
| Static Pages | 10+ |
| Documentation Files | 25+ |

---

## Directory Structure

```
Xano/
├── .claude/                    # Claude AI configuration
├── .cursor/                    # Cursor IDE settings
├── .github/                    # GitHub workflows & copilot instructions
├── .vscode/                    # VS Code settings
├── .xano/                      # Xano metadata & sync
├── addons/                     # Xano addons (empty)
├── agents/                     # AI Agent definitions (18+ agents)
│   ├── booking/                # Booking agent configs
│   ├── customer_service/       # Customer service agents
│   ├── dispatch/               # Dispatch management
│   ├── email_parser/           # Email parsing agents
│   ├── manager/                # Orchestrator agents
│   ├── pricing/                # Pricing calculation agents
│   └── triggers/               # Agent trigger configs
├── apis/                       # API endpoint groups (60+ groups)
│   ├── admin/                  # Admin management APIs
│   ├── auth/                   # Authentication APIs
│   ├── broker_tms_v_1_api_group/  # TAI TMS integration
│   ├── customer_service_agent/ # Customer service agent API
│   ├── echo_global_logistics/  # Echo carrier integration
│   ├── estes_api/              # Estes Express integration
│   ├── freight/                # Core freight operations
│   ├── pricing_agent/          # Pricing agent API
│   ├── rates/                  # Rate management
│   ├── sendgrid_inbound/       # Email webhook
│   ├── stg_operations/         # STG container tracking
│   └── ...                     # 50+ more API groups
├── css/                        # Stylesheets
├── docs/                       # XanoScript documentation (25+ files)
├── functions/                  # Reusable functions (50+)
│   ├── admin/                  # Admin utilities
│   ├── door_delivery/          # Door delivery calculations
│   ├── echo/                   # Echo integration functions
│   ├── estes_api/              # Estes authentication
│   ├── newton/                 # Newton AI functions
│   ├── rates/                  # Rate calculation
│   └── stg/                    # STG tracking functions
├── js/                         # JavaScript utilities
├── mcp_servers/                # MCP server definitions (2)
│   └── triggers/               # MCP triggers
├── mcp_server_triggers/        # MCP server triggers
├── middlewares/                # API middlewares (empty)
├── migrations/                 # Database migrations
├── realtime/                   # Realtime channels
│   └── triggers/               # Realtime triggers
├── static/                     # Static frontend pages
│   ├── amass/                  # AMASS-specific pages
│   └── Debug and Fixes/        # Debug utilities
├── supabase/                   # Supabase schema sync
├── tables/                     # Database tables (100+)
│   └── triggers/               # Table triggers
├── tasks/                      # Scheduled tasks (7)
├── tools/                      # AI agent tools (55+)
├── workflow_tests/             # Workflow tests (empty)
└── [project folders]           # Additional project directories
```

---

## Database Tables

### Core Business Tables (10)

| File | Table Name | Description |
|------|------------|-------------|
| `tables/1_user.xs` | `user` | System users with authentication |
| `tables/2_account.xs` | `account` | Company/organization accounts |
| `tables/8_customer.xs` | `customer` | Customer records with credit info |
| `tables/9_customer_staff.xs` | `customer_staff` | Customer contact persons |
| `tables/30_tenant.xs` | `tenant` | Multi-tenant SaaS support |
| `tables/31_role.xs` | `role` | User role definitions |
| `tables/32_permission.xs` | `permission` | Permission management |
| `tables/33_user_role.xs` | `user_role` | User-role mapping |
| `tables/51_session.xs` | `session` | User session management |
| `tables/34_api_key.xs` | `api_key` | API key management |

### Quote & Shipment Tables (15)

| File | Table Name | Description |
|------|------------|-------------|
| `tables/11_quote.xs` | `quote` | Generated freight quotes |
| `tables/12_quote_item.xs` | `quote_item` | Quote line items |
| `tables/13_quote_result.xs` | `quote_result` | Rate shopping results |
| `tables/14_shipment.xs` | `shipment` | Booked shipments |
| `tables/15_shipment_item.xs` | `shipment_item` | Shipment cargo items |
| `tables/16_shipment_accessorial.xs` | `shipment_accessorial` | Accessorial charges |
| `tables/17_shipment_location.xs` | `shipment_location` | Origin/destination |
| `tables/18_shipment_event.xs` | `shipment_event` | Tracking timeline events |
| `tables/19_shipment_document.xs` | `shipment_document` | BOL, POD, invoices |
| `tables/100_email_quote.xs` | `email_quote` | Email quote requests |
| `tables/20_notification.xs` | `notification` | User notifications |
| `tables/27_house_bill_number.xs` | `house_bill_number` | HBL tracking numbers |
| `tables/28_rates_user_generated.xs` | `rates_user_generated` | Custom user rates |
| `tables/64_address.xs` | `address` | Address book |
| `tables/97_shipping_location.xs` | `shipping_location` | Shipping locations |

### Carrier & Rate Tables (12)

| File | Table Name | Description |
|------|------------|-------------|
| `tables/6_carrier.xs` | `carrier` | Carrier information |
| `tables/21_carrier_rate.xs` | `carrier_rate` | Carrier rate sheets |
| `tables/7_accessorial.xs` | `accessorial` | Accessorial service codes |
| `tables/23_accessorials.xs` | `accessorials` | Accessorial catalog |
| `tables/60_rate_agreements.xs` | `rate_agreements` | Contract rates |
| `tables/69_import_lcl_rates.xs` | `import_lcl_rates` | LCL import ocean rates |
| `tables/70_export_lcl_rates.xs` | `export_lcl_rates` | LCL export ocean rates |
| `tables/71_ipi_rates.xs` | `ipi_rates` | IPI inland rates |
| `tables/72_gateway_origins.xs` | `gateway_origins` | Gateway port codes |
| `tables/46_rate_shop_log.xs` | `rate_shop_log` | Rate shopping history |
| `tables/70_amass_lcl_import_charge.xs` | `amass_lcl_import_charge` | AMASS specific charges |
| `tables/72_amass_api_key.xs` | `amass_api_key` | AMASS API credentials |

### STG Container Tracking Tables (10)

| File | Table Name | Description |
|------|------------|-------------|
| `tables/24_container_track.xs` | `container_track` | Container tracking records |
| `tables/25_lfd_alert.xs` | `lfd_alert` | Last Free Day alerts |
| `tables/26_stg_location.xs` | `stg_location` | STG facility locations |
| `tables/79_stg_facility_fees.xs` | `stg_facility_fees` | Terminal fee structures |
| `tables/stg_alert.xs` | `stg_alert` | STG tracking alerts |
| `tables/stg_container_arrival.xs` | `stg_container_arrival` | Container arrival events |
| `tables/stg_milestone_event.xs` | `stg_milestone_event` | Container milestones |
| `tables/stg_partner_locations.xs` | `stg_partner_locations` | Partner CFS locations |
| `tables/74_sync_status.xs` | `sync_status` | Sync status tracking |
| `tables/75_route.xs` | `route` | Shipping routes |

### AI & Agent Tables (12)

| File | Table Name | Description |
|------|------------|-------------|
| `tables/56_agent.xs` | `agent` | AI agent definitions |
| `tables/52_agent_user.xs` | `agent_user` | Agent-user associations |
| `tables/53_agent_run.xs` | `agent_run` | Agent execution logs |
| `tables/54_agent_step.xs` | `agent_step` | Agent workflow steps |
| `tables/55_agent_tool_call.xs` | `agent_tool_call` | Tool invocation logs |
| `tables/agent_sessions.xs` | `agent_sessions` | Agent conversation sessions |
| `tables/agent_tasks.xs` | `agent_tasks` | Agent task queue |
| `tables/agent_message.xs` | `agent_message` | Agent chat messages |
| `tables/agent_handoffs.xs` | `agent_handoffs` | Agent-to-agent handoffs |
| `tables/4_conversation.xs` | `conversation` | Conversation threads |
| `tables/5_message.xs` | `message` | Individual messages |
| `tables/82_ai_request.xs` | `ai_request` | AI API request logs |

### Integration Tables (15)

| File | Table Name | Description |
|------|------------|-------------|
| `tables/estes_auth_tokens.xs` | `estes_auth_tokens` | Estes API OAuth tokens |
| `tables/estes_rate_quotes.xs` | `estes_rate_quotes` | Estes quote cache |
| `tables/estes_shipments.xs` | `estes_shipments` | Estes shipment records |
| `tables/estes_pickup_requests.xs` | `estes_pickup_requests` | Estes pickup scheduling |
| `tables/45_echo_credentials.xs` | `echo_credentials` | Echo API credentials |
| `tables/57_tql_token.xs` | `tql_token` | TQL API tokens |
| `tables/59_chr_events.xs` | `chr_events` | CH Robinson events |
| `tables/58_webhook.xs` | `webhook` | Webhook configurations |
| `tables/37_integration.xs` | `integration` | Third-party integrations |
| `tables/101_api_usage_log.xs` | `api_usage_log` | API usage tracking |
| `tables/102_api_rate_limit.xs` | `api_rate_limit` | Rate limiting configs |
| `tables/63_api_log.xs` | `api_log` | API request/response logs |
| `tables/103_provider_credential.xs` | `provider_credential` | Provider API credentials |
| `tables/35_document.xs` | `document` | Document storage |
| `tables/36_document_template.xs` | `document_template` | Document templates |

### SaaS & Billing Tables (6)

| File | Table Name | Description |
|------|------------|-------------|
| `tables/47_subscription_plan.xs` | `subscription_plan` | Available subscription tiers |
| `tables/48_subscription.xs` | `subscription` | Active subscriptions |
| `tables/49_payment_method.xs` | `payment_method` | Customer payment methods |
| `tables/50_billing_history.xs` | `billing_history` | Invoice and payment records |
| `tables/38_workflow.xs` | `workflow` | Workflow definitions |
| `tables/39_workflow_run.xs` | `workflow_run` | Workflow execution logs |

### Additional Tables

| File | Table Name | Description |
|------|------------|-------------|
| `tables/3_event_log.xs` | `event_log` | System event logs |
| `tables/40_task.xs` | `task` | Task management |
| `tables/43_client.xs` | `client` | Client records |
| `tables/44_file.xs` | `file` | File storage |
| `tables/77_model_performance.xs` | `model_performance` | AI model metrics |
| `tables/78_logistics_knowledge.xs` | `logistics_knowledge` | Knowledge base |
| `tables/80_analytic.xs` | `analytic` | Analytics data |
| `tables/escalation_log.xs` | `escalation_log` | Escalation tracking |
| `tables/tenant_user.xs` | `tenant_user` | Tenant user mapping |

---

## API Groups & Endpoints

### Authentication & User Management

**Group**: `auth` (`apis/auth/`)

| File | Endpoint | Method | Description |
|------|----------|--------|-------------|
| `2_auth_signup_POST.xs` | `/signup` | POST | User registration |
| `4_auth_login_POST.xs` | `/login` | POST | User authentication |
| `3_auth_me_GET.xs` | `/me` | GET | Get current user |
| `265_auth_refresh_POST.xs` | `/refresh` | POST | Refresh auth token |

### Admin Management

**Group**: `admin` (`apis/admin/`)

| File | Endpoint | Method | Description |
|------|----------|--------|-------------|
| `users_GET.xs` | `/users` | GET | List all users |
| `tenants_GET.xs` | `/tenants` | GET | List tenants |
| `roles_GET.xs` | `/roles` | GET | List roles |
| `roles_POST.xs` | `/roles` | POST | Create role |
| `roles_{role_id}_PATCH.xs` | `/roles/{role_id}` | PATCH | Update role |
| `roles_{role_id}_DELETE.xs` | `/roles/{role_id}` | DELETE | Delete role |
| `api_keys_GET.xs` | `/api-keys` | GET | List API keys |
| `api_keys_POST.xs` | `/api-keys` | POST | Create API key |
| `api_keys_{key_id}_revoke_POST.xs` | `/api-keys/{key_id}/revoke` | POST | Revoke API key |
| `kpis_GET.xs` | `/kpis` | GET | System metrics |
| `billing_GET.xs` | `/billing` | GET | Billing info |
| `billing_invoices_GET.xs` | `/billing/invoices` | GET | Invoice list |

### Rate Management

**Group**: `rates` (`apis/rates/`)

| File | Endpoint | Method | Description |
|------|----------|--------|-------------|
| `45_rate_fetch_rates_POST.xs` | `/fetch-rates` | POST | Get carrier rates |
| `154_rate_get_shipment_shipment_id_GET.xs` | `/shipment/{shipment_id}` | GET | Get shipment rates |

### STG Operations

**Group**: `stg_operations` (`apis/stg_operations/`)

| File | Endpoint | Method | Description |
|------|----------|--------|-------------|
| `track_single_POST.xs` | `/track/single` | POST | Track single container |

### Estes API Integration

**Group**: `estes_api` (`apis/estes_api/`)

| File | Endpoint | Method | Description |
|------|----------|--------|-------------|
| `amb_pickup_cancel_DELETE.xs` | `/pickup/cancel` | DELETE | Cancel pickup |
| `amb_pickup_update_PUT.xs` | `/pickup/update` | PUT | Update pickup |

### AI Agent APIs

**Group**: `pricing_agent` (`apis/pricing_agent/`)

| File | Endpoint | Method | Description |
|------|----------|--------|-------------|
| `conversation_POST.xs` | `/conversation` | POST | Chat with pricing agent |

**Group**: `customer_service_agent` (`apis/customer_service_agent/`)

| File | Endpoint | Method | Description |
|------|----------|--------|-------------|
| `conversation_POST.xs` | `/conversation` | POST | Customer service chat |

### Complete API Groups List (60+)

| Directory | API Group | Purpose |
|-----------|-----------|---------|
| `admin/` | Admin | User & system management |
| `agent/` | Agent | Agent management |
| `agent_history/` | Agent History | Agent execution history |
| `agent_manager/` | Agent Manager | Multi-agent orchestration |
| `ai/` | AI | AI model APIs |
| `amass_rates/` | AMASS Rates | AMASS pricing API |
| `auth/` | Auth | Authentication |
| `broker_tms_v_1_api_group/` | TAI TMS v1 | TAI integration |
| `broker_tms_v_2_api_group/` | TAI TMS v2 | TAI v2 integration |
| `carriers_courriers/` | Carriers | Carrier management |
| `chatbot/` | Chatbot | Chatbot API |
| `chat_bot/` | Chat Bot | Alternative chatbot |
| `ch_robinson_api_group/` | CH Robinson | CHR integration |
| `claude_mcp_client/` | Claude MCP | Claude MCP client |
| `customer_service_agent/` | Customer Service | CS agent API |
| `database_crud/` | Database CRUD | Generic CRUD |
| `document/` | Document | Document management |
| `echo_global_logistics/` | Echo | Echo integration |
| `einstein/` | Einstein | AI assistant |
| `estes_api/` | Estes | Estes integration |
| `event_logs/` | Event Logs | Event logging |
| `external_ap_is/` | External APIs | External integrations |
| `freight/` | Freight | Core freight ops |
| `google_api_group/` | Google | Google APIs |
| `google_maps/` | Google Maps | Geocoding |
| `logistics/` | Logistics | Logistics ops |
| `maersk/` | Maersk | Maersk integration |
| `maersk_schedules/` | Maersk Schedules | Sailing schedules |
| `mailgun/` | Mailgun | Email receiving |
| `mcp_client/` | MCP Client | MCP API |
| `members_accounts/` | Members | Account management |
| `n_8_n/` | N8N | N8N automation |
| `n_8_n_webhook/` | N8N Webhook | N8N webhooks |
| `perplexity/` | Perplexity | Perplexity AI |
| `prices/` | Prices | Price management |
| `pricing_agent/` | Pricing Agent | Pricing AI |
| `products/` | Products | Product catalog |
| `rates/` | Rates | Rate management |
| `rates_2/` | Rates v2 | Rate v2 |
| `rates_dynamic_air_and_lcl/` | Dynamic Rates | Air & LCL rates |
| `rates_new/` | New Rates | Updated rates |
| `re_captcha_validation/` | reCAPTCHA | Bot protection |
| `saas_project/` | SaaS | Multi-tenant SaaS |
| `sendgrid_inbound/` | SendGrid Inbound | Email parsing |
| `sendgrid_validation/` | SendGrid Validation | Email validation |
| `shipping_agent/` | Shipping Agent | Shipping AI |
| `shipping_api_group.../` | Shipping API | Quote/Book/Track |
| `shipping_locations/` | Shipping Locations | Location management |
| `stgusa/` | STG USA | STG direct API |
| `stg_arrival_tracking.../` | STG Arrival | Arrival tracking |
| `stg_availabilty/` | STG Availability | CFS availability |
| `stg_guarantee.../` | STG Guarantee | Delivery guarantee |
| `stg_operations/` | STG Operations | Container ops |
| `stg_usa_api_calls/` | STG API | Raw STG calls |
| `stripe/` | Stripe | Payment processing |
| `stripe_checkout/` | Stripe Checkout | Payment flow |
| `tai/` | TAI | TAI TMS direct |
| `test/` | Test | Test endpoints |
| `tql_api_v_1_group/` | TQL v1 | TQL integration |
| `tql_api_v_2_group/` | TQL v2 | TQL v2 |
| `tql_quotes/` | TQL Quotes | TQL quoting |
| `tql_token/` | TQL Token | TQL auth |
| `zapier/` | Zapier | Zapier webhooks |

---

## Reusable Functions

### Core Utility Functions

| File | Function | Description |
|------|----------|-------------|
| `functions/6_validate_address.xs` | `validate_address` | Validate and geocode address |
| `functions/7_calculate_distance.xs` | `calculate_distance` | Calculate distance between zips |
| `functions/5_determine_freight_class.xs` | `determine_freight_class` | Calculate NMFC freight class |
| `functions/15_generate_eid.xs` | `generate_eid` | Generate entity ID |
| `functions/12_determine_container_status.xs` | `determine_container_status` | Container status logic |
| `functions/16_stops.xs` | `stops` | Multi-stop handling |
| `functions/28_log_agent.xs` | `log_agent` | Agent activity logging |

### Door Delivery Functions

| File | Function | Description |
|------|----------|-------------|
| `functions/door_delivery/30_parse_email_inquiry.xs` | `parse_email_inquiry` | Parse email quote request |
| `functions/door_delivery/31_find_closest_stg.xs` | `find_closest_stg` | Find nearest CFS |
| `functions/door_delivery/32_calculate_total_costs.xs` | `calculate_total_costs` | Total door-to-door cost |
| `functions/door_delivery/33_calculate_ipi_costs.xs` | `calculate_ipi_costs` | IPI inland costs |
| `functions/door_delivery/34_calculate_stg_terminal_fees.xs` | `calculate_stg_terminal_fees` | Terminal fee calculation |
| `functions/door_delivery/34_calculate_stg_terminal_fees_v2.xs` | `calculate_stg_terminal_fees_v2` | Enhanced terminal fees |

### STG Functions

| File | Function | Description |
|------|----------|-------------|
| `functions/stg/46_geocode_all_stg_locations.xs` | `geocode_all_stg_locations` | Batch geocoding |
| `functions/stg/47_geocode_stg_table.xs` | `geocode_stg_table` | Table geocoding |
| `functions/stg/47_process_geocoding_batch.xs` | `process_geocoding_batch` | Batch processing |
| `functions/stg/48_geocode_all_stg_tables.xs` | `geocode_all_stg_tables` | All tables geocoding |
| `functions/stg/calculate_free_time_status.xs` | `calculate_free_time_status` | Free time calculation |
| `functions/stg/generate_stg_alerts.xs` | `generate_stg_alerts` | Alert generation |
| `functions/stg/process_container_lifecycle.xs` | `process_container_lifecycle` | Lifecycle management |

### Echo Integration Functions

| File | Function | Description |
|------|----------|-------------|
| `functions/echo/20_echo_create_shipment.xs` | `echo_create_shipment` | Create Echo shipment |
| `functions/echo/21_echo_get_shipment_status.xs` | `echo_get_shipment_status` | Get shipment status |
| `functions/echo/22_echo_get_tracking.xs` | `echo_get_tracking` | Get tracking info |
| `functions/echo/23_echo_get_documents.xs` | `echo_get_documents` | Get shipping docs |
| `functions/echo/24_echo_cancel_shipment.xs` | `echo_cancel_shipment` | Cancel shipment |
| `functions/echo/25_echo_query_shipments.xs` | `echo_query_shipments` | Query shipments |
| `functions/echo/29_echo_get_rates.xs` | `echo_get_rates` | Get Echo rates |

### Newton AI Functions

| File | Function | Description |
|------|----------|-------------|
| `functions/newton/book_tai_shipment.xs` | `book_tai_shipment` | Book TAI shipment |
| `functions/newton/calculate_door_delivery_quote.xs` | `calculate_door_delivery_quote` | Door delivery pricing |
| `functions/newton/find_nearest_cfs.xs` | `find_nearest_cfs` | Find nearest CFS |
| `functions/newton/geocode_and_validate.xs` | `geocode_and_validate` | Address validation |
| `functions/newton/get_tai_trucking_quotes.xs` | `get_tai_trucking_quotes` | TAI trucking rates |
| `functions/newton/parse_email_with_fallback.xs` | `parse_email_with_fallback` | Email parsing |
| `functions/newton/send_quote_email.xs` | `send_quote_email` | Send quote email |
| `functions/newton/store_quote_record.xs` | `store_quote_record` | Save quote to DB |

### Email Functions

| File | Function | Description |
|------|----------|-------------|
| `functions/44_sendgrid_basic_send.xs` | `sendgrid_basic_send` | Basic email send |
| `functions/45_sendgrid_dynamic_send.xs` | `sendgrid_dynamic_send` | Template email |
| `functions/43_quote_email_notification.xs` | `quote_email_notification` | Quote notification |
| `functions/40_lcl_parse_email_inquiry.xs` | `lcl_parse_email_inquiry` | LCL email parsing |
| `functions/50_log_inbound_email.xs` | `log_inbound_email` | Log incoming email |

### Rate Calculation Functions

| File | Function | Description |
|------|----------|-------------|
| `functions/49_lcl_prepare_amass_quote_request.xs` | `lcl_prepare_amass_quote_request` | AMASS quote prep |
| `functions/41_lcl_prepare_tai_quote_request.xs` | `lcl_prepare_tai_quote_request` | TAI quote prep |

### Other Functions

| File | Function | Description |
|------|----------|-------------|
| `functions/analyze_freight_gemini.xs` | `analyze_freight_gemini` | AI freight analysis |
| `functions/optimize_route_claude.xs` | `optimize_route_claude` | AI route optimization |
| `functions/sync_to_supabase.xs` | `sync_to_supabase` | Supabase sync |
| `functions/estes_api/authenticate.xs` | `estes_authenticate` | Estes OAuth |
| `functions/14_update_stg_location_latlng.xs` | `update_stg_location_latlng` | Update coordinates |

---

## AI Agent Tools

### Shipping & Rate Tools

| File | Tool | Description |
|------|------|-------------|
| `tools/2_shipping_get_rate_quotes.xs` | `shipping_get_rate_quotes` | Multi-carrier rate shopping |
| `tools/3_get_rate_quote.xs` | `get_rate_quote` | Get single quote |
| `tools/8_get_ltl_rates.xs` | `get_ltl_rates` | LTL-specific rates |
| `tools/37_tai_ratequote.xs` | `tai_ratequote` | TAI TMS rate quote |
| `tools/echo_get_rates.xs` | `echo_get_rates` | Echo Global rates |
| `tools/estes_rate_quote.xs` | `estes_rate_quote` | Estes Express rates |
| `tools/34_xano_get_freight_quote.xs` | `xano_get_freight_quote` | Unified rate API |
| `tools/6_shipping_get_rate_quote.xs` | `shipping_get_rate_quote` | Rate quote |
| `tools/7_shipping_get_rate_quote_1.xs` | `shipping_get_rate_quote_1` | Rate quote v2 |

### Booking & Tracking Tools

| File | Tool | Description |
|------|------|-------------|
| `tools/5_shipment_book.xs` | `shipment_book` | Book shipment |
| `tools/19_shipment_book_1.xs` | `shipment_book_1` | Book shipment v2 |
| `tools/36_xano_book_shipment.xs` | `xano_book_shipment` | Unified booking |
| `tools/estes_track_shipment.xs` | `estes_track_shipment` | Estes tracking |
| `tools/estes_get_document.xs` | `estes_get_document` | Estes documents |
| `tools/4_quuote_id_result.xs` | `quote_id_result` | Quote result lookup |
| `tools/20_send_booking_notification.xs` | `send_booking_notification` | Booking notification |

### Calculation Tools

| File | Tool | Description |
|------|------|-------------|
| `tools/32_calculate_nmfc_freight_class.xs` | `calculate_nmfc_freight_class` | Freight class calc |
| `tools/calculate_ipi_costs.xs` | `calculate_ipi_costs` | IPI cost calculation |
| `tools/calculate_stg_terminal_fees.xs` | `calculate_stg_terminal_fees` | Terminal fees |
| `tools/determine_freight_class.xs` | `determine_freight_class` | Freight class |
| `tools/12_door_delivery_find_closest_stg.xs` | `door_delivery_find_closest_stg` | Find nearest CFS |
| `tools/13_door_delivery_calculate_ipi_costs.xs` | `door_delivery_calculate_ipi_costs` | IPI costs |
| `tools/14_door_delivery_calculate_stg_terminal_fees.xs` | `door_delivery_calculate_stg_terminal_fees` | Terminal fees |

### Email Tools

| File | Tool | Description |
|------|------|-------------|
| `tools/10_parse_email_smart_shipping.xs` | `parse_email_smart_shipping` | Smart email parsing |
| `tools/39_parse_incoming_email_to_extract_shipment_details.xs` | `parse_incoming_email` | Email extraction |
| `tools/lcl_parse_email_inquiry.xs` | `lcl_parse_email_inquiry` | LCL email parsing |
| `tools/quote_email_notification.xs` | `quote_email_notification` | Quote notification |
| `tools/sendgrid_basic_send.xs` | `sendgrid_basic_send` | Basic email |
| `tools/lcl_email_quote.xs` | `lcl_email_quote` | LCL quote email |
| `tools/17_process_email_agent.xs` | `process_email_agent` | Email processing |

### Customer Service Tools

| File | Tool | Description |
|------|------|-------------|
| `tools/23_get_user_information.xs` | `get_user_information` | Get user profile |
| `tools/24_update_user_information.xs` | `update_user_information` | Update user |
| `tools/25_send_verification_code.xs` | `send_verification_code` | Send verification |
| `tools/26_change_subscription.xs` | `change_subscription` | Update subscription |
| `tools/27_search_documentation.xs` | `search_documentation` | Search docs |
| `tools/28_create_support_ticket.xs` | `create_support_ticket` | Create ticket |

### SEO Tools

| File | Tool | Description |
|------|------|-------------|
| `tools/seo_analyze_page_meta.xs` | `seo_analyze_page_meta` | Meta analysis |
| `tools/seo_analyze_headings.xs` | `seo_analyze_headings` | Heading structure |
| `tools/seo_analyze_images.xs` | `seo_analyze_images` | Image SEO |
| `tools/seo_analyze_links.xs` | `seo_analyze_links` | Link analysis |
| `tools/seo_generate_recommendations.xs` | `seo_generate_recommendations` | SEO recommendations |

### Utility Tools

| File | Tool | Description |
|------|------|-------------|
| `tools/1_search_xano_docs.xs` | `search_xano_docs` | Search documentation |
| `tools/11_api_geocode_zipcode.xs` | `api_geocode_zipcode` | Geocode zip |
| `tools/47_stg_location.xs` | `stg_location` | STG location lookup |
| `tools/invoke_agent.xs` | `invoke_agent` | Invoke another agent |
| `tools/log_agent.xs` | `log_agent` | Log agent activity |
| `tools/15_full_options_list.xs` | `full_options_list` | All options |
| `tools/35_options_accessorials.xs` | `options_accessorials` | Accessorial options |
| `tools/18_sync_accessorials.xs` | `sync_accessorials` | Sync accessorials |
| `tools/21_enstein.xs` | `einstein` | Einstein AI |

### AMASS/LCL Tools

| File | Tool | Description |
|------|------|-------------|
| `tools/50_lcl_prepare_amass_quote_request.xs` | `lcl_prepare_amass_quote_request` | AMASS quote prep |
| `tools/51_ltl_prepare_tai_quote_request.xs` | `ltl_prepare_tai_quote_request` | TAI quote prep |
| `tools/40_prepare_tai_api_request_structure.xs` | `prepare_tai_api_request_structure` | TAI request |
| `tools/31_EFQ_MCP_SERVER.xs` | `efq_mcp_server` | EFQ MCP tool |

---

## AI Agents

### Core Freight Agents

| File | Agent | Provider | Description |
|------|-------|----------|-------------|
| `agents/3_freight_flow_agent.xs` | Freight Flow Agent | Gemini (xano-free) | Main freight assistant |
| `agents/pricing_agent.xs` | Pricing Agent | Gemini | Rate calculation |
| `agents/pricing_agent_v2.xs` | Pricing Agent v2 | OpenAI | Enhanced pricing |
| `agents/booking_agent.xs` | Booking Agent | Gemini | Shipment booking |
| `agents/dispatch_agent.xs` | Dispatch Agent | Gemini | Dispatch management |
| `agents/manager_agent.xs` | Manager Agent | Gemini | Multi-agent orchestration |
| `agents/shipping_agent.xs` | Shipping Agent | Gemini | Shipping operations |

### Customer Service Agents

| File | Agent | Provider | Description |
|------|-------|----------|-------------|
| `agents/6_customer_support_agent.xs` | Customer Support | Gemini/OpenAI | General inquiries |
| `agents/customer_service_agent.xs` | Customer Service | Gemini | Customer service |
| `agents/customer_service_agent_v2.xs` | Customer Service v2 | OpenAI | Enhanced CS |

### Specialized Agents

| File | Agent | Provider | Description |
|------|-------|----------|-------------|
| `agents/email_parser_agent.xs` | Email Parser | Gemini | Parse inbound emails |
| `agents/seo_agent.xs` | SEO Agent | Gemini | SEO analysis |
| `agents/amass_amb_pricing_manager.xs` | AMASS Pricing | Gemini | AMASS pricing logic |
| `agents/1_simple_google_agent.xs` | Simple Google | xano-free | Basic assistant demo |

### Agent Subdirectories

| Directory | Purpose |
|-----------|---------|
| `agents/booking/` | Booking agent configurations |
| `agents/customer_service/` | Customer service variations |
| `agents/dispatch/` | Dispatch management |
| `agents/email_parser/` | Email parsing agents |
| `agents/manager/` | Orchestrator agents |
| `agents/pricing/` | Pricing agents |
| `agents/triggers/` | Agent trigger configs |

---

## MCP Servers

### FreightFlow AI MCP Server

**File**: `mcp_servers/2_freigt_flow_ai.xs`  
**Name**: FreightFlow AI  
**Purpose**: Expose freight tools to external AI models (Claude, ChatGPT)

**SSE Endpoints**:
- `https://xjlt-4ifj-k7qu.n7e.xano.io/x2/mcp/14mHnzDR/mcp/sse`
- `https://xjlt-4ifj-k7qu.n7e.xano.io/x2/mcp/freight_flow_ai_v1/mcp/sse`

### Supabase Sync MCP Server

**File**: `mcp_servers/7_supabase.xs`  
**Name**: Supabase Sync  
**Purpose**: Sync data between Xano and Supabase

---

## Scheduled Tasks

| File | Task | Schedule | Description |
|------|------|----------|-------------|
| `tasks/1_lfd_monitor.xs` | LFD Monitor | Daily 6:00 AM | Monitor Last Free Day expiration |
| `tasks/2_stg_lfd_monitor_einstein.xs` | STG LFD Einstein | Daily 7:00 AM | AI-powered LFD monitoring |
| `tasks/quote_monitor.xs` | Quote Monitor | Every 15 minutes | Quote expiration reminders |
| `tasks/daily_quote_summary.xs` | Daily Quote Summary | Daily 8:00 AM | Daily quote report |
| `tasks/sync_stg_containers.xs` | Sync STG Containers | Hourly | Sync container data |

---

## Static Assets

### HTML Pages

| File | Purpose |
|------|---------|
| `static/agent_test_suite.html` | Test AI agent interactions |
| `static/chatbot.html` | Embedded chatbot interface |
| `static/quote_tracker.html` | Public quote tracking page |
| `index.html` | Landing page |

### AMASS Pages

| File | Purpose |
|------|---------|
| `static/amass/container-tracking.html` | Container tracking UI |
| `static/amass/customer-crm.html` | Customer CRM interface |
| `static/amass/role-management.html` | Role management UI |

### Documentation

| File | Purpose |
|------|---------|
| `static/door_delivery_skill.md` | Door delivery skill docs |
| `static/xanoskill.md` | XanoScript skill docs |

---

## Documentation

### XanoScript Guides

| File | Purpose |
|------|---------|
| `docs/table_guideline.md` | Table creation syntax |
| `docs/table_examples.md` | Table definition examples |
| `docs/function_guideline.md` | Function development |
| `docs/function_examples.md` | Function code examples |
| `docs/api_query_guideline.md` | API endpoint patterns |
| `docs/api_query_examples.md` | API code examples |
| `docs/db_query_guideline.md` | Database query syntax |
| `docs/expression_guideline.md` | Expression lexicon |
| `docs/functions.md` | Statement reference |
| `docs/input_guideline.md` | Input parameter syntax |
| `docs/tips_and_tricks.md` | XanoScript best practices |

### AI Development Guides

| File | Purpose |
|------|---------|
| `docs/agent_guideline.md` | AI agent development |
| `docs/agent_examples.md` | Agent configuration examples |
| `docs/tool_guideline.md` | Tool creation guide |
| `docs/tool_examples.md` | Tool code examples |
| `docs/mcp_server_guideline.md` | MCP server setup |
| `docs/mcp_server_examples.md` | MCP configuration examples |

### Other Documentation

| File | Purpose |
|------|---------|
| `docs/task_guideline.md` | Scheduled task patterns |
| `docs/task_examples.md` | Task code examples |
| `docs/build_from_lovable.md` | Lovable migration guide |
| `docs/frontend_guideline.md` | Frontend development |
| `docs/unit_testing_guideline.md` | Unit testing guide |

### Project Documentation

| File | Purpose |
|------|---------|
| `AGENTS.md` | Agent development strategy |
| `CLAUDE.md` | Claude AI instructions |
| `README.md` | Project overview |
| `PROJECT_DOCUMENTATION.md` | Complete documentation |
| `WORKSPACE_DOCUMENTATION.md` | Workspace inventory |
| `database-schema.md` | Database schema reference |
| `api-schemas.md` | API request/response schemas |
| `DEPLOYMENT-GUIDE.md` | Deployment instructions |
| `STG_QUICK_START_GUIDE.md` | STG tracking quick start |
| `STG_TRACKING_IMPLEMENTATION_PLAN.md` | STG implementation |
| `SEO-ASSESSMENT-REPORT.md` | SEO analysis report |
| `SEO-TRANSFORMATION-WORKFLOW.md` | SEO workflow |

---

## Migrations

| File | Purpose |
|------|---------|
| `migrations/001_fix_stg_facility_fees.sql` | Fix facility fees schema |
| `migrations/001_schema_changes_FOR_XANO_AI.sql` | AI schema changes |
| `migrations/002_data_updates_RUN_MANUALLY.sql` | Manual data updates |
| `migrations/002_lax_sample_data.sql` | LAX sample data |
| `migrations/003_populate_decimals_RUN_MANUALLY.sql` | Decimal conversion |
| `migrations/stg_facilities_import_data.json` | STG facility import data |
| `migrations/DEPLOYMENT_GUIDE.md` | Migration deployment guide |

---

## External Integrations

### Carrier APIs

| Integration | Provider | Capabilities |
|-------------|----------|--------------|
| TAI TMS | TAI Software | Rates, Booking, Tracking |
| Echo Global | Echo Global Logistics | Rates, Booking, Documents |
| Estes Express | Estes | Rates, Booking, Tracking, Documents |
| CH Robinson | CH Robinson | Rates, Tracking |
| TQL | TQL | Rates, Booking |
| Maersk | Maersk | Schedules, Tracking |
| STG USA | STG | Container Tracking |

### Third-Party Services

| Service | Purpose |
|---------|---------|
| Google Maps | Geocoding, Distance Calculation |
| SendGrid | Email Sending |
| Mailgun | Email Receiving |
| Stripe | Payment Processing |
| Google Gemini | AI/LLM (Primary) |
| Anthropic Claude | AI/LLM |
| OpenAI | AI/LLM |

---

## Environment Variables

### API Keys

| Variable | Service |
|----------|---------|
| `GEMINI_API_KEY` | Google Gemini AI |
| `ANTHROPIC_API_KEY` | Anthropic Claude |
| `OPENAI_API_KEY` | OpenAI GPT |
| `GOOGLE_MAPS_KEY` | Google Maps |
| `SENDGRID_API_KEY` | SendGrid Email |
| `MAILGUN_API_KEY` | Mailgun Email |
| `STRIPE_SECRET_KEY` | Stripe Payments |

### Carrier Credentials

| Variable | Service |
|----------|---------|
| `TAI_API_KEY` | TAI TMS |
| `ECHO_API_KEY` | Echo Global |
| `ESTES_API_KEY` | Estes Express |
| `CHR_API_KEY` | CH Robinson |
| `TQL_API_KEY` | TQL |
| `MAERSK_API_KEY` | Maersk |

### STG Credentials

| Variable | Service |
|----------|---------|
| `STG_VALIDATION_KEY` | STG API Key |
| `STG_CUSTOMER_CODE` | STG Customer Code |

---

## Configuration Files

| File | Purpose |
|------|---------|
| `.mcp.json` | Claude MCP integration |
| `xano-mcp-config.json` | MCP server configuration |
| `mcp-servers-config.json` | Alternative MCP config |
| `context.md` | Project context |

---

## Summary Statistics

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
| Documentation Files | 25+ |
| Static Pages | 10+ |
| Migration Files | 7 |

---

**Last Updated**: January 1, 2026  
**Workspace**: Xano MVP (Workspace ID 1)  
**Project**: FreightFlow Pro  
**Status**: Active Development
