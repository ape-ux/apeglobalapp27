import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle,
  Clock,
  Filter,
  MapPin,
  Package,
  RefreshCw,
  Search,
  TrendingUp,
  Truck,
  User,
} from 'lucide-react';
import {
  getDispatchAlerts,
  getContainerArrivals,
  updateDispatchAlert,
  scheduleDispatch,
  syncAllContainersFromSTG,
  type DispatchAlert,
  type ContainerArrival,
} from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

export default function DispatchAlerts() {
  const [alerts, setAlerts] = useState<DispatchAlert[]>([]);
  const [containers, setContainers] = useState<ContainerArrival[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<DispatchAlert | null>(null);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({
    scheduled_date: '',
    scheduled_time_from: '',
    scheduled_time_to: '',
    pickup_location: '',
    pickup_address: '',
    delivery_location: '',
    delivery_address: '',
    special_instructions: '',
  });
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterUrgency, setFilterUrgency] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    loadData();

    // Subscribe to realtime updates
    const alertsChannel = supabase
      .channel('dispatch-alerts-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'dispatch_alerts',
        },
        () => {
          loadAlerts();
        }
      )
      .subscribe();

    const containersChannel = supabase
      .channel('container-arrivals-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'container_arrivals',
        },
        () => {
          loadContainers();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(alertsChannel);
      supabase.removeChannel(containersChannel);
    };
  }, []);

  const loadData = async () => {
    setLoading(true);
    await Promise.all([loadAlerts(), loadContainers()]);
    setLoading(false);
  };

  const loadAlerts = async () => {
    try {
      const data = await getDispatchAlerts();
      setAlerts(data);
    } catch (error) {
      console.error('Error loading dispatch alerts:', error);
      toast({
        title: 'Error',
        description: 'Failed to load dispatch alerts',
        variant: 'destructive',
      });
    }
  };

  const loadContainers = async () => {
    try {
      const data = await getContainerArrivals({ limit: 100 });
      setContainers(data);
    } catch (error) {
      console.error('Error loading containers:', error);
    }
  };

  const handleSyncFromSTG = async () => {
    setSyncing(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const result = await syncAllContainersFromSTG('5858L', user?.id);

      toast({
        title: 'Sync Complete',
        description: result.message || 'Containers synced successfully',
      });

      await loadData();
    } catch (error) {
      console.error('Error syncing from STG:', error);
      toast({
        title: 'Sync Failed',
        description: 'Failed to sync containers from STG API',
        variant: 'destructive',
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleResolveAlert = async (alert: DispatchAlert) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      await updateDispatchAlert(alert.id, {
        resolved: true,
        resolved_at: new Date().toISOString(),
        resolved_by: user?.id,
      });

      toast({
        title: 'Alert Resolved',
        description: 'Dispatch alert has been marked as resolved',
      });

      await loadAlerts();
    } catch (error) {
      console.error('Error resolving alert:', error);
      toast({
        title: 'Error',
        description: 'Failed to resolve alert',
        variant: 'destructive',
      });
    }
  };

  const handleSchedulePickup = (alert: DispatchAlert) => {
    setSelectedAlert(alert);
    setScheduleForm({
      scheduled_date: alert.recommended_dispatch_date || '',
      scheduled_time_from: '08:00',
      scheduled_time_to: '17:00',
      pickup_location: alert.container_arrival?.inland_location || '',
      pickup_address: '',
      delivery_location: '',
      delivery_address: '',
      special_instructions: '',
    });
    setShowScheduleDialog(true);
  };

  const handleSubmitSchedule = async () => {
    if (!selectedAlert?.container_arrival_id) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();

      await scheduleDispatch({
        container_arrival_id: selectedAlert.container_arrival_id,
        ...scheduleForm,
        created_by: user?.id,
      });

      await updateDispatchAlert(selectedAlert.id, {
        dispatch_status: 'scheduled',
        scheduled_dispatch_date: scheduleForm.scheduled_date,
      });

      toast({
        title: 'Pickup Scheduled',
        description: 'Dispatch has been scheduled successfully',
      });

      setShowScheduleDialog(false);
      setSelectedAlert(null);
      await loadAlerts();
    } catch (error) {
      console.error('Error scheduling pickup:', error);
      toast({
        title: 'Error',
        description: 'Failed to schedule pickup',
        variant: 'destructive',
      });
    }
  };

  const filteredAlerts = alerts.filter((alert) => {
    const matchesSearch =
      !searchQuery ||
      alert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.message?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.container_arrival?.hbl?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alert.container_arrival?.mbl?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      filterStatus === 'all' || alert.dispatch_status === filterStatus;

    const matchesUrgency =
      filterUrgency === 'all' || alert.priority === filterUrgency;

    return matchesSearch && matchesStatus && matchesUrgency;
  });

  const urgentAlerts = filteredAlerts.filter(a => a.priority === 'urgent');
  const highAlerts = filteredAlerts.filter(a => a.priority === 'high');
  const overdueContainers = containers.filter(c => c.dispatch_urgency === 'overdue');

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dispatch Alerts</h1>
          <p className="text-muted-foreground">
            Monitor and manage container pickups before LFD
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            onClick={handleSyncFromSTG}
            disabled={syncing}
          >
            <TrendingUp className={`h-4 w-4 mr-2 ${syncing ? 'animate-pulse' : ''}`} />
            Sync from STG
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{urgentAlerts.length}</div>
            <p className="text-xs text-muted-foreground">Requires immediate action</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{highAlerts.length}</div>
            <p className="text-xs text-muted-foreground">Attention needed soon</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <Package className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{overdueContainers.length}</div>
            <p className="text-xs text-muted-foreground">Past LFD deadline</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Containers</CardTitle>
            <Truck className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{containers.length}</div>
            <p className="text-xs text-muted-foreground">Being tracked</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search HBL, MBL, or message..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="dispatched">Dispatched</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterUrgency} onValueChange={setFilterUrgency}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by urgency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priorities</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={() => {
              setSearchQuery('');
              setFilterStatus('all');
              setFilterUrgency('all');
            }}>
              <Filter className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Alerts List */}
      <Tabs defaultValue="active" className="w-full">
        <TabsList>
          <TabsTrigger value="active">Active Alerts ({filteredAlerts.filter(a => !a.resolved).length})</TabsTrigger>
          <TabsTrigger value="resolved">Resolved ({filteredAlerts.filter(a => a.resolved).length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4 mt-4">
          {loading ? (
            <Card>
              <CardContent className="p-8 text-center">
                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-muted-foreground" />
                <p className="text-muted-foreground">Loading dispatch alerts...</p>
              </CardContent>
            </Card>
          ) : filteredAlerts.filter(a => !a.resolved).length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
                <p className="text-muted-foreground">No active dispatch alerts</p>
              </CardContent>
            </Card>
          ) : (
            filteredAlerts
              .filter(a => !a.resolved)
              .map((alert) => (
                <Card key={alert.id} className="hover:border-primary transition-colors">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge
                            variant={alert.priority === 'urgent' ? 'destructive' : alert.priority === 'high' ? 'outline' : 'secondary'}
                            className={alert.priority === 'high' ? 'border-orange-500 text-orange-500' : ''}
                          >
                            {alert.priority.toUpperCase()}
                          </Badge>
                          <Badge variant="secondary">
                            {alert.dispatch_status.replace('_', ' ').toUpperCase()}
                          </Badge>
                          <h3 className="font-semibold">{alert.title}</h3>
                        </div>

                        {alert.message && (
                          <p className="text-sm text-muted-foreground mb-4">{alert.message}</p>
                        )}

                        {alert.container_arrival && (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <Label className="text-xs text-muted-foreground">HBL/MBL</Label>
                              <p className="font-medium">
                                {alert.container_arrival.hbl || alert.container_arrival.mbl || 'N/A'}
                              </p>
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground">Location</Label>
                              <p className="font-medium">{alert.container_arrival.inland_location || 'N/A'}</p>
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground">LFD</Label>
                              <p className="font-medium">
                                {alert.container_arrival.lfd
                                  ? format(new Date(alert.container_arrival.lfd), 'MMM dd, yyyy')
                                  : 'N/A'}
                              </p>
                            </div>
                            <div>
                              <Label className="text-xs text-muted-foreground">Days Until LFD</Label>
                              <p className={`font-medium ${
                                (alert.container_arrival.days_until_lfd ?? 0) < 0
                                  ? 'text-red-600'
                                  : (alert.container_arrival.days_until_lfd ?? 0) <= 2
                                  ? 'text-orange-600'
                                  : ''
                              }`}>
                                {alert.container_arrival.days_until_lfd !== undefined
                                  ? `${alert.container_arrival.days_until_lfd} days`
                                  : 'N/A'}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 ml-4">
                        <Button
                          size="sm"
                          onClick={() => handleSchedulePickup(alert)}
                          disabled={alert.dispatch_status === 'scheduled'}
                        >
                          <Calendar className="h-4 w-4 mr-2" />
                          Schedule Pickup
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleResolveAlert(alert)}
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Resolve
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
          )}
        </TabsContent>

        <TabsContent value="resolved" className="space-y-4 mt-4">
          {filteredAlerts.filter(a => a.resolved).length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <p className="text-muted-foreground">No resolved alerts</p>
              </CardContent>
            </Card>
          ) : (
            filteredAlerts
              .filter(a => a.resolved)
              .map((alert) => (
                <Card key={alert.id} className="opacity-60">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary">RESOLVED</Badge>
                          <h3 className="font-semibold">{alert.title}</h3>
                        </div>
                        {alert.resolved_at && (
                          <p className="text-sm text-muted-foreground">
                            Resolved {format(new Date(alert.resolved_at), 'MMM dd, yyyy HH:mm')}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
          )}
        </TabsContent>
      </Tabs>

      {/* Schedule Pickup Dialog */}
      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Schedule Pickup</DialogTitle>
            <DialogDescription>
              Schedule a pickup for {selectedAlert?.container_arrival?.hbl || selectedAlert?.container_arrival?.mbl}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="scheduled_date">Pickup Date</Label>
                <Input
                  id="scheduled_date"
                  type="date"
                  value={scheduleForm.scheduled_date}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, scheduled_date: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="time_from">From</Label>
                  <Input
                    id="time_from"
                    type="time"
                    value={scheduleForm.scheduled_time_from}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, scheduled_time_from: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="time_to">To</Label>
                  <Input
                    id="time_to"
                    type="time"
                    value={scheduleForm.scheduled_time_to}
                    onChange={(e) => setScheduleForm({ ...scheduleForm, scheduled_time_to: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="pickup_location">Pickup Location</Label>
              <Input
                id="pickup_location"
                value={scheduleForm.pickup_location}
                onChange={(e) => setScheduleForm({ ...scheduleForm, pickup_location: e.target.value })}
                placeholder="Terminal or warehouse location"
              />
            </div>

            <div>
              <Label htmlFor="pickup_address">Pickup Address</Label>
              <Input
                id="pickup_address"
                value={scheduleForm.pickup_address}
                onChange={(e) => setScheduleForm({ ...scheduleForm, pickup_address: e.target.value })}
                placeholder="Full pickup address"
              />
            </div>

            <div>
              <Label htmlFor="delivery_location">Delivery Location</Label>
              <Input
                id="delivery_location"
                value={scheduleForm.delivery_location}
                onChange={(e) => setScheduleForm({ ...scheduleForm, delivery_location: e.target.value })}
                placeholder="Delivery destination"
              />
            </div>

            <div>
              <Label htmlFor="delivery_address">Delivery Address</Label>
              <Input
                id="delivery_address"
                value={scheduleForm.delivery_address}
                onChange={(e) => setScheduleForm({ ...scheduleForm, delivery_address: e.target.value })}
                placeholder="Full delivery address"
              />
            </div>

            <div>
              <Label htmlFor="special_instructions">Special Instructions</Label>
              <Input
                id="special_instructions"
                value={scheduleForm.special_instructions}
                onChange={(e) => setScheduleForm({ ...scheduleForm, special_instructions: e.target.value })}
                placeholder="Any special handling requirements"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowScheduleDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmitSchedule}>
              Confirm Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
