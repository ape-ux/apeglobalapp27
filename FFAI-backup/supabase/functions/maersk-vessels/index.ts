import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Maersk Vessels API
// Get vessel information, schedules, and positions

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
    let vesselName: string | null = null;
    let vesselIMO: string | null = null;
    let vesselCode: string | null = null;

    const url = new URL(req.url);
    vesselName = url.searchParams.get("name") || url.searchParams.get("vessel_name");
    vesselIMO = url.searchParams.get("imo") || url.searchParams.get("imo_number");
    vesselCode = url.searchParams.get("code") || url.searchParams.get("vessel_code");

    if (req.method === "POST") {
      try {
        const body = await req.json();
        vesselName = vesselName || body.name || body.vessel_name;
        vesselIMO = vesselIMO || body.imo || body.imo_number;
        vesselCode = vesselCode || body.code || body.vessel_code;
      } catch {
        // Ignore parse errors
      }
    }

    if (!vesselName && !vesselIMO && !vesselCode) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "At least one of name, imo, or code is required",
          example: { name: "Maersk Seletar", imo: "9632105" }
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Maersk Vessels Request:", { vesselName, vesselIMO, vesselCode });

    if (!MAERSK_CONSUMER_KEY) {
      throw new Error("Missing MAERSK_CONSUMER_KEY");
    }

    // Build query parameters
    const params = new URLSearchParams();
    if (vesselName) params.append("vesselName", vesselName);
    if (vesselIMO) params.append("vesselIMONumber", vesselIMO);
    if (vesselCode) params.append("vesselCode", vesselCode);

    const vesselUrl = `${MAERSK_API_BASE}/reference-data/vessels?${params.toString()}`;

    console.log("Calling Maersk Vessels API:", vesselUrl);

    // Maersk reference-data APIs use Consumer-Key header directly
    const response = await fetch(vesselUrl, {
      method: "GET",
      headers: {
        "Consumer-Key": MAERSK_CONSUMER_KEY,
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();
    console.log("Maersk Vessels Response Status:", response.status);
    console.log("Maersk Vessels Response:", responseText.substring(0, 1500));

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

    const vessels = Array.isArray(data) ? data : data.vessels || [data];

    return new Response(JSON.stringify({
      success: true,
      query: { vesselName, vesselIMO, vesselCode },
      vessels_count: vessels.length,
      vessels: vessels
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Maersk Vessels Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
