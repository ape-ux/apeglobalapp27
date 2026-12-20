import { Package, Clock, CheckCircle2, AlertTriangle, TrendingUp } from 'lucide-react';
import { ContainerDetails } from '@/types/cfs';

interface StatsCardsProps {
  containers: ContainerDetails[];
}

export function StatsCards({ containers }: StatsCardsProps) {
  const stats = {
    total: containers.length,
    available: containers.filter(c => c.status === 'AVAILABLE').length,
    inTransit: containers.filter(c => c.status === 'IN_TRANSIT').length,
    onHold: containers.filter(c => c.status === 'ON_HOLD').length,
  };

  const cards = [
    {
      label: 'Total Shipments',
      value: stats.total,
      icon: Package,
      color: 'primary',
      bgClass: 'bg-primary/10',
      textClass: 'text-primary',
    },
    {
      label: 'Available',
      value: stats.available,
      icon: CheckCircle2,
      color: 'success',
      bgClass: 'bg-success/10',
      textClass: 'text-success',
    },
    {
      label: 'In Transit',
      value: stats.inTransit,
      icon: TrendingUp,
      color: 'info',
      bgClass: 'bg-info/10',
      textClass: 'text-info',
    },
    {
      label: 'On Hold',
      value: stats.onHold,
      icon: AlertTriangle,
      color: 'warning',
      bgClass: 'bg-warning/10',
      textClass: 'text-warning',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-border bg-card p-4 shadow-sm animate-slide-up"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-center justify-between mb-2">
              <div className={`p-2 rounded-lg ${card.bgClass}`}>
                <Icon className={`h-5 w-5 ${card.textClass}`} />
              </div>
            </div>
            <p className="text-2xl font-bold text-foreground">{card.value}</p>
            <p className="text-sm text-muted-foreground">{card.label}</p>
          </div>
        );
      })}
    </div>
  );
}
