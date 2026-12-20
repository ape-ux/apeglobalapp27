import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Maersk Locations API
// Search for ports, cities, terminals

const MAERSK_API_BASE = Deno.env.get("MAERSK_API_BASE") || "https://api.maersk.com";
const MAERSK_CONSUMER_KEY = Deno.env.get("MAERSK_CONSUMER_KEY");
const MAERSK_CONSUMER_SECRET = Deno.env.get("MAERSK_CONSUMER_SECRET");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

// Maersk reference-data APIs use direct API key authentication
// Not OAuth - just Consumer-Key header

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    let searchTerm: string | null = null;
    let locationType: string | null = null; // city, port, terminal
    let countryCode: string | null = null;

    const url = new URL(req.url);
    searchTerm = url.searchParams.get("q") || url.searchParams.get("search") || url.searchParams.get("query");
    locationType = url.searchParams.get("type");
    countryCode = url.searchParams.get("country");

    if (req.method === "POST") {
      try {
        const body = await req.json();
        searchTerm = searchTerm || body.q || body.search || body.query;
        locationType = locationType || body.type;
        countryCode = countryCode || body.country;
      } catch {
        // Ignore parse errors
      }
    }

    if (!searchTerm) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Missing search term (q parameter)",
          example: { q: "Shanghai", type: "city", country: "CN" }
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Maersk Locations Request:", { searchTerm, locationType, countryCode });

    if (!MAERSK_CONSUMER_KEY) {
      throw new Error("Missing MAERSK_CONSUMER_KEY");
    }

    // Build query parameters
    const params = new URLSearchParams();
    params.append("name", searchTerm);

    if (locationType) {
      params.append("type", locationType.toUpperCase());
    }
    if (countryCode) {
      params.append("countryCode", countryCode.toUpperCase());
    }

    const locationUrl = `${MAERSK_API_BASE}/reference-data/locations?${params.toString()}`;

    console.log("Calling Maersk Locations API:", locationUrl);

    // Maersk reference-data APIs use Consumer-Key header directly (not OAuth)
    const response = await fetch(locationUrl, {
      method: "GET",
      headers: {
        "Consumer-Key": MAERSK_CONSUMER_KEY,
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();
    console.log("Maersk Locations Response Status:", response.status);
    console.log("Maersk Locations Response:", responseText.substring(0, 1500));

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

    const locations = Array.isArray(data) ? data : data.locations || [data];

    return new Response(JSON.stringify({
      success: true,
      search_term: searchTerm,
      locations_count: locations.length,
      locations: locations
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Maersk Locations Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
