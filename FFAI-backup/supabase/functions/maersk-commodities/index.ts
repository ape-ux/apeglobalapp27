import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Maersk Commodities API
// Search for HS codes and commodity classifications

const MAERSK_API_BASE = Deno.env.get("MAERSK_API_BASE") || "https://api.maersk.com";
const MAERSK_CONSUMER_KEY = Deno.env.get("MAERSK_CONSUMER_KEY");
const MAERSK_CONSUMER_SECRET = Deno.env.get("MAERSK_CONSUMER_SECRET");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

// Maersk reference-data APIs use direct API key authentication

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    let searchTerm: string | null = null;
    let hsCode: string | null = null;

    const url = new URL(req.url);
    searchTerm = url.searchParams.get("q") || url.searchParams.get("search") || url.searchParams.get("name");
    hsCode = url.searchParams.get("hs_code") || url.searchParams.get("code");

    if (req.method === "POST") {
      try {
        const body = await req.json();
        searchTerm = searchTerm || body.q || body.search || body.name;
        hsCode = hsCode || body.hs_code || body.code;
      } catch {
        // Ignore parse errors
      }
    }

    if (!searchTerm && !hsCode) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Missing search term (q) or HS code (hs_code)",
          example: { q: "electronics", hs_code: "8471" }
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Maersk Commodities Request:", { searchTerm, hsCode });

    if (!MAERSK_CONSUMER_KEY) {
      throw new Error("Missing MAERSK_CONSUMER_KEY");
    }

    // Build query parameters
    const params = new URLSearchParams();
    if (searchTerm) params.append("commodityDescription", searchTerm);
    if (hsCode) params.append("hsCode", hsCode);

    const commodityUrl = `${MAERSK_API_BASE}/reference-data/commodities?${params.toString()}`;

    console.log("Calling Maersk Commodities API:", commodityUrl);

    // Maersk reference-data APIs use Consumer-Key header directly
    const response = await fetch(commodityUrl, {
      method: "GET",
      headers: {
        "Consumer-Key": MAERSK_CONSUMER_KEY,
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();
    console.log("Maersk Commodities Response Status:", response.status);
    console.log("Maersk Commodities Response:", responseText.substring(0, 1500));

    if (!response.ok) {
      return new Response(
        JSON.stringify({
          success: false,
          error: `Maersk API error: ${response.status}`,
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

    const commodities = Array.isArray(data) ? data : data.commodities || [data];

    return new Response(JSON.stringify({
      success: true,
      query: { searchTerm, hsCode },
      commodities_count: commodities.length,
      commodities: commodities
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Maersk Commodities Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
