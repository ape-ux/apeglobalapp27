import { TrendingUp, Clock, DollarSign, CheckCircle2 } from 'lucide-react';

const kpiData = [
  {
    value: '42',
    label: 'Shipments In-Transit',
    icon: TrendingUp,
    color: 'text-primary',
    bgColor: 'bg-primary/10',
  },
  {
    value: '12',
    label: 'Pending Bookings',
    icon: Clock,
    color: 'text-warning',
    bgColor: 'bg-warning/10',
  },
  {
    value: '$12,450',
    label: 'Est. Freight Cost (Month)',
    icon: DollarSign,
    color: 'text-success',
    bgColor: 'bg-success/10',
  },
  {
    value: '98%',
    label: 'On-Time Delivery',
    icon: CheckCircle2,
    color: 'text-success',
    bgColor: 'bg-success/10',
  },
];

export function KPICards() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {kpiData.map((kpi, index) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.label}
            className="bg-card rounded-xl border border-border p-4 shadow-sm hover:shadow-md transition-shadow animate-slide-up"
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <div className={`inline-flex p-2 rounded-lg ${kpi.bgColor} mb-2`}>
              <Icon className={`h-4 w-4 ${kpi.color}`} />
            </div>
            <p className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{kpi.label}</p>
          </div>
        );
      })}
    </div>
  );
}
