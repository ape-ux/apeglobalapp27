import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Maersk Ocean Booking Offices API
// Get booking office locations

const MAERSK_API_BASE = Deno.env.get("MAERSK_API_BASE") || "https://api.maersk.com";
const MAERSK_CONSUMER_KEY = Deno.env.get("MAERSK_CONSUMER_KEY");
const MAERSK_CONSUMER_SECRET = Deno.env.get("MAERSK_CONSUMER_SECRET");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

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
    let countryCode: string | null = null;
    let cityName: string | null = null;

    const url = new URL(req.url);
    countryCode = url.searchParams.get("country") || url.searchParams.get("country_code");
    cityName = url.searchParams.get("city") || url.searchParams.get("city_name");

    if (req.method === "POST") {
      try {
        const body = await req.json();
        countryCode = countryCode || body.country || body.country_code;
        cityName = cityName || body.city || body.city_name;
      } catch {
        // Ignore parse errors
      }
    }

    console.log("Maersk Booking Offices Request:", { countryCode, cityName });

    const accessToken = await getAccessToken();

    // Build query parameters
    const params = new URLSearchParams();
    if (countryCode) params.append("countryCode", countryCode.toUpperCase());
    if (cityName) params.append("cityName", cityName);

    const officeUrl = `${MAERSK_API_BASE}/reference-data/booking-offices?${params.toString()}`;

    console.log("Calling Maersk Booking Offices API:", officeUrl);

    const response = await fetch(officeUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Consumer-Key": MAERSK_CONSUMER_KEY!,
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();
    console.log("Maersk Booking Offices Response Status:", response.status);
    console.log("Maersk Booking Offices Response:", responseText.substring(0, 1500));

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

    const offices = Array.isArray(data) ? data : data.bookingOffices || data.offices || [data];

    return new Response(JSON.stringify({
      success: true,
      query: { countryCode, cityName },
      offices_count: offices.length,
      offices: offices
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Maersk Booking Offices Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
