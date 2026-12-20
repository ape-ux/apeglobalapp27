import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const EXFREIGHT_API_BASE = Deno.env.get("EXFREIGHT_API_BASE") || "https://exfreight.flipstone.com";
const EXFREIGHT_API_TOKEN = Deno.env.get("EXFREIGHT_API_TOKEN") || Deno.env.get("ExFreight_Sandbox_API_Key");
const EXFREIGHT_PARTNER_ID = Deno.env.get("EXFREIGHT_PARTNER_ID") || Deno.env.get("ExFreight_Sandbox_Partner_ID");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (!EXFREIGHT_API_TOKEN) {
      return new Response(
        JSON.stringify({ error: "Missing EXFREIGHT_API_TOKEN environment variable" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!EXFREIGHT_PARTNER_ID) {
      return new Response(
        JSON.stringify({ error: "Missing EXFREIGHT_PARTNER_ID environment variable" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get billing_code from query param or POST body
    let billingCode: string | null = null;

    const url = new URL(req.url);
    billingCode = url.searchParams.get("billing_code");

    if (!billingCode && req.method === "POST") {
      try {
        const body = await req.json();
        billingCode = body.billing_code;
      } catch {
        // Ignore parse errors
      }
    }

    if (!billingCode) {
      return new Response(
        JSON.stringify({ error: "Missing billing_code parameter" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("ExFreight Tracking Request - Billing Code:", billingCode);

    const response = await fetch(`${EXFREIGHT_API_BASE}/api/v2/tracking/${billingCode}`, {
      method: "GET",
      headers: {
        "Authorization": `token ${EXFREIGHT_API_TOKEN}`,
        "Exfresso-Partner-Id": EXFREIGHT_PARTNER_ID,
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();
    console.log("ExFreight Tracking Response Status:", response.status);
    console.log("ExFreight Tracking Response:", responseText.substring(0, 1000));

    if (!response.ok) {
      return new Response(
        JSON.stringify({
          success: false,
          error: `ExFreight API error: ${response.status}`,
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

    return new Response(JSON.stringify({ success: true, ...data }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("ExFreight Tracking Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
