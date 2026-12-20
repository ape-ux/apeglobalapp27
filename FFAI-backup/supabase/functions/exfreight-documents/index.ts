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

    // Get billing_code and document_type from query params or POST body
    let billingCode: string | null = null;
    let documentType: string | null = null;

    const url = new URL(req.url);
    billingCode = url.searchParams.get("billing_code");
    documentType = url.searchParams.get("document_type");

    if (req.method === "POST") {
      try {
        const body = await req.json();
        billingCode = billingCode || body.billing_code;
        documentType = documentType || body.document_type;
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

    if (!documentType) {
      return new Response(
        JSON.stringify({ error: "Missing document_type parameter (e.g., bol, invoice, packing-list)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("ExFreight Documents Request - Billing Code:", billingCode, "Type:", documentType);

    const response = await fetch(`${EXFREIGHT_API_BASE}/api/v2/documents/${billingCode}/${documentType}.pdf`, {
      method: "GET",
      headers: {
        "Authorization": `token ${EXFREIGHT_API_TOKEN}`,
        "Exfresso-Partner-Id": EXFREIGHT_PARTNER_ID,
      },
    });

    console.log("ExFreight Documents Response Status:", response.status);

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

    // Check if response is PDF
    const contentType = response.headers.get("content-type");
    if (contentType?.includes("application/pdf")) {
      const pdfBlob = await response.blob();
      return new Response(pdfBlob, {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${billingCode}-${documentType}.pdf"`,
        },
      });
    }

    // Otherwise return JSON
    const responseText = await response.text();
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
    console.error("ExFreight Documents Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
