// MCP server exposing freight quoting tools for LCL ocean freight, trucking, and logistics pricing. Powered by the Amass Amb Pricing Manager agent.
mcp_server "Freight Quoting MCP" {
  canonical = "14mHnzDR"
  instructions = """
    This MCP server provides access to freight quoting capabilities for LCL (Less than Container Load) ocean freight shipments.
    
    Available Tools:
    - enstein: Primary AI agent interface for comprehensive quote generation
    - calculate_ipi_costs: Calculate IPI (Inland Point Intermodal) costs
    - calculate_stg_terminal_fees: Calculate terminal handling fees
    - call_supabase_rates: Look up ocean freight rates
    - echo_get_rates: Get Echo Global LTL trucking rates
    - Calculate_NMFC_freight_class: Determine freight class based on density
    - find_closest_stg: Find nearest STG/CFS facility
    - geocode_zipcode: Convert ZIP codes to coordinates
    - get_delivery_quote: Get final mile delivery quotes
    - get_reference_options: Get accessorial and package codes
    - lcl_prepare_tai_quote_request: Prepare TAI API quote request
    - Prepare_TAI_API_request_structure: Build TAI request structure
    - Parse_incoming_email_to_extract_shipment_details: Parse email for shipment data
    
    Use Cases:
    1. Get door-to-port LCL quotes for ocean freight shipments
    2. Calculate all-in rates including trucking, ocean freight, and terminal fees
    3. Determine freight class based on shipment dimensions and weight
    4. Find optimal routing through CFS facilities
    
    Workflow:
    When a user needs an LCL quote, use the enstein tool with:
    - Origin location (city, state, ZIP code)
    - Destination port or country
    - Cargo details (dimensions, weight, commodity, quantity)
    - Package type (pallet, crate, boxes, etc.)
    
    The tool will return a comprehensive quote with rate breakdowns, transit times, and routing information.
    
    Notes:
    - All rates are in USD unless otherwise specified
    - Transit times are estimates and subject to carrier schedules
    - Quotes are typically valid for 7-14 days
    - Special commodities may require additional surcharges
    """
  tags = ["freight", "logistics", "lcl", "ocean", "quoting", "amass-amb"]
  tools = [
    {name: "enstein"}
    {name: "calculate_ipi_costs"}
    {name: "calculate_stg_terminal_fees"}
    {name: "call_supabase_rates"}
    {name: "echo_get_rates"}
    {name: "Calculate_NMFC_freight_class"}
    {name: "door_delivery/find_closest_stg"}
    {name: "geocode_zipcode"}
    {name: "get_delivery_quote"}
    {name: "get_reference_options"}
    {name: "Prepare_TAI_API_request_structure"}
    {name: "Parse_incoming_email_to_extract_shipment_details"}
  ]
}