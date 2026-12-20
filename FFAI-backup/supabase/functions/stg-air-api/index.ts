import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const API_BASE_URL = 'https://devstgn.stgusa.com/validation';

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('STG_VALIDATION_API_KEY');
    if (!apiKey) {
      console.error('STG_VALIDATION_API_KEY not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { masterAirWayBillNumber } = await req.json();
    console.log('Air shipment request for MAWB:', masterAirWayBillNumber);

    if (!masterAirWayBillNumber) {
      return new Response(
        JSON.stringify({ success: false, error: 'Master Airway Bill number is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const endpoint = `/air/mbl/${masterAirWayBillNumber}`;
    console.log('Calling STG API:', `${API_BASE_URL}${endpoint}`);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: {
        'STG-VALIDATION-API-KEY': apiKey,
        'Content-Type': 'application/json',
      },
    });

    console.log('STG API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('STG API error:', errorText);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `API request failed with status ${response.status}`,
          details: errorText 
        }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    console.log('STG API air shipment response received');

    return new Response(
      JSON.stringify({ success: true, data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in stg-air-api function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
