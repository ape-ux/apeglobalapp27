import { PlusCircle, Upload, Search, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export function QuickActions() {
  const navigate = useNavigate();

  const actions = [
    { label: 'New Booking', icon: PlusCircle, variant: 'default' as const, primary: true, onClick: () => navigate('/booking/new') },
    { label: 'Import WR', icon: Upload, variant: 'outline' as const },
    { label: 'Track Shipment', icon: Search, variant: 'outline' as const },
    { label: 'Track CFS', icon: Package, variant: 'outline' as const, onClick: () => navigate('/cfs') },
  ];

  return (
    <div className="bg-card rounded-xl border border-border p-4 shadow-sm animate-slide-up" style={{ animationDelay: '200ms' }}>
      <h3 className="text-sm font-semibold text-foreground mb-3">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-2">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Button
              key={action.label}
              variant={action.variant}
              size="sm"
              className={`w-full justify-start gap-2 ${action.primary ? 'bg-success hover:bg-success/90 text-success-foreground' : ''}`}
              onClick={action.onClick}
            >
              <Icon className="h-4 w-4" />
              {action.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
