import { useActivitiesStore, type Activity, type ActivityType } from '@/hooks/useShippingStore';
import { formatDistanceToNow } from 'date-fns';
import {
  FileText,
  Bookmark,
  Ship,
  Send,
  CheckCircle,
  Activity as ActivityIcon,
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

const activityConfig: Record<ActivityType, { icon: typeof FileText; color: string }> = {
  quote_requested: { icon: FileText, color: 'text-blue-400' },
  quote_saved: { icon: Bookmark, color: 'text-yellow-400' },
  shipment_booked: { icon: Ship, color: 'text-purple-400' },
  shipment_dispatched: { icon: Send, color: 'text-orange-400' },
  shipment_delivered: { icon: CheckCircle, color: 'text-green-400' },
};

function ActivityItem({ activity }: { activity: Activity }) {
  const config = activityConfig[activity.type];
  const Icon = config?.icon || ActivityIcon;
  const colorClass = config?.color || 'text-muted-foreground';

  return (
    <div className="flex items-start gap-3 py-2 px-1">
      <div className={`mt-0.5 ${colorClass}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{activity.title}</p>
        <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
        <p className="text-xs text-muted-foreground/70 mt-0.5">
          {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
        </p>
      </div>
    </div>
  );
}

interface LiveActivityWidgetProps {
  collapsed?: boolean;
  maxItems?: number;
}

export function LiveActivityWidget({ collapsed = false, maxItems = 5 }: LiveActivityWidgetProps) {
  const { getRecentActivities } = useActivitiesStore();
  const activities = getRecentActivities(maxItems);

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-1 py-2">
        <ActivityIcon className="h-5 w-5 text-muted-foreground" />
        {activities.length > 0 && (
          <span className="text-xs text-primary font-medium">{activities.length}</span>
        )}
      </div>
    );
  }

  return (
    <div className="px-3 py-2">
      <div className="flex items-center gap-2 mb-3">
        <ActivityIcon className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Recent Activity
        </span>
      </div>

      {activities.length === 0 ? (
        <p className="text-xs text-muted-foreground/70 text-center py-4">
          No recent activity
        </p>
      ) : (
        <ScrollArea className="h-[200px]">
          <div className="space-y-1 divide-y divide-border/50">
            {activities.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
