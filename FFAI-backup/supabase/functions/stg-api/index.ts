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

    const { action, customerCode, cfsCode, containerNumber, mblNumber, hblNumber, locations } = await req.json();
    console.log('Request received:', { action, customerCode, cfsCode, containerNumber, mblNumber, hblNumber, locations });

    // Helper function to fetch containers for a specific location
    const fetchContainersForLocation = async (location: string) => {
      const endpoint = `/allcontainerswcfs/${customerCode}/${location}`;
      console.log('Calling STG API:', `${API_BASE_URL}${endpoint}`);
      
      try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
          method: 'GET',
          headers: {
            'STG-VALIDATION-API-KEY': apiKey,
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          console.error(`Error fetching ${location}:`, response.status);
          return [];
        }
        
        // Get response as text first to handle empty responses
        const responseText = await response.text();
        console.log(`Response from ${location}: length=${responseText.length}`);
        
        if (!responseText || responseText.trim() === '') {
          console.log(`Empty response from ${location}, returning empty array`);
          return [];
        }
        
        // Try to parse JSON
        const data = JSON.parse(responseText);
        
        // Handle null/undefined data
        if (!data) {
          console.log(`Null data from ${location}, returning empty array`);
          return [];
        }
        
        // Add location to each container for filtering
        const containers = Array.isArray(data) ? data : [data];
        return containers.map((c: any) => ({ ...c, cfsLocation: location }));
      } catch (parseError) {
        console.error(`Error parsing response from ${location}:`, parseError);
        return [];
      }
    };

    // If action is getAllContainers and locations provided, fetch from multiple locations
    if (action === 'getAllContainers' && locations && Array.isArray(locations) && locations.length > 0) {
      console.log('Fetching from multiple locations:', locations);
      
      const allResults = await Promise.all(
        locations.map((loc: string) => fetchContainersForLocation(loc))
      );
      
      const combinedData = allResults.flat();
      console.log('Combined data count:', combinedData.length);
      
      return new Response(
        JSON.stringify({ success: true, data: combinedData }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    let endpoint = '';
    
    switch (action) {
      case 'getAllContainers':
        endpoint = `/allcontainers/${customerCode}`;
        break;
      case 'getContainersWithCFS':
        endpoint = `/allcontainerswcfs/${customerCode}/${cfsCode}`;
        break;
      case 'getContainerDetails':
        endpoint = `/container/${containerNumber}`;
        break;
      case 'getContainerByMBL':
        endpoint = `/mbl/${mblNumber}`;
        break;
      case 'getContainerByHBL':
        endpoint = `/hbl/${hblNumber}`;
        break;
      default:
        // Default to getting all containers for the customer
        endpoint = `/allcontainers/${customerCode}`;
    }

    console.log('Calling STG API:', `${API_BASE_URL}${endpoint}`);

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'GET',
      headers: {
        'STG-VALIDATION-API-KEY': apiKey,
        'Content-Type': 'application/json',
      },
    });

    console.log('STG API response status:', response.status);

    // Handle 204 No Content or non-OK responses
    if (response.status === 204) {
      console.log('STG API returned 204 No Content');
      return new Response(
        JSON.stringify({ success: true, data: null, message: 'No data found' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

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

    // Get response as text first to handle empty responses
    const responseText = await response.text();
    console.log('STG API response length:', responseText.length);
    
    if (!responseText || responseText.trim() === '') {
      console.log('STG API returned empty response');
      return new Response(
        JSON.stringify({ success: true, data: null, message: 'No data found' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse JSON
    const data = JSON.parse(responseText);
    console.log('STG API response data count:', Array.isArray(data) ? data.length : 'single object');

    return new Response(
      JSON.stringify({ success: true, data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in stg-api function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
