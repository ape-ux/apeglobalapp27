import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// TQL (TAI Cloud) Shipment Status API
// Get shipment tracking status

const TQL_API_BASE = Deno.env.get("TQL_API_BASE") || "https://www.taicloud.net";
const TQL_AUTHENTICATION_KEY = Deno.env.get("TQL_AUTHENTICATION_KEY") || Deno.env.get("TAI_AUTHENTICATION_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (!TQL_AUTHENTICATION_KEY) {
      return new Response(
        JSON.stringify({ error: "Missing TQL_AUTHENTICATION_KEY or TAI_AUTHENTICATION_KEY" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let shipmentId: string | null = null;

    const url = new URL(req.url);
    shipmentId = url.searchParams.get("shipment_id");

    if (req.method === "POST" || req.method === "PUT") {
      try {
        const body = await req.json();
        shipmentId = shipmentId || body.shipment_id || body.ShipmentId;
      } catch {
        // Ignore parse errors
      }
    }

    if (!shipmentId) {
      return new Response(
        JSON.stringify({ success: false, error: "Missing shipment_id parameter" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("TQL Shipment Status Request:", { shipmentId });

    // Call shipment status endpoint
    const statusRequest = {
      AuthenticationKey: TQL_AUTHENTICATION_KEY,
      ShipmentId: shipmentId,
    };

    const response = await fetch(`${TQL_API_BASE}/publicapi/shipping/shipmentStatus`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(statusRequest),
    });

    const responseText = await response.text();
    console.log("TQL Shipment Status Response Status:", response.status);
    console.log("TQL Shipment Status Response:", responseText.substring(0, 1000));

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
      ...data
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("TQL Shipment Status Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
