# FreightFlow Pro Database Schema

## Core Business Tables

### customer
Customer records with credit and contact information.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key, auto-increment |
| name | text | Customer/company name |
| email | text | Primary contact email |
| phone | text | Primary phone number |
| company | text | Company name |
| address | text | Billing address |
| city | text | City |
| state | text | State code |
| zip | text | ZIP code |
| credit_limit | decimal | Credit limit in USD |
| payment_terms | integer | Net days (30, 45, 60) |
| status | enum | active, suspended, closed |
| created_at | timestamp | Record creation |
| updated_at | timestamp | Last update |

### quote_request
Inbound quote requests captured from emails or web forms.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| customer_id | integer | FK to customer |
| source | enum | email, web, phone, api |
| email_raw | text | Original email content |
| email_from | text | Sender email address |
| email_subject | text | Email subject line |
| parsed_data | json | Extracted shipment details |
| pol | text | Port of Loading |
| pod | text | Port of Discharge |
| delivery_zip | text | Destination ZIP |
| commodity | text | Product description |
| hs_code | text | HS code if provided |
| pieces | integer | Number of pieces |
| weight_kg | decimal | Total weight in kg |
| cbm | decimal | Total volume in CBM |
| dimensions | json | L×W×H for each piece |
| special_requirements | json | Hazmat, liftgate, etc. |
| status | enum | pending, quoted, expired, booked |
| assigned_to | integer | FK to user (if manual) |
| created_at | timestamp | Request received |
| updated_at | timestamp | Last status change |

### quote
Generated quotes with itemized cost breakdown.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| quote_number | text | Human-readable quote ID (Q-2025-001234) |
| request_id | integer | FK to quote_request |
| customer_id | integer | FK to customer |
| origin_port | text | POL code |
| destination_port | text | POD code |
| stg_facility_id | integer | FK to stg_facility_fees |
| delivery_address | text | Full delivery address |
| delivery_zip | text | Delivery ZIP |
| cargo_pieces | integer | Number of pieces |
| cargo_weight_kg | decimal | Total weight |
| cargo_cbm | decimal | Total volume |
| chargeable_weight | decimal | W/M weight used for pricing |
| freight_class | integer | NMFC freight class |
| ocean_cost | decimal | Ocean freight charges |
| ipi_cost | decimal | IPI inland charges |
| terminal_handling | decimal | Terminal handling fee |
| terminal_documentation | decimal | Documentation fee |
| terminal_drayage | decimal | Drayage fee |
| terminal_storage | decimal | Storage fees |
| trucking_cost | decimal | Final mile delivery |
| fuel_surcharge | decimal | Fuel surcharge |
| accessorial_total | decimal | Accessorial charges |
| total_cost | decimal | Grand total |
| margin_percent | decimal | Margin applied |
| margin_amount | decimal | Margin in USD |
| sell_rate | decimal | Customer price |
| transit_days | integer | Estimated transit time |
| valid_until | date | Quote expiration |
| status | enum | draft, sent, accepted, expired, declined |
| sent_at | timestamp | When quote was sent |
| accepted_at | timestamp | When customer accepted |
| created_at | timestamp | Quote generated |
| created_by | text | Agent or user who created |

### shipment
Booked shipments with tracking information.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| shipment_number | text | Internal reference (SH-2025-001234) |
| quote_id | integer | FK to quote |
| customer_id | integer | FK to customer |
| carrier_id | integer | FK to carrier |
| carrier_scac | text | Carrier SCAC code |
| tracking_number | text | Carrier PRO number |
| bol_number | text | Bill of Lading number |
| status | enum | booked, picked_up, in_transit, out_for_delivery, delivered, exception, cancelled |
| shipper_name | text | Origin contact name |
| shipper_address | text | Origin address |
| shipper_city | text | Origin city |
| shipper_state | text | Origin state |
| shipper_zip | text | Origin ZIP |
| shipper_phone | text | Origin phone |
| consignee_name | text | Destination contact |
| consignee_address | text | Destination address |
| consignee_city | text | Destination city |
| consignee_state | text | Destination state |
| consignee_zip | text | Destination ZIP |
| consignee_phone | text | Destination phone |
| pickup_date | date | Scheduled pickup |
| pickup_time_start | time | Pickup window start |
| pickup_time_end | time | Pickup window end |
| actual_pickup | timestamp | Actual pickup time |
| estimated_delivery | date | Original ETA |
| actual_delivery | timestamp | Actual delivery time |
| pod_received | boolean | POD obtained |
| pod_document | text | POD file reference |
| special_instructions | text | Delivery notes |
| created_at | timestamp | Booking created |
| updated_at | timestamp | Last update |

### shipment_event
Tracking events timeline for shipments.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| shipment_id | integer | FK to shipment |
| event_type | enum | booked, pickup_scheduled, picked_up, departed, arrived, out_for_delivery, delivered, exception, delay |
| event_time | timestamp | When event occurred |
| location | text | Event location |
| city | text | City |
| state | text | State |
| notes | text | Event details |
| source | enum | carrier, manual, system |
| created_at | timestamp | Record created |

### support_ticket
Customer service tickets and issues.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| ticket_number | text | Reference (TKT-2025-001234) |
| customer_id | integer | FK to customer |
| shipment_id | integer | FK to shipment (optional) |
| quote_id | integer | FK to quote (optional) |
| subject | text | Issue summary |
| description | text | Full description |
| priority | enum | low, medium, high, critical |
| status | enum | open, in_progress, pending_customer, resolved, closed |
| assigned_to | integer | FK to user |
| resolution | text | Resolution notes |
| created_at | timestamp | Ticket opened |
| updated_at | timestamp | Last activity |
| resolved_at | timestamp | Resolution time |

## Reference Tables

### carrier
Carrier information and API credentials.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| name | text | Carrier name |
| scac | text | SCAC code |
| type | enum | ltl, ftl, ocean, air |
| api_provider | enum | tai, echo, direct |
| api_endpoint | text | API base URL |
| api_credentials | json | Encrypted credentials |
| is_active | boolean | Available for booking |
| rating | decimal | Performance rating |
| created_at | timestamp | Record created |

### stg_facility_fees
STG Logistics CFS facility locations and fee structures.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| code | text | Facility code (LAX, NYC, etc.) |
| name | text | Facility name |
| address | text | Street address |
| city | text | City |
| state | text | State |
| zip | text | ZIP code |
| latitude | decimal | GPS latitude |
| longitude | decimal | GPS longitude |
| port_affiliation | text | Associated port (LAX, NYC) |
| handling_fee | decimal | Per shipment |
| documentation_fee | decimal | Per shipment |
| drayage_fee | decimal | Port to CFS |
| storage_rate | decimal | Per day after free days |
| free_storage_days | integer | Days before charges |
| exam_fee | decimal | If exam required |
| chassis_rate | decimal | Per day |
| is_active | boolean | Facility operational |
| created_at | timestamp | Record created |

### ipi_rates
Inland Point Intermodal rate tables.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| origin_port | text | Origin port code |
| destination_zip_start | text | ZIP range start |
| destination_zip_end | text | ZIP range end |
| destination_state | text | State code |
| rate_per_wm | decimal | Rate per W/M |
| minimum_charge | decimal | Minimum charge |
| transit_days | integer | Transit time |
| effective_date | date | Rate effective from |
| expiration_date | date | Rate expires |
| created_at | timestamp | Record created |

### accessorial
Accessorial service codes and fees.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| code | text | Service code |
| name | text | Service name |
| description | text | Full description |
| provider | enum | tai, echo, all |
| type | enum | origin, destination, special |
| default_fee | decimal | Standard charge |
| is_active | boolean | Available |

### package_types
Package type codes for rating.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| code | integer | Package code (120, 100, etc.) |
| name | text | Package name |
| description | text | Description |

### hazmat_classes
Hazardous materials classifications.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| class | text | DOT class (1.1, 2.1, 3, etc.) |
| division | text | Division if applicable |
| name | text | Class name |
| description | text | Full description |
| requires_placard | boolean | Placard required |
| special_handling | json | Handling requirements |

## Agent Tables

### agent_conversation
AI agent conversation sessions.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| agent_id | integer | Agent ID (5, 10-14) |
| agent_name | text | Agent name |
| trigger_type | enum | email, webhook, api, internal, scheduled |
| trigger_source | text | Source identifier |
| customer_id | integer | FK to customer (if applicable) |
| quote_request_id | integer | FK to quote_request (if applicable) |
| status | enum | active, completed, failed, escalated |
| started_at | timestamp | Conversation start |
| ended_at | timestamp | Conversation end |
| duration_seconds | integer | Total duration |
| tokens_used | integer | LLM tokens consumed |
| error_message | text | Error if failed |

### agent_message
Individual messages within conversations.

| Column | Type | Description |
|--------|------|-------------|
| id | integer | Primary key |
| conversation_id | integer | FK to agent_conversation |
| role | enum | user, assistant, system, tool |
| content | text | Message content |
| tool_name | text | Tool called (if tool role) |
| tool_input | json | Tool input parameters |
| tool_output | json | Tool response |
| tokens | integer | Tokens for this message |
| created_at | timestamp | Message timestamp |

## Indexes

```sql
-- Performance indexes
CREATE INDEX idx_quote_request_status ON quote_request(status);
CREATE INDEX idx_quote_request_customer ON quote_request(customer_id);
CREATE INDEX idx_quote_customer_status ON quote(customer_id, status);
CREATE INDEX idx_quote_valid_until ON quote(valid_until);
CREATE INDEX idx_shipment_status ON shipment(status);
CREATE INDEX idx_shipment_customer ON shipment(customer_id);
CREATE INDEX idx_shipment_tracking ON shipment(tracking_number);
CREATE INDEX idx_shipment_event_shipment ON shipment_event(shipment_id);
CREATE INDEX idx_stg_facility_port ON stg_facility_fees(port_affiliation);
CREATE INDEX idx_stg_facility_location ON stg_facility_fees(latitude, longitude);
CREATE INDEX idx_ipi_rates_origin ON ipi_rates(origin_port);
CREATE INDEX idx_agent_conversation_agent ON agent_conversation(agent_id);
CREATE INDEX idx_agent_message_conversation ON agent_message(conversation_id);
```
