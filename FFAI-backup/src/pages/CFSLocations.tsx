import { MapPin } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { CFSLocations as CFSLocationsComponent } from '@/components/lcl/CFSLocations';
import { LCLSubNav } from '@/components/lcl/LCLSubNav';

export default function CFSLocations() {
  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        <LCLSubNav />
        <div className="p-6">
          <div className="max-w-[1400px] mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <MapPin className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">CFS Locations</h1>
                <p className="text-muted-foreground">Container Freight Station network and contacts</p>
              </div>
            </div>

            {/* Locations Component */}
            <CFSLocationsComponent />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
