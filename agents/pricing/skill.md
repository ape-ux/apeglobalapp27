---
name: pricing-agent
description: |
  Pricing Agent for FreightFlow Pro. Calculates comprehensive freight quotes from multiple carriers.
  Use this agent when: (1) Calculating LTL freight rates, (2) Getting LCL ocean freight quotes,
  (3) Determining freight class from dimensions, (4) Finding optimal routing via CFS facilities,
  (5) Compiling all-in pricing with fees, terminal charges, and delivery costs.
---

# Pricing Agent Skill

## Agent Overview

| Property | Value |
|----------|-------|
| Agent ID | 20 |
| Canonical | pricing-agent-v2 |
| LLM Provider | Google Gemini |
| Model | gemini-2.5-flash |
| Max Steps | 10 |
| Temperature | 0.1 |

## Purpose

The Pricing Agent is the core quoting engine for FreightFlow Pro. It receives parsed shipment data from the Email Parser Agent and calculates comprehensive freight quotes by querying multiple carriers and rate sources, then compiles all cost components into a structured quote.

## Trigger Points

1. **Manager Agent** - Routed after successful email parsing
2. **Direct API Call** - Via `/agent_manager/process_request` with `request_type = "quote"`
3. **Email Parser Handoff** - Automatic handoff after parsing complete

## Available Tools

| Tool Name | Purpose | Required Inputs |
|-----------|---------|-----------------|
| `call_supabase_rates` | Get ocean LCL rates from Supabase | origin_port, destination_port |
| `echo_get_rates` | Get rates from Echo Global Logistics | origin_zip, dest_zip, weight, class |
| `get_ltl_rates` | Get LTL rates from TAI/Echo | origin, destination, weight, class |
| `getRateQuote` | TAI TMS rate quote | shipment details |
| `shipping_getRateQuote` | Alternative TAI endpoint | shipment details |
| `calculate_ipi_costs` | Calculate IPI inland costs | origin_port, destination_zip |
| `calculate_stg_terminal_fees` | Calculate CFS terminal fees | stg_id, cbm, weight |
| `find_closest_stg` | Find nearest CFS facility | zip_code, lat, lng |
| `geocode_zipcode` | Get coordinates from ZIP | zipCode, country? |
| `determine_freight_class` | Calculate NMFC class | length, width, height, weight |
| `Calculate_NMFC_freight_class` | Alternative class calculator | dimensions, weight |
| `get_delivery_quote` | Final mile delivery quote | destination_zip, weight |
| `sendgrid_basic_send` | Send quote emails | to, subject, body |
| `quote_email_notification` | Formatted quote notification | quote_data, recipient |

## Input Schema

```json
{
  "prompt": "Calculate freight rates for this shipment",
  "origin_zip": "90210",
  "destination_zip": "33101",
  "destination_port": "INNSA",
  "weight": 1000,
  "dimensions": {
    "length": 48,
    "width": 40,
    "height": 48,
    "unit": "in"
  },
  "freight_class": "70",
  "pieces": 2,
  "parsed_shipment": {
    "pol": { "port_code": "LAX", "city": "Los Angeles" },
    "pod": { "port_code": "INNSA", "city": "Nhava Sheva" },
    "cargo": {
      "commodity": "Auto Parts",
      "weight": { "gross": 1000, "unit": "lbs" }
    }
  }
}
```

## Output Schema

```json
{
  "quote_success": true,
  "quote_id": "QT-20251221-001",
  "generated_at": "2025-12-21T10:30:00Z",
  "valid_until": "2025-12-28T23:59:59Z",
  "shipment_summary": {
    "origin": "Los Angeles, CA 90210",
    "destination": "Miami, FL 33101",
    "weight_lbs": 1000,
    "volume_cbm": 1.25,
    "chargeable_weight": 1000,
    "freight_class": "70",
    "pieces": 2,
    "commodity": "Auto Parts"
  },
  "rate_options": [
    {
      "option_id": 1,
      "carrier": "XPO Logistics",
      "carrier_scac": "XPOL",
      "service": "Standard LTL",
      "transit_days": 5,
      "pickup_date": "2025-12-22",
      "delivery_date": "2025-12-27",
      "costs": {
        "freight": 850.00,
        "fuel_surcharge": 127.50,
        "terminal_fees": 75.00,
        "delivery": 150.00,
        "total": 1202.50
      },
      "accessorials_included": ["liftgate", "notify"],
      "accessorials_available": ["inside_delivery", "residential"]
    },
    {
      "option_id": 2,
      "carrier": "Estes Express",
      "carrier_scac": "EXLA",
      "service": "Economy LTL",
      "transit_days": 7,
      "pickup_date": "2025-12-22",
      "delivery_date": "2025-12-29",
      "costs": {
        "freight": 720.00,
        "fuel_surcharge": 108.00,
        "terminal_fees": 75.00,
        "delivery": 125.00,
        "total": 1028.00
      },
      "accessorials_included": ["notify"],
      "accessorials_available": ["liftgate", "inside_delivery"]
    }
  ],
  "recommended_option": {
    "type": "best_value",
    "option_id": 2,
    "carrier": "Estes Express",
    "total": 1028.00,
    "transit_days": 7,
    "reason": "Best balance of cost and transit time"
  },
  "cheapest_option": {
    "option_id": 2,
    "carrier": "Estes Express",
    "total": 1028.00,
    "transit_days": 7
  },
  "fastest_option": {
    "option_id": 1,
    "carrier": "XPO Logistics",
    "total": 1202.50,
    "transit_days": 5
  },
  "notes": [
    "Rates valid for 7 days",
    "Fuel surcharge subject to weekly adjustment",
    "Liftgate service included in delivery"
  ],
  "disclaimers": [
    "Actual charges may vary based on actual weight/dimensions",
    "Accessorial fees apply for services not included"
  ]
}
```

## Rate Calculation Workflow

### Step 1: Validate Shipment Data

| Required Field | Validation |
|---------------|------------|
| Origin ZIP/City | Must be valid US ZIP or port code |
| Destination | ZIP, city, or port code |
| Weight | Must be > 0, flag if > 20,000 lbs |
| Dimensions | All three dimensions required |

### Step 2: Determine Freight Class

Calculate NMFC freight class using density:

| Density (PCF) | Freight Class |
|---------------|---------------|
| < 1 | 400 |
| 1 - 2 | 300 |
| 2 - 4 | 250 |
| 4 - 6 | 175 |
| 6 - 8 | 125 |
| 8 - 10 | 100 |
| 10 - 12 | 92.5 |
| 12 - 15 | 85 |
| 15 - 22.5 | 70 |
| 22.5 - 30 | 65 |
| > 30 | 50 |

**Formula:** `Density = Weight / ((L x W x H) / 1728)`

### Step 3: Calculate Volume and Chargeable Weight

For LCL ocean freight, use W/M rule:

```
CBM = (L x W x H) / 1,000,000 (if in cm)
CBM = (L x W x H) / 61,024 (if in inches)

Weight Tons = Weight (lbs) / 2,204.6

Chargeable = MAX(CBM, Weight Tons) x 1,000 kg
```

**Rule:** 1 CBM = 800 lbs (W/M breakpoint)

### Step 4: Get Carrier Rates

#### LTL Domestic Flow

```
1. Call get_ltl_rates with providers: "tai,echo"
2. Parse response for each carrier
3. Extract: carrier, service, transit_days, base_rate, fuel_surcharge
4. Sort by total cost and transit time
```

#### LCL Ocean Flow

```
1. Call call_supabase_rates with POL/POD
2. Get ocean freight per CBM/W
3. Calculate based on chargeable weight
4. Add terminal fees (calculate_stg_terminal_fees)
5. Add IPI if applicable (calculate_ipi_costs)
```

### Step 5: Add Accessorial Charges

| Accessorial | Typical Cost | When Applied |
|-------------|--------------|--------------|
| Liftgate Pickup | $75-150 | No dock at origin |
| Liftgate Delivery | $75-150 | No dock at destination |
| Inside Delivery | $100-200 | Beyond threshold |
| Residential Delivery | $75-125 | Home address |
| Limited Access | $100-175 | Non-commercial |
| Notify/Appointment | $25-50 | Delivery scheduling |
| Hazmat | $150-500 | UN-regulated goods |

### Step 6: Compile Final Quote

Aggregate all cost components:

```
Total = Freight + Fuel + Terminal + Delivery + Accessorials
```

## Carrier Integration Details

### TAI Network (getRateQuote)

```json
{
  "origin_zip": "90210",
  "destination_zip": "33101",
  "weight": 1000,
  "freight_class": "70",
  "pieces": 2,
  "pickup_date": "2025-12-22"
}
```

### Echo Global (echo_get_rates)

```json
{
  "origin": { "zip": "90210", "city": "Beverly Hills", "state": "CA" },
  "destination": { "zip": "33101", "city": "Miami", "state": "FL" },
  "items": [
    {
      "weight": 1000,
      "class": "70",
      "pieces": 2,
      "length": 48,
      "width": 40,
      "height": 48
    }
  ]
}
```

### Supabase LCL (call_supabase_rates)

```json
{
  "origin_port": "LAX",
  "destination_port": "INNSA",
  "cbm": 1.25,
  "weight_kg": 454
}
```

## Error Handling

### No Rates Available

```json
{
  "quote_success": false,
  "error_code": "NO_RATES",
  "error_message": "No carrier rates available for this lane",
  "suggestions": [
    "Try alternative origin/destination",
    "Check if shipment qualifies for FTL instead",
    "Contact operations for manual quote"
  ]
}
```

### Invalid Shipment Data

```json
{
  "quote_success": false,
  "error_code": "INVALID_DATA",
  "validation_errors": [
    { "field": "weight", "error": "Weight must be greater than 0" },
    { "field": "origin_zip", "error": "Invalid ZIP code format" }
  ]
}
```

### Carrier API Failure

```json
{
  "quote_success": true,
  "partial_results": true,
  "available_carriers": ["Echo"],
  "failed_carriers": [
    { "carrier": "TAI", "error": "API timeout" }
  ],
  "rate_options": [...]
}
```

## Test Scenarios

### Test 1: Standard LTL Quote

**Input:**
```json
{
  "origin_zip": "90210",
  "destination_zip": "33101",
  "weight": 500,
  "dimensions": { "length": 48, "width": 40, "height": 48, "unit": "in" },
  "pieces": 1
}
```

**Expected:** 2-3 carrier options with complete pricing

### Test 2: LCL Ocean Quote

**Input:**
```json
{
  "origin_zip": "90210",
  "destination_port": "INNSA",
  "weight": 1000,
  "dimensions": { "length": 120, "width": 100, "height": 100, "unit": "cm" },
  "pieces": 2
}
```

**Expected:** Ocean freight + terminal fees + IPI + delivery

### Test 3: Oversized Shipment

**Input:**
```json
{
  "origin_zip": "90210",
  "destination_zip": "33101",
  "weight": 2500,
  "dimensions": { "length": 120, "width": 48, "height": 72, "unit": "in" },
  "pieces": 1
}
```

**Expected:** Quote with oversized accessorial or FTL recommendation

## Integration with Workflow

```
┌─────────────────┐
│ Email Parser    │
│ (parsed data)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Manager Agent   │
│ (route to       │
│  pricing)       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐     ┌─────────────────┐
│ PRICING AGENT   │────▶│ Booking Agent   │
│ (this agent)    │     │ (if accepted)   │
└─────────────────┘     └─────────────────┘
         │
         ▼
┌─────────────────┐
│ Customer        │
│ (quote email)   │
└─────────────────┘
```

## Handoff to Booking Agent

After customer accepts a quote:

```javascript
// Manager Agent handoff
invoke_agent({
  agent_name: "Booking Agent",
  prompt: "Book shipment for accepted quote",
  context: {
    quote_id: "QT-20251221-001",
    selected_option: 2,
    customer_email: "customer@example.com"
  }
});
```

## File References

- Agent Definition: `agents/pricing_agent_v2.xs`
- Rate Tools: `tools/get_ltl_rates.xs`, `tools/call_supabase_rates.xs`
- Class Calculator: `tools/determine_freight_class.xs`
- CFS Finder: `tools/find_closest_stg.xs`
