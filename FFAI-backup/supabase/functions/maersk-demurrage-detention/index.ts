import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Maersk Ocean Import Demurrage & Detention API
// Get D&D charges and LFD (Last Free Day) information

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
    let containerNumber: string | null = null;
    let bookingNumber: string | null = null;
    let billOfLading: string | null = null;

    const url = new URL(req.url);
    containerNumber = url.searchParams.get("container_number");
    bookingNumber = url.searchParams.get("booking_number");
    billOfLading = url.searchParams.get("bill_of_lading");

    if (req.method === "POST") {
      try {
        const body = await req.json();
        containerNumber = containerNumber || body.container_number;
        bookingNumber = bookingNumber || body.booking_number;
        billOfLading = billOfLading || body.bill_of_lading;
      } catch {
        // Ignore parse errors
      }
    }

    if (!containerNumber && !bookingNumber && !billOfLading) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "At least one of container_number, booking_number, or bill_of_lading is required"
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Maersk D&D Request:", { containerNumber, bookingNumber, billOfLading });

    const accessToken = await getAccessToken();

    // Build query string
    const params = new URLSearchParams();
    if (containerNumber) params.append("containerNumber", containerNumber);
    if (bookingNumber) params.append("bookingNumber", bookingNumber);
    if (billOfLading) params.append("billOfLadingNumber", billOfLading);

    const ddUrl = `${MAERSK_API_BASE}/demurrage-and-detention/v1/containers?${params.toString()}`;

    const response = await fetch(ddUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Consumer-Key": MAERSK_CONSUMER_KEY!,
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();
    console.log("Maersk D&D Response Status:", response.status);
    console.log("Maersk D&D Response:", responseText.substring(0, 1000));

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
      query: { containerNumber, bookingNumber, billOfLading },
      ...data
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Maersk D&D Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
