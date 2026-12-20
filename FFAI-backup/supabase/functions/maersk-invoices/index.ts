import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Maersk Ocean Invoice Summary API
// Retrieve invoice details for Maersk/Sealand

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
    let invoiceNumber: string | null = null;
    let blNumber: string | null = null;
    let bookingNumber: string | null = null;

    const url = new URL(req.url);
    invoiceNumber = url.searchParams.get("invoice_number");
    blNumber = url.searchParams.get("bl_number");
    bookingNumber = url.searchParams.get("booking_number");

    if (req.method === "POST") {
      try {
        const body = await req.json();
        invoiceNumber = invoiceNumber || body.invoice_number;
        blNumber = blNumber || body.bl_number;
        bookingNumber = bookingNumber || body.booking_number;
      } catch {
        // Ignore parse errors
      }
    }

    if (!invoiceNumber && !blNumber && !bookingNumber) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "At least one of invoice_number, bl_number, or booking_number is required"
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Maersk Invoice Request:", { invoiceNumber, blNumber, bookingNumber });

    const accessToken = await getAccessToken();

    const params = new URLSearchParams();
    if (invoiceNumber) params.append("invoiceNumber", invoiceNumber);
    if (blNumber) params.append("billOfLadingNumber", blNumber);
    if (bookingNumber) params.append("bookingNumber", bookingNumber);

    const invoiceUrl = `${MAERSK_API_BASE}/invoices/v1/invoice-summary?${params.toString()}`;

    const response = await fetch(invoiceUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${accessToken}`,
        "Consumer-Key": MAERSK_CONSUMER_KEY!,
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();
    console.log("Maersk Invoice Response Status:", response.status);
    console.log("Maersk Invoice Response:", responseText.substring(0, 1000));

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
      query: { invoiceNumber, blNumber, bookingNumber },
      ...data
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Maersk Invoice Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
