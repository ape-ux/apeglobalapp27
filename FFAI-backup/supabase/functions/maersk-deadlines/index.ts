import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Maersk Ocean Deadlines API
// Get cut-off times: SI, VGM, Port Cut-off

const MAERSK_API_BASE = Deno.env.get("MAERSK_API_BASE") || "https://api.maersk.com";
const MAERSK_CONSUMER_KEY = Deno.env.get("MAERSK_CONSUMER_KEY");
const MAERSK_CONSUMER_SECRET = Deno.env.get("MAERSK_CONSUMER_SECRET");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

// OAuth token cache for Maersk APIs that require authentication
let tokenCache: { token: string; expiry: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (tokenCache && tokenCache.expiry > Date.now()) {
    return tokenCache.token;
  }

  if (!MAERSK_CONSUMER_KEY || !MAERSK_CONSUMER_SECRET) {
    throw new Error("Missing MAERSK_CONSUMER_KEY or MAERSK_CONSUMER_SECRET");
  }

  // Try different OAuth endpoints
  const authEndpoints = [
    `${MAERSK_API_BASE}/oauth2/access_token`,
    `${MAERSK_API_BASE}/customer-identity/oauth/v2/access_token`,
  ];

  let lastError = "";

  for (const endpoint of authEndpoints) {
    try {
      const credentials = btoa(`${MAERSK_CONSUMER_KEY}:${MAERSK_CONSUMER_SECRET}`);

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${credentials}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
      });

      if (response.ok) {
        const authData = await response.json();
        const expiresIn = authData.expires_in || 3600;
        tokenCache = {
          token: authData.access_token,
          expiry: Date.now() + (expiresIn - 100) * 1000,
        };
        return authData.access_token;
      }

      lastError = await response.text();
    } catch (e) {
      lastError = e instanceof Error ? e.message : "Unknown error";
    }
  }

  throw new Error(`Auth failed: ${lastError}`);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    let bookingNumber: string | null = null;
    let carrierBookingReference: string | null = null;
    let transportDocumentReference: string | null = null;

    const url = new URL(req.url);
    bookingNumber = url.searchParams.get("booking_number") || url.searchParams.get("booking");
    carrierBookingReference = url.searchParams.get("carrier_booking_ref");
    transportDocumentReference = url.searchParams.get("transport_doc_ref") || url.searchParams.get("bl_number");

    if (req.method === "POST") {
      try {
        const body = await req.json();
        bookingNumber = bookingNumber || body.booking_number || body.booking;
        carrierBookingReference = carrierBookingReference || body.carrier_booking_ref;
        transportDocumentReference = transportDocumentReference || body.transport_doc_ref || body.bl_number;
      } catch {
        // Ignore parse errors
      }
    }

    if (!bookingNumber && !carrierBookingReference && !transportDocumentReference) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "At least one reference is required: booking_number, carrier_booking_ref, or transport_doc_ref",
          example: { booking_number: "ABC123456" }
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Maersk Deadlines Request:", { bookingNumber, carrierBookingReference, transportDocumentReference });

    const accessToken = await getAccessToken();

    // Build query parameters
    const params = new URLSearchParams();
    if (bookingNumber) params.append("carrierBookingReference", bookingNumber);
    if (carrierBookingReference) params.append("carrierBookingReference", carrierBookingReference);
    if (transportDocumentReference) params.append("transportDocumentReference", transportDocumentReference);

    const deadlineUrl = `${MAERSK_API_BASE}/ocean-schedules/deadlines?${params.toString()}`;

    console.log("Calling Maersk Deadlines API:", deadlineUrl);

    const response = await fetch(deadlineUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Consumer-Key": MAERSK_CONSUMER_KEY!,
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();
    console.log("Maersk Deadlines Response Status:", response.status);
    console.log("Maersk Deadlines Response:", responseText.substring(0, 1500));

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

    // Extract key deadlines for easier consumption
    const deadlines = Array.isArray(data) ? data : data.deadlines || [data];

    return new Response(JSON.stringify({
      success: true,
      query: { bookingNumber, carrierBookingReference, transportDocumentReference },
      deadlines_count: deadlines.length,
      deadlines: deadlines,
      raw: data
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Maersk Deadlines Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
