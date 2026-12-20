import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Maersk Ocean - Carrier Bill of Lading API (DCSA 2.0)
// Retrieve B/L details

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
    let blNumber: string | null = null;

    const url = new URL(req.url);
    blNumber = url.searchParams.get("bl_number");

    if (req.method === "POST") {
      try {
        const body = await req.json();
        blNumber = blNumber || body.bl_number;
      } catch {
        // Ignore parse errors
      }
    }

    if (!blNumber) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing bl_number parameter" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Maersk B/L Request:", blNumber);

    const accessToken = await getAccessToken();

    const blUrl = `${MAERSK_API_BASE}/transport-documents/v1/transport-documents/${encodeURIComponent(blNumber)}`;

    const response = await fetch(blUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Consumer-Key": MAERSK_CONSUMER_KEY!,
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();
    console.log("Maersk B/L Response Status:", response.status);
    console.log("Maersk B/L Response:", responseText.substring(0, 1000));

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
      bl_number: blNumber,
      ...data
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Maersk B/L Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
