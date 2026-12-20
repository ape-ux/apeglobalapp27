import { useState, useEffect } from 'react';
import { TrendingUp, Package, DollarSign, Truck, Users, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';

interface AnalyticsData {
  totalShipments: number;
  totalRevenue: number;
  totalUsers: number;
  totalCarriers: number;
  shipmentsThisMonth: number;
  revenueThisMonth: number;
}

export function AdminAnalyticsTab() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [shipmentsResult, quotesResult, profilesResult, carriersResult] = await Promise.all([
        supabase.from('shipments').select('*', { count: 'exact' }),
        supabase.from('quotes').select('total_price'),
        supabase.from('profiles').select('*', { count: 'exact' }),
        supabase.from('carriers').select('*', { count: 'exact' }),
      ]);

      const totalRevenue = quotesResult.data?.reduce((sum, q) => sum + (q.total_price || 0), 0) || 0;

      // Get this month's data
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { data: monthlyShipments } = await supabase
        .from('shipments')
        .select('*', { count: 'exact' })
        .gte('created_at', startOfMonth.toISOString());

      const { data: monthlyQuotes } = await supabase
        .from('quotes')
        .select('total_price')
        .gte('created_at', startOfMonth.toISOString());

      const revenueThisMonth = monthlyQuotes?.reduce((sum, q) => sum + (q.total_price || 0), 0) || 0;

      setData({
        totalShipments: shipmentsResult.count || 0,
        totalRevenue,
        totalUsers: profilesResult.count || 0,
        totalCarriers: carriersResult.count || 0,
        shipmentsThisMonth: monthlyShipments?.length || 0,
        revenueThisMonth,
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const stats = [
    {
      title: 'Total Shipments',
      value: data?.totalShipments || 0,
      icon: Package,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Total Revenue',
      value: `$${(data?.totalRevenue || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      title: 'Total Users',
      value: data?.totalUsers || 0,
      icon: Users,
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
    {
      title: 'Active Carriers',
      value: data?.totalCarriers || 0,
      icon: Truck,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
    {
      title: 'Shipments This Month',
      value: data?.shipmentsThisMonth || 0,
      icon: TrendingUp,
      color: 'text-info',
      bgColor: 'bg-info/10',
    },
    {
      title: 'Revenue This Month',
      value: `$${(data?.revenueThisMonth || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      icon: TrendingUp,
      color: 'text-accent',
      bgColor: 'bg-accent/10',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                  <Icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Platform Overview</h3>
        <p className="text-muted-foreground">
          Detailed analytics charts and reports will be displayed here. This includes trends over time,
          carrier performance metrics, and shipment volume analysis.
        </p>
      </Card>
    </div>
  );
}
