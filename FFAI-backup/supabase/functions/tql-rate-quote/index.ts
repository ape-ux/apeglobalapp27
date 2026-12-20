import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// TQL (TAI Cloud) Rate Quote API
// Get LTL, Truckload, or Domestic Freight rate quotes

const TQL_API_BASE = Deno.env.get("TQL_API_BASE") || "https://www.taicloud.net";
const TQL_AUTHENTICATION_KEY = Deno.env.get("TQL_AUTHENTICATION_KEY") || Deno.env.get("TAI_AUTHENTICATION_KEY");
const TQL_CUSTOMER_REFERENCE = Deno.env.get("TQL_CUSTOMER_REFERENCE") || Deno.env.get("TAI_CUSTOMER_REFERENCE") || "10325638";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, PUT, OPTIONS",
};

interface RateQuoteRequest {
  AuthenticationKey?: string;
  CustomerReferenceNumber?: string;
  OriginZipCode: string;
  OriginCountry?: string;
  DestinationZipCode: string;
  DestinationCountry?: string;
  WeightUnits?: string;
  DimensionUnits?: string;
  Commodities: Array<{
    Description?: string;
    WeightTotal: number;
    FreightClass: number;
    PiecesTotal?: number;
    HandlingQuantity?: number;
    PackagingType?: number;
    HazardousMaterial?: boolean;
    NMFC?: string;
    Length?: number;
    Width?: number;
    Height?: number;
  }>;
  Accessorials?: string[];
  PickupDate?: string;
  QuoteType?: "LTL" | "TRUCKLOAD" | "DOMESTIC";
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST" && req.method !== "PUT") {
      return new Response(
        JSON.stringify({ error: "Method not allowed. Use POST or PUT." }),
        { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!TQL_AUTHENTICATION_KEY) {
      return new Response(
        JSON.stringify({ error: "Missing TQL_AUTHENTICATION_KEY or TAI_AUTHENTICATION_KEY" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body: RateQuoteRequest = await req.json().catch(() => ({}));

    // Inject authentication from environment if not provided
    if (!body.AuthenticationKey) {
      body.AuthenticationKey = TQL_AUTHENTICATION_KEY;
    }
    if (!body.CustomerReferenceNumber) {
      body.CustomerReferenceNumber = TQL_CUSTOMER_REFERENCE;
    }

    console.log("TQL Rate Quote Request:", JSON.stringify(body, null, 2));

    // Determine endpoint based on quote type
    const quoteType = body.QuoteType?.toUpperCase() || "LTL";
    let endpoint = "/publicapi/shipping/getRateQuote";

    if (quoteType === "TRUCKLOAD") {
      endpoint = "/publicapi/shipping/getTruckloadRateQuote";
    } else if (quoteType === "DOMESTIC") {
      endpoint = "/publicapi/shipping/getDomesticFreightRateQuote";
    }

    // Remove QuoteType from body as it's not part of TQL API
    delete body.QuoteType;

    const response = await fetch(`${TQL_API_BASE}${endpoint}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const responseText = await response.text();
    console.log("TQL Rate Quote Response Status:", response.status);
    console.log("TQL Rate Quote Response:", responseText.substring(0, 1000));

    if (!response.ok) {
      return new Response(
        JSON.stringify({
          success: false,
          error: `TQL API error: ${response.status}`,
          details: responseText
        }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { raw: responseText };
    }

    // Process response to find cheapest rate
    let cheapest = null;
    const quotes = Array.isArray(data) ? data : [];

    if (quotes.length > 0) {
      cheapest = quotes.reduce((min, quote) => {
        const price = quote.priceTotal || quote.PriceTotal || Infinity;
        const minPrice = min?.priceTotal || min?.PriceTotal || Infinity;
        return price < minPrice ? quote : min;
      }, quotes[0]);
    }

    return new Response(JSON.stringify({
      success: true,
      provider: "TQL",
      quote_type: quoteType,
      quotes_count: quotes.length,
      quotes: quotes,
      cheapest_rate: cheapest?.priceTotal || cheapest?.PriceTotal || null,
      cheapest_carrier: cheapest?.carrierName || cheapest?.CarrierName || null,
      transit_days: cheapest?.transitTime || cheapest?.TransitTime || null,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("TQL Rate Quote Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
