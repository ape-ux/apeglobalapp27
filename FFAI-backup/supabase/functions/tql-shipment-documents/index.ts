import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// TQL (TAI Cloud) Shipment Documents API
// Get documents for a shipment (BOL, POD, etc.)

const TQL_API_BASE = Deno.env.get("TQL_API_BASE") || "https://www.taicloud.net";
const TQL_AUTHENTICATION_KEY = Deno.env.get("TQL_AUTHENTICATION_KEY") || Deno.env.get("TAI_AUTHENTICATION_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method !== "GET") {
      return new Response(
        JSON.stringify({ error: "Method not allowed. Use GET." }),
        { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!TQL_AUTHENTICATION_KEY) {
      return new Response(
        JSON.stringify({ error: "Missing TQL_AUTHENTICATION_KEY or TAI_AUTHENTICATION_KEY" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const url = new URL(req.url);
    const shipmentId = url.searchParams.get("shipment_id");

    if (!shipmentId) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing shipment_id parameter" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("TQL Documents Request:", { shipmentId });

    const docsUrl = `${TQL_API_BASE}/publicapi/shipping/documents/${TQL_AUTHENTICATION_KEY}/${shipmentId}`;

    const response = await fetch(docsUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const responseText = await response.text();
    console.log("TQL Documents Response Status:", response.status);
    console.log("TQL Documents Response:", responseText.substring(0, 1000));

    if (!response.ok) {
      return new Response(
        JSON.stringify({
          success: false,
          error: `TQL API error: ${response.status}`,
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
      shipment_id: shipmentId,
      documents: data
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("TQL Documents Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
