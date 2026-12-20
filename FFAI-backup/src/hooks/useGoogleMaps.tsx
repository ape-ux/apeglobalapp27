import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AddressComponents {
  streetNumber?: string;
  street?: string;
  city?: string;
  state?: string;
  stateLong?: string;
  zipcode?: string;
  country?: string;
  formattedAddress?: string;
  lat?: number;
  lng?: number;
}

interface AutocompletePrediction {
  description: string;
  placeId: string;
  mainText: string;
  secondaryText: string;
}

interface DistanceResult {
  distance: string;
  distanceValue: number;
  duration: string;
  durationValue: number;
}

interface ZipcodeLookupResult {
  zipcode: string;
  city: string;
  state: string;
  stateLong: string;
  county: string;
  country: string;
  lat: number;
  lng: number;
  formattedAddress: string;
}

export function useGoogleMaps() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const callGoogleMapsAPI = useCallback(async (action: string, params: Record<string, any>) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error: fnError } = await supabase.functions.invoke('google-maps', {
        body: { action, params }
      });

      if (fnError) throw fnError;
      return data;
    } catch (err: any) {
      const errorMessage = err.message || 'Google Maps API error';
      setError(errorMessage);
      console.error('Google Maps error:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const autocomplete = useCallback(async (input: string, types?: string): Promise<AutocompletePrediction[]> => {
    if (!input || input.length < 3) return [];
    
    const result = await callGoogleMapsAPI('autocomplete', { input, types });
    
    if (result.status === 'OK' && result.predictions) {
      return result.predictions.map((p: any) => ({
        description: p.description,
        placeId: p.place_id,
        mainText: p.structured_formatting?.main_text || p.description,
        secondaryText: p.structured_formatting?.secondary_text || ''
      }));
    }
    return [];
  }, [callGoogleMapsAPI]);

  const getPlaceDetails = useCallback(async (placeId: string): Promise<AddressComponents | null> => {
    const result = await callGoogleMapsAPI('placeDetails', { placeId });
    
    if (result.status === 'OK' && result.result) {
      const components = result.result.address_components || [];
      const geometry = result.result.geometry?.location;
      
      return {
        streetNumber: components.find((c: any) => c.types.includes('street_number'))?.long_name,
        street: components.find((c: any) => c.types.includes('route'))?.long_name,
        city: components.find((c: any) => c.types.includes('locality'))?.long_name ||
              components.find((c: any) => c.types.includes('sublocality'))?.long_name,
        state: components.find((c: any) => c.types.includes('administrative_area_level_1'))?.short_name,
        stateLong: components.find((c: any) => c.types.includes('administrative_area_level_1'))?.long_name,
        zipcode: components.find((c: any) => c.types.includes('postal_code'))?.long_name,
        country: components.find((c: any) => c.types.includes('country'))?.short_name,
        formattedAddress: result.result.formatted_address,
        lat: geometry?.lat,
        lng: geometry?.lng
      };
    }
    return null;
  }, [callGoogleMapsAPI]);

  const geocode = useCallback(async (address: string): Promise<AddressComponents | null> => {
    const result = await callGoogleMapsAPI('geocode', { address });
    
    if (result.status === 'OK' && result.results?.[0]) {
      const components = result.results[0].address_components || [];
      const geometry = result.results[0].geometry?.location;
      
      return {
        streetNumber: components.find((c: any) => c.types.includes('street_number'))?.long_name,
        street: components.find((c: any) => c.types.includes('route'))?.long_name,
        city: components.find((c: any) => c.types.includes('locality'))?.long_name,
        state: components.find((c: any) => c.types.includes('administrative_area_level_1'))?.short_name,
        stateLong: components.find((c: any) => c.types.includes('administrative_area_level_1'))?.long_name,
        zipcode: components.find((c: any) => c.types.includes('postal_code'))?.long_name,
        country: components.find((c: any) => c.types.includes('country'))?.short_name,
        formattedAddress: result.results[0].formatted_address,
        lat: geometry?.lat,
        lng: geometry?.lng
      };
    }
    return null;
  }, [callGoogleMapsAPI]);

  const zipcodeLookup = useCallback(async (zipcode: string): Promise<ZipcodeLookupResult | null> => {
    if (!zipcode || zipcode.length < 5) return null;
    
    const result = await callGoogleMapsAPI('zipcodeLookup', { zipcode });
    
    if (result.status === 'OK' && result.data) {
      return result.data;
    }
    return null;
  }, [callGoogleMapsAPI]);

  const calculateDistance = useCallback(async (
    origin: string, 
    destination: string, 
    mode: 'driving' | 'walking' | 'bicycling' | 'transit' = 'driving'
  ): Promise<DistanceResult | null> => {
    const result = await callGoogleMapsAPI('distance', { 
      origins: origin, 
      destinations: destination, 
      mode 
    });
    
    if (result.status === 'OK' && result.rows?.[0]?.elements?.[0]?.status === 'OK') {
      const element = result.rows[0].elements[0];
      return {
        distance: element.distance.text,
        distanceValue: element.distance.value,
        duration: element.duration.text,
        durationValue: element.duration.value
      };
    }
    return null;
  }, [callGoogleMapsAPI]);

  const reverseGeocode = useCallback(async (lat: number, lng: number): Promise<AddressComponents | null> => {
    const result = await callGoogleMapsAPI('reverseGeocode', { lat, lng });
    
    if (result.status === 'OK' && result.results?.[0]) {
      const components = result.results[0].address_components || [];
      
      return {
        streetNumber: components.find((c: any) => c.types.includes('street_number'))?.long_name,
        street: components.find((c: any) => c.types.includes('route'))?.long_name,
        city: components.find((c: any) => c.types.includes('locality'))?.long_name,
        state: components.find((c: any) => c.types.includes('administrative_area_level_1'))?.short_name,
        stateLong: components.find((c: any) => c.types.includes('administrative_area_level_1'))?.long_name,
        zipcode: components.find((c: any) => c.types.includes('postal_code'))?.long_name,
        country: components.find((c: any) => c.types.includes('country'))?.short_name,
        formattedAddress: result.results[0].formatted_address,
        lat,
        lng
      };
    }
    return null;
  }, [callGoogleMapsAPI]);

  return {
    loading,
    error,
    autocomplete,
    getPlaceDetails,
    geocode,
    zipcodeLookup,
    calculateDistance,
    reverseGeocode
  };
}
