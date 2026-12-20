import { useLoadScript } from '@react-google-maps/api';
import type { ReactNode } from 'react';

const libraries: ("places" | "geometry" | "drawing" | "visualization")[] = ["places"];

export default function GoogleMapsProvider({ children }: { children: ReactNode }) {
    const { isLoaded, loadError } = useLoadScript({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
        libraries,
    });

    if (loadError) {
        return <div>Error loading Google Maps</div>;
    }

    if (!isLoaded) {
        return <div>Loading Maps...</div>;
    }

    return <>{children}</>;
}
