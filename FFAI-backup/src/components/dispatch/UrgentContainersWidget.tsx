import { useEffect, useState } from 'react';
import { AlertTriangle, Clock, Package, Calendar, MapPin, TrendingUp } from 'lucide-react';
import { getUrgentContainers, type ContainerArrival } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { formatDistanceToNow, format } from 'date-fns';

export function UrgentContainersWidget() {
  const [containers, setContainers] = useState<ContainerArrival[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUrgentContainers();

    // Refresh every 5 minutes
    const interval = setInterval(loadUrgentContainers, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const loadUrgentContainers = async () => {
    try {
      const data = await getUrgentContainers();
      setContainers(data);
    } catch (error) {
      console.error('Error loading urgent containers:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyBadge = (urgency?: string) => {
    switch (urgency) {
      case 'overdue':
        return <Badge variant="destructive" className="gap-1"><AlertTriangle className="h-3 w-3" />OVERDUE</Badge>;
      case 'urgent':
        return <Badge variant="destructive" className="gap-1"><Clock className="h-3 w-3" />URGENT</Badge>;
      case 'warning':
        return <Badge variant="outline" className="gap-1 border-orange-500 text-orange-500"><Clock className="h-3 w-3" />WARNING</Badge>;
      default:
        return <Badge variant="secondary">Normal</Badge>;
    }
  };

  const getProgressColor = (daysUntilLfd?: number) => {
    if (!daysUntilLfd) return 'bg-gray-500';
    if (daysUntilLfd < 0) return 'bg-red-500';
    if (daysUntilLfd <= 1) return 'bg-red-500';
    if (daysUntilLfd <= 3) return 'bg-orange-500';
    return 'bg-yellow-500';
  };

  const getProgressValue = (daysUntilLfd?: number) => {
    if (!daysUntilLfd) return 0;
    if (daysUntilLfd < 0) return 100;
    if (daysUntilLfd >= 7) return 0;
    return ((7 - daysUntilLfd) / 7) * 100;
  };

  const overdueCount = containers.filter(c => c.dispatch_urgency === 'overdue').length;
  const urgentCount = containers.filter(c => c.dispatch_urgency === 'urgent').length;
  const warningCount = containers.filter(c => c.dispatch_urgency === 'warning').length;

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Urgent Containers
          </CardTitle>
          <CardDescription>Loading...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-500" />
          Urgent Containers
        </CardTitle>
        <CardDescription>
          {containers.length === 0 ? (
            'No urgent containers requiring dispatch'
          ) : (
            `${containers.length} container${containers.length !== 1 ? 's' : ''} requiring immediate attention`
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary Stats */}
        {containers.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">{overdueCount}</div>
              <div className="text-xs text-red-600">Overdue</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">{urgentCount}</div>
              <div className="text-xs text-orange-600">Urgent</div>
            </div>
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">{warningCount}</div>
              <div className="text-xs text-yellow-600">Warning</div>
            </div>
          </div>
        )}

        {/* Container List */}
        <div className="space-y-3 max-h-[400px] overflow-y-auto">
          {containers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Package className="h-12 w-12 mx-auto mb-2 text-green-500" />
              <p>All containers are on schedule!</p>
            </div>
          ) : (
            containers.map((container) => (
              <div
                key={container.id}
                className="border rounded-lg p-4 hover:border-primary transition-colors cursor-pointer"
                onClick={() => window.location.href = `/cfs/${container.id}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-sm">
                        {container.hbl || container.mbl || container.container_number || 'Unknown'}
                      </h4>
                      {getUrgencyBadge(container.dispatch_urgency)}
                    </div>
                    {container.company_name && (
                      <p className="text-xs text-muted-foreground mb-1">{container.company_name}</p>
                    )}
                  </div>
                </div>

                {/* LFD Countdown */}
                <div className="mb-2">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Last Free Day</span>
                    <span className="font-semibold">
                      {container.lfd ? format(new Date(container.lfd), 'MMM dd, yyyy') : 'Unknown'}
                    </span>
                  </div>
                  <Progress
                    value={getProgressValue(container.days_until_lfd)}
                    className="h-2"
                  />
                  <p className="text-xs mt-1">
                    {container.days_until_lfd !== undefined ? (
                      container.days_until_lfd < 0 ? (
                        <span className="text-red-600 font-semibold">
                          {Math.abs(container.days_until_lfd)} day{Math.abs(container.days_until_lfd) !== 1 ? 's' : ''} overdue
                        </span>
                      ) : (
                        <span className={container.days_until_lfd <= 2 ? 'text-red-600 font-semibold' : 'text-muted-foreground'}>
                          {container.days_until_lfd} day{container.days_until_lfd !== 1 ? 's' : ''} remaining
                        </span>
                      )
                    ) : (
                      'Unknown'
                    )}
                  </p>
                </div>

                {/* Container Details */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {container.inland_location && (
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      <span>{container.inland_location}</span>
                    </div>
                  )}
                  {container.vessel_eta && (
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>ETA: {format(new Date(container.vessel_eta), 'MMM dd')}</span>
                    </div>
                  )}
                </div>

                {/* Action Button */}
                <Button
                  size="sm"
                  className="w-full mt-3"
                  variant={container.dispatch_urgency === 'overdue' || container.dispatch_urgency === 'urgent' ? 'destructive' : 'outline'}
                >
                  Schedule Pickup
                </Button>
              </div>
            ))
          )}
        </div>

        {/* View All Button */}
        {containers.length > 0 && (
          <Button variant="outline" className="w-full" onClick={() => window.location.href = '/dispatch'}>
            View All Dispatch Alerts
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
