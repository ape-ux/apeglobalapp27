import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RouteMapProps {
  originLat?: number;
  originLng?: number;
  destinationLat?: number;
  destinationLng?: number;
  originLabel?: string;
  destinationLabel?: string;
  className?: string;
}

export function RouteMap({
  originLat,
  originLng,
  destinationLat,
  destinationLng,
  originLabel = 'Origin',
  destinationLabel = 'Destination',
  className
}: RouteMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const originMarker = useRef<mapboxgl.Marker | null>(null);
  const destinationMarker = useRef<mapboxgl.Marker | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mapToken, setMapToken] = useState<string | null>(null);

  // Fetch Mapbox token
  useEffect(() => {
    const fetchToken = async () => {
      try {
        const { data, error: fnError } = await supabase.functions.invoke('mapbox-config');
        if (fnError) throw fnError;
        if (data?.token) {
          setMapToken(data.token);
        } else {
          throw new Error('No token returned');
        }
      } catch (err: any) {
        console.error('Failed to fetch Mapbox token:', err);
        setError('Map configuration unavailable');
        setLoading(false);
      }
    };
    fetchToken();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current || !mapToken) return;

    mapboxgl.accessToken = mapToken;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/light-v11',
      center: [-98.5795, 39.8283], // Center of US
      zoom: 3,
      pitch: 0,
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    map.current.on('load', () => {
      setLoading(false);
    });

    return () => {
      originMarker.current?.remove();
      destinationMarker.current?.remove();
      map.current?.remove();
    };
  }, [mapToken]);

  // Update markers and route when coordinates change
  useEffect(() => {
    if (!map.current || loading) return;

    // Remove existing markers
    originMarker.current?.remove();
    destinationMarker.current?.remove();

    // Create origin marker
    if (originLat && originLng) {
      const originEl = document.createElement('div');
      originEl.className = 'origin-marker';
      originEl.innerHTML = `
        <div style="
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #22c55e, #16a34a);
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3" fill="#16a34a"></circle>
          </svg>
        </div>
      `;

      originMarker.current = new mapboxgl.Marker(originEl)
        .setLngLat([originLng, originLat])
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(`<strong>${originLabel}</strong>`))
        .addTo(map.current);
    }

    // Create destination marker
    if (destinationLat && destinationLng) {
      const destEl = document.createElement('div');
      destEl.className = 'destination-marker';
      destEl.innerHTML = `
        <div style="
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #ef4444, #dc2626);
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3" fill="#dc2626"></circle>
          </svg>
        </div>
      `;

      destinationMarker.current = new mapboxgl.Marker(destEl)
        .setLngLat([destinationLng, destinationLat])
        .setPopup(new mapboxgl.Popup({ offset: 25 }).setHTML(`<strong>${destinationLabel}</strong>`))
        .addTo(map.current);
    }

    // Fit bounds if both points exist
    if (originLat && originLng && destinationLat && destinationLng) {
      const bounds = new mapboxgl.LngLatBounds()
        .extend([originLng, originLat])
        .extend([destinationLng, destinationLat]);

      map.current.fitBounds(bounds, {
        padding: { top: 50, bottom: 50, left: 50, right: 50 },
        duration: 1000
      });

      // Draw route line
      const routeId = 'route-line';
      if (map.current.getSource(routeId)) {
        (map.current.getSource(routeId) as mapboxgl.GeoJSONSource).setData({
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: [
              [originLng, originLat],
              [destinationLng, destinationLat]
            ]
          }
        });
      } else {
        map.current.addSource(routeId, {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'LineString',
              coordinates: [
                [originLng, originLat],
                [destinationLng, destinationLat]
              ]
            }
          }
        });

        map.current.addLayer({
          id: routeId,
          type: 'line',
          source: routeId,
          layout: {
            'line-join': 'round',
            'line-cap': 'round'
          },
          paint: {
            'line-color': '#6366f1',
            'line-width': 3,
            'line-dasharray': [2, 2]
          }
        });
      }
    } else if (originLat && originLng) {
      map.current.flyTo({
        center: [originLng, originLat],
        zoom: 10,
        duration: 1000
      });
    } else if (destinationLat && destinationLng) {
      map.current.flyTo({
        center: [destinationLng, destinationLat],
        zoom: 10,
        duration: 1000
      });
    }
  }, [originLat, originLng, destinationLat, destinationLng, originLabel, destinationLabel, loading]);

  if (error) {
    return (
      <div className={cn("relative rounded-lg bg-muted flex items-center justify-center", className)}>
        <div className="text-center text-muted-foreground">
          <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative rounded-lg overflow-hidden", className)}>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted z-10">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      )}
      <div ref={mapContainer} className="w-full h-full" />
    </div>
  );
}
