mcp_server "FreigtFlow Ai" {
  canonical = "freight_flow_ai_v1"
  tools = [
    {name: "quuote_id_result"}
    {name: "shipping_getRateQuote"}
    {name: "api_geocode_zipcode"}
    {name: "door_delivery_calculate_ipi_costs"}
    {name: "determine_freight_class"}
    {name: "door_delivery_calculate_stg_terminal_fees"}
    {name: "enstein"}
    {name: "find_closest_stg"}
    {name: "Full_Options_List"}
    {name: "getRateQuote"}
    {name: "get_ltl_rates"}
    {name: "parse_email_smart_shipping"}
    {name: "process_email_agent"}
    {name: "quote_email_notification"}
    {name: "shipment_book"}
    {name: "sync_accessorials"}
    {name: "search_xano_docs"}
  ]
}