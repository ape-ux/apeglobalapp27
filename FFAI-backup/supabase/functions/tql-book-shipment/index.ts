import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// TQL (TAI Cloud) Book Shipment API
// Book domestic shipments

const TQL_API_BASE = Deno.env.get("TQL_API_BASE") || "https://www.taicloud.net";
const TQL_AUTHENTICATION_KEY = Deno.env.get("TQL_AUTHENTICATION_KEY") || Deno.env.get("TAI_AUTHENTICATION_KEY");
const TQL_CUSTOMER_REFERENCE = Deno.env.get("TQL_CUSTOMER_REFERENCE") || Deno.env.get("TAI_CUSTOMER_REFERENCE") || "10325638";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, PUT, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST" && req.method !== "PUT") {
      return new Response(
        JSON.stringify({ error: "Method not allowed. Use POST or PUT." }),
        { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!TQL_AUTHENTICATION_KEY) {
      return new Response(
        JSON.stringify({ error: "Missing TQL_AUTHENTICATION_KEY or TAI_AUTHENTICATION_KEY" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json().catch(() => ({}));

    // Inject authentication from environment if not provided
    if (!body.AuthenticationKey) {
      body.AuthenticationKey = TQL_AUTHENTICATION_KEY;
    }
    if (!body.CustomerReferenceNumber) {
      body.CustomerReferenceNumber = TQL_CUSTOMER_REFERENCE;
    }

    console.log("TQL Book Shipment Request:", JSON.stringify(body, null, 2));

    const response = await fetch(`${TQL_API_BASE}/publicapi/shipping/bookDomesticShipment`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const responseText = await response.text();
    console.log("TQL Book Shipment Response Status:", response.status);
    console.log("TQL Book Shipment Response:", responseText.substring(0, 1000));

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
      action: "booked",
      ...data
    }), {
      status: 201,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("TQL Book Shipment Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
