import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Maersk Commercial Schedules API (DCSA Standard)
// Endpoints: /v1/point-to-point-routes, /v1/vessel-schedules, /v1/port-schedules
// Auth: OAuth 2.0 Bearer Token required for DCSA endpoints

const MAERSK_API_BASE = Deno.env.get("MAERSK_API_BASE") || "https://api.maersk.com";
// Use Key 1 for schedules - has Ocean Commercial Schedules [DCSA] approved
const MAERSK_CONSUMER_KEY = Deno.env.get("MAERSK_CONSUMER_KEY1") || Deno.env.get("MAERSK_CONSUMER_KEY");
const MAERSK_CONSUMER_SECRET = Deno.env.get("MAERSK_CONSUMER_SECRET1") || Deno.env.get("MAERSK_CONSUMER_SECRET");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

// DCSA Commercial Schedules endpoints
const DCSA_ENDPOINTS = {
  pointToPoint: "/v1/point-to-point-routes",
  vesselSchedules: "/v1/vessel-schedules",
  portSchedules: "/v1/port-schedules",
};

// OAuth token cache
let tokenCache: { token: string; expiry: number } | null = null;

async function getAccessToken(): Promise<string> {
  // Return cached token if still valid
  if (tokenCache && tokenCache.expiry > Date.now()) {
    console.log("Using cached OAuth token");
    return tokenCache.token;
  }

  if (!MAERSK_CONSUMER_KEY || !MAERSK_CONSUMER_SECRET) {
    throw new Error("Missing MAERSK_CONSUMER_KEY or MAERSK_CONSUMER_SECRET");
  }

  // Try different OAuth endpoints
  const authEndpoints = [
    `${MAERSK_API_BASE}/oauth2/access_token`,
    `${MAERSK_API_BASE}/customer-identity/oauth/v2/access_token`,
  ];

  let lastError = "";

  for (const endpoint of authEndpoints) {
    try {
      console.log("Trying OAuth endpoint:", endpoint);
      const credentials = btoa(`${MAERSK_CONSUMER_KEY}:${MAERSK_CONSUMER_SECRET}`);

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${credentials}`,
          "Content-Type": "application/x-www-form-urlencoded",
          "Consumer-Key": MAERSK_CONSUMER_KEY,
        },
        body: "grant_type=client_credentials",
      });

      const responseText = await response.text();
      console.log("OAuth response:", response.status, responseText.substring(0, 200));

      if (response.ok) {
        const authData = JSON.parse(responseText);
        const expiresIn = authData.expires_in || 3600;
        tokenCache = {
          token: authData.access_token,
          expiry: Date.now() + (expiresIn - 100) * 1000, // Subtract 100 seconds as buffer
        };
        console.log("OAuth token obtained successfully");
        return authData.access_token;
      }

      lastError = responseText;
    } catch (e) {
      lastError = e instanceof Error ? e.message : "Unknown error";
      console.log("OAuth error:", lastError);
    }
  }

  throw new Error(`OAuth authentication failed: ${lastError}`);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Get search parameters
    let originPort: string | null = null;
    let destinationPort: string | null = null;
    let departureDate: string | null = null;
    let arrivalDate: string | null = null;
    let vesselIMO: string | null = null;
    let vesselName: string | null = null;
    let portCode: string | null = null;
    let scheduleType: string | null = null;
    let limit: string | null = null;

    const url = new URL(req.url);
    originPort = url.searchParams.get("origin") || url.searchParams.get("placeOfReceipt");
    destinationPort = url.searchParams.get("destination") || url.searchParams.get("placeOfDelivery");
    departureDate = url.searchParams.get("departure_date") || url.searchParams.get("departureStartDate");
    arrivalDate = url.searchParams.get("arrival_date") || url.searchParams.get("arrivalStartDate");
    vesselIMO = url.searchParams.get("vessel_imo") || url.searchParams.get("vesselIMONumber");
    vesselName = url.searchParams.get("vessel_name") || url.searchParams.get("vesselName");
    portCode = url.searchParams.get("port") || url.searchParams.get("UNLocationCode");
    scheduleType = url.searchParams.get("type"); // point-to-point, vessel, port
    limit = url.searchParams.get("limit");

    if (req.method === "POST") {
      try {
        const body = await req.json();
        originPort = originPort || body.origin || body.placeOfReceipt;
        destinationPort = destinationPort || body.destination || body.placeOfDelivery;
        departureDate = departureDate || body.departure_date || body.departureStartDate;
        arrivalDate = arrivalDate || body.arrival_date || body.arrivalStartDate;
        vesselIMO = vesselIMO || body.vessel_imo || body.vesselIMONumber;
        vesselName = vesselName || body.vessel_name || body.vesselName;
        portCode = portCode || body.port || body.UNLocationCode;
        scheduleType = scheduleType || body.type;
        limit = limit || body.limit;
      } catch {
        // Ignore parse errors
      }
    }

    if (!MAERSK_CONSUMER_KEY) {
      throw new Error("Missing MAERSK_CONSUMER_KEY - please configure in Supabase secrets");
    }

    // Determine which endpoint to use based on parameters
    let endpoint: string;
    const params = new URLSearchParams();

    // Port Schedules: requires port code and date
    if ((scheduleType === "port" || portCode) && !originPort && !destinationPort && !vesselIMO) {
      if (!portCode) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Port schedule requires UNLocationCode (port parameter)",
            example: { port: "USLAX", departure_date: "2025-01-15" }
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      endpoint = DCSA_ENDPOINTS.portSchedules;
      params.append("UNLocationCode", portCode);

      // Default date to today if not provided
      if (!departureDate) {
        departureDate = new Date().toISOString().split('T')[0];
      }
      params.append("date", departureDate);
      if (limit) params.append("limit", limit);
    }
    // Vessel Schedules: requires vessel IMO or name
    else if (scheduleType === "vessel" || vesselIMO || vesselName) {
      if (!vesselIMO && !vesselName) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Vessel schedule requires vesselIMONumber or vesselName",
            example: { vessel_imo: "9632105" }
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      endpoint = DCSA_ENDPOINTS.vesselSchedules;
      if (vesselIMO) params.append("vesselIMONumber", vesselIMO);
      if (vesselName) params.append("vesselName", vesselName);
      if (departureDate) params.append("startDate", departureDate);
      if (arrivalDate) params.append("endDate", arrivalDate);
      if (limit) params.append("limit", limit);
    }
    // Point-to-Point: requires origin and destination
    else {
      if (!originPort || !destinationPort) {
        return new Response(
          JSON.stringify({
            success: false,
            error: "Missing required parameters",
            help: "Provide: (1) origin + destination for point-to-point, (2) vessel_imo for vessel schedules, or (3) port for port schedules",
            examples: {
              point_to_point: {
                origin: "USLAX",
                destination: "CNSHA",
                departure_date: "2025-01-15"
              },
              vessel_schedule: {
                vessel_imo: "9632105"
              },
              port_schedule: {
                port: "USLAX",
                departure_date: "2025-01-15"
              }
            }
          }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      endpoint = DCSA_ENDPOINTS.pointToPoint;
      params.append("placeOfReceipt", originPort);
      params.append("placeOfDelivery", destinationPort);
      if (departureDate) params.append("departureStartDate", departureDate);
      if (arrivalDate) params.append("arrivalStartDate", arrivalDate);
      if (limit) params.append("limit", limit);
    }

    // Build request URL
    const scheduleUrl = `${MAERSK_API_BASE}${endpoint}?${params.toString()}`;
    console.log("Maersk Schedules API URL:", scheduleUrl);

    // Get OAuth token for DCSA endpoints
    let accessToken: string | null = null;
    try {
      accessToken = await getAccessToken();
    } catch (oauthError) {
      console.log("OAuth failed, will try Consumer-Key only:", oauthError);
    }

    // Build headers - try both OAuth and Consumer-Key
    const requestHeaders: Record<string, string> = {
      "Consumer-Key": MAERSK_CONSUMER_KEY,
      "Content-Type": "application/json",
      "Accept": "application/json",
      "API-Version": "1",
    };

    if (accessToken) {
      requestHeaders["Authorization"] = `Bearer ${accessToken}`;
    }

    // Make request to Maersk DCSA API
    const response = await fetch(scheduleUrl, {
      method: "GET",
      headers: requestHeaders,
    });

    const responseText = await response.text();
    console.log("Maersk Response Status:", response.status);
    console.log("Maersk Response:", responseText.substring(0, 1000));

    // If request fails, try without OAuth (Consumer-Key only)
    if (!response.ok && accessToken) {
      console.log("Request with OAuth failed, trying Consumer-Key only...");

      const retryResponse = await fetch(scheduleUrl, {
        method: "GET",
        headers: {
          "Consumer-Key": MAERSK_CONSUMER_KEY,
          "Content-Type": "application/json",
          "Accept": "application/json",
          "API-Version": "1",
        },
      });

      if (retryResponse.ok) {
        const retryText = await retryResponse.text();
        console.log("Consumer-Key only request succeeded!");

        let data;
        try {
          data = JSON.parse(retryText);
        } catch {
          data = { raw: retryText };
        }

        const schedules = Array.isArray(data) ? data :
          data.schedules || data.routes || data.pointToPointRoutes || data.vesselSchedules ||
          data.portSchedules || data.results || [data];

        const responseType = endpoint.includes("point-to-point") ? "point_to_point" :
          endpoint.includes("vessel") ? "vessel_schedule" : "port_schedule";

        return new Response(JSON.stringify({
          success: true,
          type: responseType,
          endpoint_used: endpoint,
          auth_method: "consumer_key",
          query: {
            origin: originPort,
            destination: destinationPort,
            vessel_imo: vesselIMO,
            vessel_name: vesselName,
            port: portCode,
            departure_date: departureDate
          },
          schedules_count: schedules.length,
          schedules: schedules,
          raw: data
        }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    if (!response.ok) {
      // Return error with helpful information
      return new Response(
        JSON.stringify({
          success: false,
          error: `Maersk API error: ${response.status}`,
          details: responseText,
          endpoint_tried: endpoint,
          auth_method: accessToken ? "oauth_bearer" : "consumer_key",
          request: {
            origin: originPort,
            destination: destinationPort,
            vessel_imo: vesselIMO,
            port: portCode,
            departure_date: departureDate
          },
          help: "Check that your Maersk API key has 'Ocean Commercial Schedules [DCSA]' approved in developer portal. You may need to request access to the schedules API products."
        }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse successful response
    let data;
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { raw: responseText };
    }

    // Extract schedules from different response formats
    const schedules = Array.isArray(data) ? data :
      data.schedules || data.routes || data.pointToPointRoutes || data.vesselSchedules ||
      data.portSchedules || data.results || [data];

    // Determine response type
    const responseType = endpoint.includes("point-to-point") ? "point_to_point" :
      endpoint.includes("vessel") ? "vessel_schedule" : "port_schedule";

    return new Response(JSON.stringify({
      success: true,
      type: responseType,
      endpoint_used: endpoint,
      auth_method: accessToken ? "oauth_bearer" : "consumer_key",
      query: {
        origin: originPort,
        destination: destinationPort,
        vessel_imo: vesselIMO,
        vessel_name: vesselName,
        port: portCode,
        departure_date: departureDate,
        arrival_date: arrivalDate
      },
      schedules_count: schedules.length,
      schedules: schedules,
      raw: data
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Maersk Schedules Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
