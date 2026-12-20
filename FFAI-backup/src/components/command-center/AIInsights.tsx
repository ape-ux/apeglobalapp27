import { Sparkles, AlertTriangle, Lightbulb } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const insights = [
  {
    type: 'alert',
    title: 'Alert',
    description: 'Shipment #MAEU12345 is delayed by 2 days.',
    action: 'Notify Consignee',
    actionUrl: '#',
    icon: AlertTriangle,
    bgColor: 'bg-destructive/5',
    borderColor: 'border-destructive/20',
    iconColor: 'text-destructive',
    titleColor: 'text-destructive',
  },
  {
    type: 'opportunity',
    title: 'Opportunity',
    description: 'Consolidate your 4 LCL shipments to Panama this week to save an estimated $800.',
    action: 'Create Plan',
    actionUrl: '#',
    icon: Lightbulb,
    bgColor: 'bg-success/5',
    borderColor: 'border-success/20',
    iconColor: 'text-success',
    titleColor: 'text-success',
  },
];

export function AIInsights() {
  return (
    <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-slide-up" style={{ animationDelay: '100ms' }}>
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="h-5 w-5 text-warning" />
        <h3 className="text-base font-semibold text-foreground">AI-Powered Insights</h3>
      </div>

      <div className="space-y-3">
        {insights.map((insight, index) => {
          const Icon = insight.icon;
          return (
            <div
              key={index}
              className={`rounded-lg p-4 ${insight.bgColor} border ${insight.borderColor}`}
            >
              <div className="flex items-start gap-3">
                <Icon className={`h-5 w-5 mt-0.5 ${insight.iconColor}`} />
                <div className="flex-1">
                  <p className={`font-semibold text-sm ${insight.titleColor}`}>{insight.title}</p>
                  <p className="text-sm text-foreground mt-1">
                    {insight.description}{' '}
                    <a href={insight.actionUrl} className="text-primary font-medium hover:underline">
                      {insight.action}
                    </a>
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
