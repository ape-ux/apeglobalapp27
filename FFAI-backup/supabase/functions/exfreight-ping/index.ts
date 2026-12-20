import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const EXFREIGHT_API_BASE = Deno.env.get("EXFREIGHT_API_BASE") || "https://exfreight.flipstone.com";
const EXFREIGHT_API_TOKEN = Deno.env.get("EXFREIGHT_API_TOKEN") || Deno.env.get("ExFreight_Sandbox_API_Key");
const EXFREIGHT_PARTNER_ID = Deno.env.get("EXFREIGHT_PARTNER_ID") || Deno.env.get("ExFreight_Sandbox_Partner_ID");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (!EXFREIGHT_API_TOKEN) {
      return new Response(
        JSON.stringify({
          success: false,
          configured: false,
          error: "Missing EXFREIGHT_API_TOKEN environment variable"
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!EXFREIGHT_PARTNER_ID) {
      return new Response(
        JSON.stringify({
          success: false,
          configured: false,
          error: "Missing EXFREIGHT_PARTNER_ID environment variable"
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("ExFreight Ping Request - Testing connectivity");

    const response = await fetch(`${EXFREIGHT_API_BASE}/api/v2/ping`, {
      method: "GET",
      headers: {
        "Authorization": `token ${EXFREIGHT_API_TOKEN}`,
        "Exfresso-Partner-Id": EXFREIGHT_PARTNER_ID,
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();
    console.log("ExFreight Ping Response Status:", response.status);
    console.log("ExFreight Ping Response:", responseText);

    if (!response.ok) {
      return new Response(
        JSON.stringify({
          success: false,
          configured: true,
          connected: false,
          error: `ExFreight API error: ${response.status}`,
          details: responseText
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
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
      configured: true,
      connected: true,
      ...data
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("ExFreight Ping Error:", error);
    return new Response(
      JSON.stringify({
        success: false,
        configured: true,
        connected: false,
        error: errorMessage
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
