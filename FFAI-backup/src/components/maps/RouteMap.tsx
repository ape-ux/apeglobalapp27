import { useEffect, useRef, useState } from 'react';
import { loadGoogleMapsScript } from '@/hooks/useGoogleMaps';
import { Loader2, MapPin, Navigation } from 'lucide-react';

interface RouteMapProps {
  origin: {
    lat: number;
    lng: number;
    label?: string;
  };
  destination: {
    lat: number;
    lng: number;
    label?: string;
  };
  className?: string;
  showDirections?: boolean;
}

export function RouteMap({
  origin,
  destination,
  className = '',
  showDirections = true,
}: RouteMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [distance, setDistance] = useState<string | null>(null);
  const [duration, setDuration] = useState<string | null>(null);

  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey) {
      setError('Google Maps API key not configured');
      setIsLoading(false);
      return;
    }

    if (!origin.lat || !origin.lng || !destination.lat || !destination.lng) {
      setError('Invalid coordinates');
      setIsLoading(false);
      return;
    }

    loadGoogleMapsScript(apiKey)
      .then(() => {
        if (!mapRef.current) return;

        // Calculate center point
        const centerLat = (origin.lat + destination.lat) / 2;
        const centerLng = (origin.lng + destination.lng) / 2;

        // Create map
        const map = new google.maps.Map(mapRef.current, {
          center: { lat: centerLat, lng: centerLng },
          zoom: 5,
          styles: [
            {
              featureType: 'all',
              elementType: 'geometry',
              stylers: [{ color: '#1a1a2e' }],
            },
            {
              featureType: 'all',
              elementType: 'labels.text.stroke',
              stylers: [{ color: '#1a1a2e' }],
            },
            {
              featureType: 'all',
              elementType: 'labels.text.fill',
              stylers: [{ color: '#8892b0' }],
            },
            {
              featureType: 'road',
              elementType: 'geometry',
              stylers: [{ color: '#2d2d44' }],
            },
            {
              featureType: 'road',
              elementType: 'geometry.stroke',
              stylers: [{ color: '#1a1a2e' }],
            },
            {
              featureType: 'water',
              elementType: 'geometry',
              stylers: [{ color: '#0d1b2a' }],
            },
            {
              featureType: 'administrative',
              elementType: 'geometry.stroke',
              stylers: [{ color: '#3d3d5c' }],
            },
          ],
          disableDefaultUI: true,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });

        mapInstanceRef.current = map;

        // Add markers
        new google.maps.Marker({
          position: { lat: origin.lat, lng: origin.lng },
          map,
          title: origin.label || 'Origin',
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: '#22c55e',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
          },
        });

        new google.maps.Marker({
          position: { lat: destination.lat, lng: destination.lng },
          map,
          title: destination.label || 'Destination',
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: '#ef4444',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
          },
        });

        // Show directions route if enabled
        if (showDirections) {
          const directionsService = new google.maps.DirectionsService();
          const directionsRenderer = new google.maps.DirectionsRenderer({
            map,
            suppressMarkers: true,
            polylineOptions: {
              strokeColor: '#6366f1',
              strokeOpacity: 0.8,
              strokeWeight: 4,
            },
          });

          directionsRendererRef.current = directionsRenderer;

          directionsService.route(
            {
              origin: { lat: origin.lat, lng: origin.lng },
              destination: { lat: destination.lat, lng: destination.lng },
              travelMode: google.maps.TravelMode.DRIVING,
            },
            (result, status) => {
              if (status === google.maps.DirectionsStatus.OK && result) {
                directionsRenderer.setDirections(result);

                // Get distance and duration
                const leg = result.routes[0]?.legs[0];
                if (leg) {
                  setDistance(leg.distance?.text || null);
                  setDuration(leg.duration?.text || null);
                }
              } else {
                // If directions fail, just fit bounds to markers
                const bounds = new google.maps.LatLngBounds();
                bounds.extend({ lat: origin.lat, lng: origin.lng });
                bounds.extend({ lat: destination.lat, lng: destination.lng });
                map.fitBounds(bounds, 50);
              }
            }
          );
        } else {
          // Fit bounds to both markers
          const bounds = new google.maps.LatLngBounds();
          bounds.extend({ lat: origin.lat, lng: origin.lng });
          bounds.extend({ lat: destination.lat, lng: destination.lng });
          map.fitBounds(bounds, 50);
        }

        setIsLoading(false);
      })
      .catch((err) => {
        setError('Failed to load map');
        setIsLoading(false);
        console.error('Map error:', err);
      });

    return () => {
      if (directionsRendererRef.current) {
        directionsRendererRef.current.setMap(null);
      }
    };
  }, [origin.lat, origin.lng, destination.lat, destination.lng, showDirections]);

  if (error) {
    return (
      <div
        className={`flex items-center justify-center bg-muted/50 rounded-lg ${className}`}
        style={{ minHeight: '200px' }}
      >
        <div className="text-center text-muted-foreground">
          <Navigation className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative rounded-lg overflow-hidden ${className}`}>
      {isLoading && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-muted/80 z-10"
        >
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
      <div ref={mapRef} className="w-full h-full" style={{ minHeight: '200px' }} />

      {/* Route info overlay */}
      {(distance || duration) && (
        <div className="absolute bottom-2 left-2 bg-background/90 backdrop-blur-sm rounded-lg px-3 py-2 text-xs">
          <div className="flex items-center gap-3">
            {distance && (
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3 text-primary" />
                <span>{distance}</span>
              </div>
            )}
            {duration && (
              <div className="flex items-center gap-1">
                <Navigation className="h-3 w-3 text-primary" />
                <span>{duration}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute top-2 right-2 bg-background/90 backdrop-blur-sm rounded-lg px-3 py-2 text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <span>Origin</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span>Destination</span>
          </div>
        </div>
      </div>
    </div>
  );
}
