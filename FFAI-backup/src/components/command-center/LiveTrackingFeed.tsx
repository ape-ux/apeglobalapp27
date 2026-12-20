import { Ship, Truck, Package } from 'lucide-react';

const trackingItems = [
  {
    id: 'MAEU12345',
    carrier: 'Maersk',
    status: 'At port in Cartagena, CO',
    icon: Ship,
    iconColor: 'text-primary',
    bgColor: 'bg-primary/10',
  },
  {
    id: 'TQL98765',
    carrier: 'TQL',
    status: 'On truck, arriving tomorrow',
    icon: Truck,
    iconColor: 'text-success',
    bgColor: 'bg-success/10',
  },
  {
    id: 'WR23201',
    carrier: 'STGUSA',
    status: 'At CFS, awaiting consolidation',
    icon: Package,
    iconColor: 'text-warning',
    bgColor: 'bg-warning/10',
  },
];

export function LiveTrackingFeed() {
  return (
    <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-slide-up" style={{ animationDelay: '200ms' }}>
      <h3 className="text-base font-semibold text-foreground mb-4">Live Tracking Feed</h3>

      <div className="space-y-4">
        {trackingItems.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.id} className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${item.bgColor}`}>
                <Icon className={`h-4 w-4 ${item.iconColor}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  #{item.id}{' '}
                  <span className="font-normal text-muted-foreground">({item.carrier})</span>
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.status}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
