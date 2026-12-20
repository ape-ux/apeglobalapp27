import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Maersk Ocean Track & Trace API
// Tracks containers, bookings, or bills of lading

const MAERSK_API_BASE = Deno.env.get("MAERSK_API_BASE") || "https://api.maersk.com";
const MAERSK_CONSUMER_KEY = Deno.env.get("MAERSK_CONSUMER_KEY");
const MAERSK_CONSUMER_SECRET = Deno.env.get("MAERSK_CONSUMER_SECRET");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

// Token cache to avoid repeated auth calls
let tokenCache: { token: string; expiry: number } | null = null;

async function getAccessToken(): Promise<string> {
  // Check cache
  if (tokenCache && tokenCache.expiry > Date.now()) {
    return tokenCache.token;
  }

  if (!MAERSK_CONSUMER_KEY || !MAERSK_CONSUMER_SECRET) {
    throw new Error("Missing MAERSK_CONSUMER_KEY or MAERSK_CONSUMER_SECRET");
  }

  const credentials = btoa(`${MAERSK_CONSUMER_KEY}:${MAERSK_CONSUMER_SECRET}`);

  const response = await fetch(`${MAERSK_API_BASE}/oauth2/access_token`, {
    method: "POST",
    headers: {
      "Authorization": `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Auth failed: ${response.status} - ${errorText}`);
  }

  const authData = await response.json();

  // Cache token (typically expires in 3600 seconds, cache for 3500 to be safe)
  const expiresIn = authData.expires_in || 3600;
  tokenCache = {
    token: authData.access_token,
    expiry: Date.now() + (expiresIn - 100) * 1000,
  };

  return authData.access_token;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Get tracking reference from query params or body
    let trackingReference: string | null = null;
    let trackingType: string = "container"; // container, booking, or bill_of_lading

    const url = new URL(req.url);
    trackingReference = url.searchParams.get("tracking_reference");
    trackingType = url.searchParams.get("tracking_type") || "container";

    if (req.method === "POST") {
      try {
        const body = await req.json();
        trackingReference = trackingReference || body.tracking_reference;
        trackingType = body.tracking_type || trackingType;
      } catch {
        // Ignore parse errors
      }
    }

    if (!trackingReference) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing tracking_reference parameter" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Maersk Track & Trace Request:", { trackingReference, trackingType });

    const accessToken = await getAccessToken();

    // Build query parameter based on tracking type
    const trackingParam = trackingType.toLowerCase() === "booking" ? "bookingNumber" :
                          trackingType.toLowerCase() === "bill_of_lading" ? "billOfLadingNumber" :
                          "containerNumber";

    const trackingUrl = `${MAERSK_API_BASE}/track-and-trace-bkg/events?${trackingParam}=${encodeURIComponent(trackingReference)}`;

    const response = await fetch(trackingUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Consumer-Key": MAERSK_CONSUMER_KEY!,
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();
    console.log("Maersk Track & Trace Response Status:", response.status);
    console.log("Maersk Track & Trace Response:", responseText.substring(0, 1000));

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

    return new Response(JSON.stringify({
      success: true,
      tracking_reference: trackingReference,
      tracking_type: trackingType,
      ...data
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Maersk Track & Trace Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
