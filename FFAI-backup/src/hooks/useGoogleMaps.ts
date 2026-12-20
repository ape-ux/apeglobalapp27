import { useState, useEffect, useCallback, useRef } from 'react';

// Types for Google Maps
export interface PlaceResult {
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  lat: number;
  lng: number;
  formattedAddress: string;
}

export interface ZipCodeResult {
  zip: string;
  city: string;
  state: string;
  country: string;
  lat: number;
  lng: number;
}

// Google Maps Script Loader
let googleMapsLoaded = false;
let googleMapsLoadPromise: Promise<void> | null = null;

export function loadGoogleMapsScript(apiKey: string): Promise<void> {
  if (googleMapsLoaded && window.google?.maps) {
    return Promise.resolve();
  }

  if (googleMapsLoadPromise) {
    return googleMapsLoadPromise;
  }

  googleMapsLoadPromise = new Promise((resolve, reject) => {
    // Check if already loaded
    if (window.google?.maps) {
      googleMapsLoaded = true;
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geocoding&callback=initGoogleMaps`;
    script.async = true;
    script.defer = true;

    (window as any).initGoogleMaps = () => {
      googleMapsLoaded = true;
      resolve();
    };

    script.onerror = () => {
      reject(new Error('Failed to load Google Maps script'));
    };

    document.head.appendChild(script);
  });

  return googleMapsLoadPromise;
}

// Hook for Google Maps functionality
export function useGoogleMaps() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const geocoderRef = useRef<google.maps.Geocoder | null>(null);
  const autocompleteServiceRef = useRef<google.maps.places.AutocompleteService | null>(null);

  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      console.warn('Google Maps API key not configured');
      return;
    }

    loadGoogleMapsScript(apiKey)
      .then(() => {
        geocoderRef.current = new google.maps.Geocoder();
        autocompleteServiceRef.current = new google.maps.places.AutocompleteService();
        setIsLoaded(true);
      })
      .catch((err) => {
        setError(err.message);
        console.error('Failed to load Google Maps:', err);
      });
  }, []);

  // Lookup ZIP code to get city/state
  const lookupZipCode = useCallback(async (zip: string): Promise<ZipCodeResult | null> => {
    if (!geocoderRef.current || !zip || zip.length < 5) {
      return null;
    }

    try {
      const result = await geocoderRef.current.geocode({
        address: zip,
        componentRestrictions: { country: 'US' },
      });

      if (result.results && result.results.length > 0) {
        const place = result.results[0];
        const components = place.address_components || [];

        let city = '';
        let state = '';
        let country = '';
        let postalCode = zip;

        components.forEach((component) => {
          if (component.types.includes('locality')) {
            city = component.long_name;
          } else if (component.types.includes('sublocality_level_1') && !city) {
            city = component.long_name;
          } else if (component.types.includes('administrative_area_level_1')) {
            state = component.short_name;
          } else if (component.types.includes('country')) {
            country = component.short_name;
          } else if (component.types.includes('postal_code')) {
            postalCode = component.long_name;
          }
        });

        return {
          zip: postalCode,
          city,
          state,
          country,
          lat: place.geometry?.location?.lat() || 0,
          lng: place.geometry?.location?.lng() || 0,
        };
      }
    } catch (err) {
      console.error('ZIP code lookup failed:', err);
    }

    return null;
  }, []);

  // Get address suggestions for autocomplete
  const getAddressSuggestions = useCallback(
    async (input: string): Promise<google.maps.places.AutocompletePrediction[]> => {
      if (!autocompleteServiceRef.current || !input || input.length < 3) {
        return [];
      }

      try {
        const result = await autocompleteServiceRef.current.getPlacePredictions({
          input,
          componentRestrictions: { country: 'us' },
          types: ['address'],
        });

        return result?.predictions || [];
      } catch (err) {
        console.error('Address suggestions failed:', err);
        return [];
      }
    },
    []
  );

  // Get place details from place_id
  const getPlaceDetails = useCallback(
    async (placeId: string): Promise<PlaceResult | null> => {
      if (!geocoderRef.current || !placeId) {
        return null;
      }

      try {
        const result = await geocoderRef.current.geocode({ placeId });

        if (result.results && result.results.length > 0) {
          const place = result.results[0];
          const components = place.address_components || [];

          let streetNumber = '';
          let route = '';
          let city = '';
          let state = '';
          let zip = '';
          let country = '';

          components.forEach((component) => {
            if (component.types.includes('street_number')) {
              streetNumber = component.long_name;
            } else if (component.types.includes('route')) {
              route = component.long_name;
            } else if (component.types.includes('locality')) {
              city = component.long_name;
            } else if (component.types.includes('sublocality_level_1') && !city) {
              city = component.long_name;
            } else if (component.types.includes('administrative_area_level_1')) {
              state = component.short_name;
            } else if (component.types.includes('postal_code')) {
              zip = component.long_name;
            } else if (component.types.includes('country')) {
              country = component.short_name;
            }
          });

          return {
            address: `${streetNumber} ${route}`.trim(),
            city,
            state,
            zip,
            country,
            lat: place.geometry?.location?.lat() || 0,
            lng: place.geometry?.location?.lng() || 0,
            formattedAddress: place.formatted_address || '',
          };
        }
      } catch (err) {
        console.error('Place details lookup failed:', err);
      }

      return null;
    },
    []
  );

  // Get coordinates from address string
  const geocodeAddress = useCallback(
    async (address: string): Promise<{ lat: number; lng: number } | null> => {
      if (!geocoderRef.current || !address) {
        return null;
      }

      try {
        const result = await geocoderRef.current.geocode({ address });

        if (result.results && result.results.length > 0) {
          const location = result.results[0].geometry?.location;
          if (location) {
            return {
              lat: location.lat(),
              lng: location.lng(),
            };
          }
        }
      } catch (err) {
        console.error('Geocoding failed:', err);
      }

      return null;
    },
    []
  );

  return {
    isLoaded,
    error,
    lookupZipCode,
    getAddressSuggestions,
    getPlaceDetails,
    geocodeAddress,
  };
}

// Type declarations for window
declare global {
  interface Window {
    google: typeof google;
    initGoogleMaps: () => void;
  }
}
