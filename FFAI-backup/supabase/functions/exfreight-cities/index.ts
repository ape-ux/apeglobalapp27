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
    if (req.method !== "GET") {
      return new Response(JSON.stringify({ error: "Method not allowed. Use GET." }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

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

    console.log("ExFreight Cities Request - Fetching UN/LOCODE database");

    const response = await fetch(`${EXFREIGHT_API_BASE}/api/v2/cities.csv.gz`, {
      method: "GET",
      headers: {
        "Authorization": `token ${EXFREIGHT_API_TOKEN}`,
        "Exfresso-Partner-Id": EXFREIGHT_PARTNER_ID,
      },
    });

    console.log("ExFreight Cities Response Status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      return new Response(
        JSON.stringify({
          success: false,
          error: `ExFreight API error: ${response.status}`,
          details: errorText
        }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Return the gzipped CSV file as binary
    const csvBlob = await response.blob();
    return new Response(csvBlob, {
      status: 200,
      headers: {
        ...corsHeaders,
        "Content-Type": "application/gzip",
        "Content-Disposition": "attachment; filename=cities.csv.gz",
      },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("ExFreight Cities Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
