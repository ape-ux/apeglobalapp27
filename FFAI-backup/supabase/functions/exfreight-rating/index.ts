import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// ExFreight V2 Rating API
// Supports LTL, LTL NMFC, and FCL rating types
// Location specification: North America uses postal+country, Europe uses postal+country or geocoordinates

const EXFREIGHT_API_BASE = Deno.env.get("EXFREIGHT_API_BASE") || "https://exfreight.flipstone.com";
// Support both naming conventions for the secrets
const EXFREIGHT_API_TOKEN = Deno.env.get("EXFREIGHT_API_TOKEN") || Deno.env.get("ExFreight_Sandbox_API_Key");
const EXFREIGHT_PARTNER_ID = Deno.env.get("EXFREIGHT_PARTNER_ID") || Deno.env.get("ExFreight_Sandbox_Partner_ID");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// North America countries (use postal + country code)
const NORTH_AMERICA = ["US", "CA", "PR"];

// Europe countries (use postal + country code OR geocoordinates)
const EUROPE = [
  "AT", "BE", "BG", "CH", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GB", "GR",
  "HR", "HU", "IE", "IL", "IT", "LI", "LT", "LU", "LV", "NL", "NO", "PL", "PT",
  "RO", "SE", "SI", "SK", "TR"
];

// Additional countries supporting postal codes
const POSTAL_SUPPORTED = [
  "AR", "AU", "BR", "CL", "CO", "HK", "ID", "JP", "KR", "MX", "MY", "NZ", "PH", "SG"
];

// Simplified request interface for easier use
interface SimplifiedRatingRequest {
  // Pickup location (North America: postal+country required)
  pickup_postal?: string;
  pickup_country?: string;  // ISO 2-letter code
  pickup_city?: string;     // UN/LOCODE for non-postal regions
  pickup_lat?: number;
  pickup_lng?: number;
  pickup_city_name?: string; // Required with geocoordinates

  // Delivery location
  delivery_postal?: string;
  delivery_country?: string;
  delivery_city?: string;    // UN/LOCODE
  delivery_lat?: number;
  delivery_lng?: number;
  delivery_city_name?: string;

  // Cargo details
  weight: number;
  weight_unit?: "pound" | "kilogram" | "gram";
  length?: number;
  width?: number;
  height?: number;
  length_unit?: "inch" | "foot" | "cm" | "m";

  // Rating type
  rating_type?: "ltl" | "ltl_nmfc" | "fcl";
  freight_class?: string;  // Required for intra-North America (50-500)

  // FCL specific
  container_size?: "20'DV" | "40'DV" | "40'HC";

  // Door service
  door_service?: "door_to_door" | "port_to_door" | "door_to_port" | "port_to_port";

  // Accessorials
  accessorials?: Array<{
    category: string;
    scope?: "at_pickup" | "at_delivery" | "general_service";
  }>;

  // Pass through raw ExFreight format if provided
  pickup?: object;
  delivery?: object;
  cargo?: object;
}

// Transform simplified request to ExFreight API format
function transformRequest(input: SimplifiedRatingRequest): object {
  // If raw ExFreight format provided, use it directly
  if (input.pickup && input.delivery && input.cargo) {
    return input;
  }

  // Build pickup location
  let pickup: any = {};
  if (input.pickup_postal && input.pickup_country) {
    pickup = { postal: input.pickup_postal, country: input.pickup_country };
  } else if (input.pickup_city) {
    pickup = { city: input.pickup_city };
  } else if (input.pickup_lat && input.pickup_lng && input.pickup_country) {
    pickup = {
      lat: input.pickup_lat,
      lng: input.pickup_lng,
      country: input.pickup_country,
      city_name: input.pickup_city_name || ""
    };
  }

  // Build delivery location
  let delivery: any = {};
  if (input.delivery_postal && input.delivery_country) {
    delivery = { postal: input.delivery_postal, country: input.delivery_country };
  } else if (input.delivery_city) {
    delivery = { city: input.delivery_city };
  } else if (input.delivery_lat && input.delivery_lng && input.delivery_country) {
    delivery = {
      lat: input.delivery_lat,
      lng: input.delivery_lng,
      country: input.delivery_country,
      city_name: input.delivery_city_name || ""
    };
  }

  // Build cargo
  const cargo: any = {
    weight: {
      value: input.weight,
      unit: input.weight_unit || "pound"
    }
  };

  // Add dimensions if provided
  if (input.length && input.width && input.height) {
    cargo.dimensions = {
      length: input.length,
      width: input.width,
      height: input.height,
      unit: input.length_unit || "inch"
    };
  }

  // Build rating request
  const request: any = {
    pickup,
    delivery,
    cargo,
    rating_type: input.rating_type || "ltl"
  };

  // Add freight class for intra-North America LTL
  if (input.freight_class) {
    request.freight_class = input.freight_class;
  }

  // Add container size for FCL
  if (input.container_size) {
    request.container_size = input.container_size;
  }

  // Add door service
  if (input.door_service) {
    request.door_service = input.door_service;
  }

  // Add accessorials
  if (input.accessorials && input.accessorials.length > 0) {
    request.accessorials = input.accessorials;
  }

  return request;
}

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
          hint: "Obtain Partner ID from info@exfreight.com, then set: npx supabase secrets set EXFREIGHT_PARTNER_ID=your_id"
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body: SimplifiedRatingRequest = await req.json().catch(() => ({}));

    // Transform to ExFreight format
    const exfreightRequest = transformRequest(body);
    console.log("ExFreight Rating Request:", JSON.stringify(exfreightRequest, null, 2));

    const response = await fetch(`${EXFREIGHT_API_BASE}/api/v2/rating`, {
      method: "POST",
      headers: {
        "Authorization": `token ${EXFREIGHT_API_TOKEN}`,
        "Exfresso-Partner-Id": EXFREIGHT_PARTNER_ID,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(exfreightRequest),
    });

    const responseText = await response.text();
    console.log("ExFreight Rating Response Status:", response.status);
    console.log("ExFreight Rating Response:", responseText.substring(0, 2000));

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
          sentRequest: exfreightRequest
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

    // Extract quotes and find cheapest
    const quotes = data.quotes || data.rates || [];
    let cheapest = null;

    if (Array.isArray(quotes) && quotes.length > 0) {
      cheapest = quotes.reduce((min: any, quote: any) => {
        const price = quote.total?.value || quote.price?.value || Infinity;
        const minPrice = min?.total?.value || min?.price?.value || Infinity;
        return price < minPrice ? quote : min;
      }, quotes[0]);
    }

    return new Response(JSON.stringify({
      success: true,
      provider: "ExFreight",
      quotes_count: quotes.length,
      quotes: quotes,
      cheapest_rate: cheapest?.total?.value || null,
      cheapest_currency: cheapest?.total?.unit || "US_cent",
      cheapest_route_type: cheapest?.route_type || null,
      cheapest_transit_days: cheapest?.transit_days || null,
      raw_response: data
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("ExFreight Rating Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
