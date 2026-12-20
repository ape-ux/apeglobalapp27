import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// ExFreight V2 Booking API
// Book a shipment using a quote from the rating API
// IMPORTANT: Shipper/consignee addresses must match pickup/delivery from rating
// Note: For dynamically priced legs, use ExFreight's BOL which contains the quote number

const EXFREIGHT_API_BASE = Deno.env.get("EXFREIGHT_API_BASE") || "https://exfreight.flipstone.com";
const EXFREIGHT_API_TOKEN = Deno.env.get("EXFREIGHT_API_TOKEN") || Deno.env.get("ExFreight_Sandbox_API_Key");
const EXFREIGHT_PARTNER_ID = Deno.env.get("EXFREIGHT_PARTNER_ID") || Deno.env.get("ExFreight_Sandbox_Partner_ID");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed. Use POST." }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!EXFREIGHT_API_TOKEN) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Missing EXFREIGHT_API_TOKEN environment variable",
          hint: "Set this secret in Supabase: npx supabase secrets set EXFREIGHT_API_TOKEN=your_token"
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!EXFREIGHT_PARTNER_ID) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Missing EXFREIGHT_PARTNER_ID environment variable",
          hint: "Obtain Partner ID from info@exfreight.com"
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json().catch(() => ({}));

    // Validate quote_id is present
    if (!body.quote_id && !body.quote) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Missing required field: quote_id or quote",
          hint: "Get quote_id from the /api/v2/rating response"
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("ExFreight Booking Request:", JSON.stringify(body, null, 2));

    const response = await fetch(`${EXFREIGHT_API_BASE}/api/v2/booking`, {
      method: "POST",
      headers: {
        "Authorization": `token ${EXFREIGHT_API_TOKEN}`,
        "Exfresso-Partner-Id": EXFREIGHT_PARTNER_ID,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const responseText = await response.text();
    console.log("ExFreight Booking Response Status:", response.status);
    console.log("ExFreight Booking Response:", responseText.substring(0, 2000));

    if (!response.ok) {
      let errorData;
      try {
        errorData = JSON.parse(responseText);
      } catch {
        errorData = { raw: responseText };
      }

      return new Response(
        JSON.stringify({
          success: false,
          error: `ExFreight API error: ${response.status}`,
          details: errorData,
          sentRequest: body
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
      action: "booked",
      billing_code: data.billing_code || null,
      ...data
    }), {
      status: 201,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("ExFreight Booking Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
