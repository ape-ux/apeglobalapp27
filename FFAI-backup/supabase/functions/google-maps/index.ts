import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('GOOGLE_MAPS_API_KEY');
    if (!apiKey) {
      console.error('GOOGLE_MAPS_API_KEY not configured');
      throw new Error('Google Maps API key not configured');
    }

    const { action, params } = await req.json();
    console.log(`Google Maps action: ${action}`, params);

    let result;

    switch (action) {
      case 'autocomplete': {
        const { input, types } = params;
        const url = new URL('https://maps.googleapis.com/maps/api/place/autocomplete/json');
        url.searchParams.set('input', input);
        url.searchParams.set('key', apiKey);
        if (types) url.searchParams.set('types', types);
        url.searchParams.set('components', 'country:us');
        
        const response = await fetch(url.toString());
        result = await response.json();
        console.log(`Autocomplete results: ${result.predictions?.length || 0} predictions`);
        break;
      }

      case 'placeDetails': {
        const { placeId } = params;
        const url = new URL('https://maps.googleapis.com/maps/api/place/details/json');
        url.searchParams.set('place_id', placeId);
        url.searchParams.set('key', apiKey);
        url.searchParams.set('fields', 'address_components,formatted_address,geometry');
        
        const response = await fetch(url.toString());
        result = await response.json();
        console.log(`Place details fetched for: ${placeId}`);
        break;
      }

      case 'geocode': {
        const { address, zipcode } = params;
        const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
        url.searchParams.set('address', address || zipcode);
        url.searchParams.set('key', apiKey);
        if (zipcode) url.searchParams.set('components', 'postal_code:' + zipcode + '|country:US');
        
        const response = await fetch(url.toString());
        result = await response.json();
        console.log(`Geocode results: ${result.results?.length || 0} results`);
        break;
      }

      case 'reverseGeocode': {
        const { lat, lng } = params;
        const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
        url.searchParams.set('latlng', `${lat},${lng}`);
        url.searchParams.set('key', apiKey);
        
        const response = await fetch(url.toString());
        result = await response.json();
        console.log(`Reverse geocode for: ${lat},${lng}`);
        break;
      }

      case 'distance': {
        const { origins, destinations, mode } = params;
        const url = new URL('https://maps.googleapis.com/maps/api/distancematrix/json');
        url.searchParams.set('origins', origins);
        url.searchParams.set('destinations', destinations);
        url.searchParams.set('key', apiKey);
        url.searchParams.set('mode', mode || 'driving');
        url.searchParams.set('units', 'imperial');
        
        const response = await fetch(url.toString());
        result = await response.json();
        console.log(`Distance calculation: ${origins} -> ${destinations}`);
        break;
      }

      case 'zipcodeLookup': {
        const { zipcode } = params;
        const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
        url.searchParams.set('address', zipcode);
        url.searchParams.set('key', apiKey);
        url.searchParams.set('components', 'postal_code:' + zipcode + '|country:US');
        
        const response = await fetch(url.toString());
        const geocodeResult = await response.json();
        
        if (geocodeResult.results && geocodeResult.results.length > 0) {
          const addressComponents = geocodeResult.results[0].address_components;
          const location = geocodeResult.results[0].geometry.location;
          
          result = {
            status: 'OK',
            data: {
              zipcode,
              city: addressComponents.find((c: any) => c.types.includes('locality'))?.long_name || 
                    addressComponents.find((c: any) => c.types.includes('sublocality'))?.long_name || '',
              state: addressComponents.find((c: any) => c.types.includes('administrative_area_level_1'))?.short_name || '',
              stateLong: addressComponents.find((c: any) => c.types.includes('administrative_area_level_1'))?.long_name || '',
              county: addressComponents.find((c: any) => c.types.includes('administrative_area_level_2'))?.long_name || '',
              country: addressComponents.find((c: any) => c.types.includes('country'))?.short_name || 'US',
              lat: location.lat,
              lng: location.lng,
              formattedAddress: geocodeResult.results[0].formatted_address
            }
          };
        } else {
          result = { status: 'ZERO_RESULTS', data: null };
        }
        console.log(`Zipcode lookup for: ${zipcode}`, result.data);
        break;
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Google Maps API error:', errorMessage);
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
