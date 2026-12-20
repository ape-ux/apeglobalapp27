import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Maersk VGM (Verified Gross Mass) API
// Submit or retrieve VGM for export containers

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
    const accessToken = await getAccessToken();

    // GET - Retrieve VGM details
    if (req.method === "GET") {
      const url = new URL(req.url);
      const containerNumber = url.searchParams.get("container_number");
      const bookingNumber = url.searchParams.get("booking_number");

      if (!containerNumber && !bookingNumber) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Either container_number or booking_number is required"
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log("Maersk VGM GET Request:", { containerNumber, bookingNumber });

      const params = new URLSearchParams();
      if (containerNumber) params.append("containerNumber", containerNumber);
      if (bookingNumber) params.append("bookingNumber", bookingNumber);

      const vgmUrl = `${MAERSK_API_BASE}/vgm/v1/vgm?${params.toString()}`;

      const response = await fetch(vgmUrl, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Consumer-Key": MAERSK_CONSUMER_KEY!,
          "Content-Type": "application/json",
        },
      });

      const responseText = await response.text();
      console.log("Maersk VGM Response Status:", response.status);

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
        query: { containerNumber, bookingNumber },
        ...data
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // POST - Submit VGM
    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      console.log("Maersk VGM POST Request:", JSON.stringify(body, null, 2));

      const vgmUrl = `${MAERSK_API_BASE}/vgm/v1/vgm`;

      const response = await fetch(vgmUrl, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${accessToken}`,
          "Consumer-Key": MAERSK_CONSUMER_KEY!,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const responseText = await response.text();
      console.log("Maersk VGM POST Response Status:", response.status);
      console.log("Maersk VGM POST Response:", responseText.substring(0, 1000));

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
        action: "submitted",
        ...data
      }), {
        status: 201,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({ error: "Method not allowed. Use GET or POST." }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Maersk VGM Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
