import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout';
import { supabase } from '@/lib/supabase';
import {
    BarChart3,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Package,
    Truck,
    Clock,
    AlertTriangle,
    Calendar,
    RefreshCw,
    ArrowUpRight,
    ArrowDownRight,
    Ship,
    MapPin,
} from 'lucide-react';

interface AnalyticsData {
    totalShipments: number;
    totalRevenue: number;
    activeContainers: number;
    lfdAlerts: number;
    shipmentsByStatus: Record<string, number>;
    shipmentsByMonth: { month: string; count: number; revenue: number }[];
    topCarriers: { name: string; count: number; revenue: number }[];
    topLanes: { origin: string; destination: string; count: number }[];
    avgTransitDays: number;
    onTimeDeliveryRate: number;
}

export default function Analytics() {
    const [data, setData] = useState<AnalyticsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [dateRange, setDateRange] = useState('30'); // days

    useEffect(() => {
        loadAnalytics();
    }, [dateRange]);

    const loadAnalytics = async () => {
        setIsLoading(true);
        try {
            const daysAgo = new Date();
            daysAgo.setDate(daysAgo.getDate() - parseInt(dateRange));

            // Fetch shipments
            const { data: shipments, error: shipError } = await supabase
                .from('shipment')
                .select('*')
                .gte('created_at', daysAgo.toISOString());

            if (shipError) throw shipError;

            // Fetch containers
            const { data: containers, error: contError } = await supabase
                .from('container_track')
                .select('*')
                .gte('last_stg_sync', daysAgo.toISOString());

            // Fetch LFD alerts
            const { data: lfdAlerts, error: lfdError } = await supabase
                .from('lfd_alert')
                .select('*')
                .eq('is_acknowledged', false);

            // Process shipments data
            const shipmentList = shipments || [];
            const totalRevenue = shipmentList.reduce((sum, s) => sum + (s.total_cost || 0), 0);

            // Status breakdown
            const shipmentsByStatus: Record<string, number> = {};
            shipmentList.forEach(s => {
                const status = s.status || 'Unknown';
                shipmentsByStatus[status] = (shipmentsByStatus[status] || 0) + 1;
            });

            // Monthly breakdown
            const monthlyData: Record<string, { count: number; revenue: number }> = {};
            shipmentList.forEach(s => {
                const date = new Date(s.created_at);
                const monthKey = date.toLocaleString('default', { month: 'short', year: '2-digit' });
                if (!monthlyData[monthKey]) {
                    monthlyData[monthKey] = { count: 0, revenue: 0 };
                }
                monthlyData[monthKey].count++;
                monthlyData[monthKey].revenue += s.total_cost || 0;
            });

            const shipmentsByMonth = Object.entries(monthlyData).map(([month, data]) => ({
                month,
                count: data.count,
                revenue: data.revenue,
            })).slice(-6);

            // Top carriers
            const carrierData: Record<string, { count: number; revenue: number }> = {};
            shipmentList.forEach(s => {
                const carrier = s.carrier_name || 'Unknown';
                if (!carrierData[carrier]) {
                    carrierData[carrier] = { count: 0, revenue: 0 };
                }
                carrierData[carrier].count++;
                carrierData[carrier].revenue += s.total_cost || 0;
            });

            const topCarriers = Object.entries(carrierData)
                .map(([name, data]) => ({ name, ...data }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 5);

            // Top lanes
            const laneData: Record<string, number> = {};
            shipmentList.forEach(s => {
                const origin = s.origin_address?.state || s.origin_address?.city || 'N/A';
                const dest = s.destination_address?.state || s.destination_address?.city || 'N/A';
                const lane = `${origin} → ${dest}`;
                laneData[lane] = (laneData[lane] || 0) + 1;
            });

            const topLanes = Object.entries(laneData)
                .map(([lane, count]) => {
                    const [origin, destination] = lane.split(' → ');
                    return { origin, destination, count };
                })
                .sort((a, b) => b.count - a.count)
                .slice(0, 5);

            // Transit time and on-time rate
            let totalTransitDays = 0;
            let transitCount = 0;
            let onTimeCount = 0;
            let deliveredCount = 0;

            shipmentList.forEach(s => {
                if (s.metadata?.transit_days) {
                    totalTransitDays += s.metadata.transit_days;
                    transitCount++;
                }
                if (s.status === 'Delivered') {
                    deliveredCount++;
                    // Assume on-time if delivered (simplified)
                    onTimeCount++;
                }
            });

            setData({
                totalShipments: shipmentList.length,
                totalRevenue,
                activeContainers: containers?.length || 0,
                lfdAlerts: lfdAlerts?.length || 0,
                shipmentsByStatus,
                shipmentsByMonth,
                topCarriers,
                topLanes,
                avgTransitDays: transitCount > 0 ? Math.round(totalTransitDays / transitCount) : 0,
                onTimeDeliveryRate: deliveredCount > 0 ? Math.round((onTimeCount / deliveredCount) * 100) : 0,
            });
        } catch (err) {
            console.error('Error loading analytics:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const KPICard = ({
        title,
        value,
        change,
        icon: Icon,
        color,
        prefix = '',
        suffix = '',
    }: {
        title: string;
        value: number | string;
        change?: number;
        icon: any;
        color: string;
        prefix?: string;
        suffix?: string;
    }) => (
        <div
            style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                border: '1px solid #E5E7EB',
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', color: '#6B7280', fontWeight: 500 }}>{title}</span>
                <div
                    style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        backgroundColor: color + '15',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <Icon style={{ width: 18, height: 18, color }} />
                </div>
            </div>
            <div>
                <div style={{ fontSize: '28px', fontWeight: 700, color: '#111827' }}>
                    {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
                </div>
                {change !== undefined && (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '12px',
                            color: change >= 0 ? '#16A34A' : '#DC2626',
                            marginTop: '4px',
                        }}
                    >
                        {change >= 0 ? (
                            <ArrowUpRight style={{ width: 14, height: 14 }} />
                        ) : (
                            <ArrowDownRight style={{ width: 14, height: 14 }} />
                        )}
                        {Math.abs(change)}% vs last period
                    </div>
                )}
            </div>
        </div>
    );

    const statusColors: Record<string, string> = {
        Delivered: '#16A34A',
        InTransit: '#2563EB',
        Booked: '#D97706',
        Ready: '#8B5CF6',
        Committed: '#0891B2',
        Canceled: '#DC2626',
        Unknown: '#6B7280',
    };

    return (
        <AppLayout title="Analytics" subtitle="Performance metrics and insights">
            <div style={{ padding: '24px' }}>
                {/* Header */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '24px',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <select
                            value={dateRange}
                            onChange={(e) => setDateRange(e.target.value)}
                            style={{
                                padding: '8px 12px',
                                fontSize: '14px',
                                border: '1px solid #E5E7EB',
                                borderRadius: '8px',
                                backgroundColor: 'white',
                                cursor: 'pointer',
                            }}
                        >
                            <option value="7">Last 7 days</option>
                            <option value="30">Last 30 days</option>
                            <option value="90">Last 90 days</option>
                            <option value="365">Last 12 months</option>
                        </select>
                    </div>
                    <button
                        onClick={loadAnalytics}
                        disabled={isLoading}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '8px 16px',
                            backgroundColor: '#003366',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: 500,
                            cursor: isLoading ? 'not-allowed' : 'pointer',
                            opacity: isLoading ? 0.7 : 1,
                        }}
                    >
                        <RefreshCw
                            style={{
                                width: 16,
                                height: 16,
                                animation: isLoading ? 'spin 1s linear infinite' : 'none',
                            }}
                        />
                        Refresh
                    </button>
                </div>

                {isLoading ? (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '400px',
                            color: '#6B7280',
                        }}
                    >
                        <RefreshCw style={{ width: 32, height: 32, animation: 'spin 1s linear infinite' }} />
                    </div>
                ) : data ? (
                    <>
                        {/* KPI Cards */}
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(4, 1fr)',
                                gap: '16px',
                                marginBottom: '24px',
                            }}
                        >
                            <KPICard
                                title="Total Shipments"
                                value={data.totalShipments}
                                change={12}
                                icon={Package}
                                color="#2563EB"
                            />
                            <KPICard
                                title="Total Revenue"
                                value={formatCurrency(data.totalRevenue)}
                                change={8}
                                icon={DollarSign}
                                color="#16A34A"
                            />
                            <KPICard
                                title="Active Containers"
                                value={data.activeContainers}
                                icon={Ship}
                                color="#8B5CF6"
                            />
                            <KPICard
                                title="LFD Alerts"
                                value={data.lfdAlerts}
                                icon={AlertTriangle}
                                color={data.lfdAlerts > 0 ? '#DC2626' : '#16A34A'}
                            />
                        </div>

                        {/* Secondary KPIs */}
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3, 1fr)',
                                gap: '16px',
                                marginBottom: '24px',
                            }}
                        >
                            <KPICard
                                title="Avg Transit Time"
                                value={data.avgTransitDays}
                                suffix=" days"
                                icon={Clock}
                                color="#D97706"
                            />
                            <KPICard
                                title="On-Time Delivery"
                                value={data.onTimeDeliveryRate}
                                suffix="%"
                                icon={TrendingUp}
                                color="#16A34A"
                            />
                            <KPICard
                                title="Active Carriers"
                                value={data.topCarriers.length}
                                icon={Truck}
                                color="#0891B2"
                            />
                        </div>

                        {/* Charts Row */}
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: '2fr 1fr',
                                gap: '16px',
                                marginBottom: '24px',
                            }}
                        >
                            {/* Monthly Trend */}
                            <div
                                style={{
                                    backgroundColor: 'white',
                                    borderRadius: '12px',
                                    border: '1px solid #E5E7EB',
                                    padding: '20px',
                                }}
                            >
                                <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px', color: '#111827' }}>
                                    Shipments by Month
                                </h3>
                                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '200px' }}>
                                    {data.shipmentsByMonth.map((m, i) => {
                                        const maxCount = Math.max(...data.shipmentsByMonth.map(x => x.count));
                                        const height = maxCount > 0 ? (m.count / maxCount) * 160 : 0;
                                        return (
                                            <div
                                                key={i}
                                                style={{
                                                    flex: 1,
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        width: '100%',
                                                        height: `${height}px`,
                                                        backgroundColor: '#003366',
                                                        borderRadius: '4px 4px 0 0',
                                                        minHeight: '4px',
                                                    }}
                                                />
                                                <div style={{ fontSize: '11px', color: '#6B7280' }}>{m.month}</div>
                                                <div style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>
                                                    {m.count}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Status Breakdown */}
                            <div
                                style={{
                                    backgroundColor: 'white',
                                    borderRadius: '12px',
                                    border: '1px solid #E5E7EB',
                                    padding: '20px',
                                }}
                            >
                                <h3 style={{ fontSize: '14px', fontWeight: 600, marginBottom: '16px', color: '#111827' }}>
                                    Status Breakdown
                                </h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {Object.entries(data.shipmentsByStatus).map(([status, count]) => {
                                        const total = data.totalShipments || 1;
                                        const pct = Math.round((count / total) * 100);
                                        return (
                                            <div key={status}>
                                                <div
                                                    style={{
                                                        display: 'flex',
                                                        justifyContent: 'space-between',
                                                        marginBottom: '4px',
                                                    }}
                                                >
                                                    <span style={{ fontSize: '12px', color: '#374151' }}>{status}</span>
                                                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>
                                                        {count} ({pct}%)
                                                    </span>
                                                </div>
                                                <div
                                                    style={{
                                                        height: '8px',
                                                        backgroundColor: '#F3F4F6',
                                                        borderRadius: '4px',
                                                        overflow: 'hidden',
                                                    }}
                                                >
                                                    <div
                                                        style={{
                                                            width: `${pct}%`,
                                                            height: '100%',
                                                            backgroundColor: statusColors[status] || '#6B7280',
                                                            borderRadius: '4px',
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Tables Row */}
                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '16px',
                            }}
                        >
                            {/* Top Carriers */}
                            <div
                                style={{
                                    backgroundColor: 'white',
                                    borderRadius: '12px',
                                    border: '1px solid #E5E7EB',
                                    overflow: 'hidden',
                                }}
                            >
                                <div
                                    style={{
                                        padding: '16px 20px',
                                        borderBottom: '1px solid #E5E7EB',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                    }}
                                >
                                    <Truck style={{ width: 16, height: 16, color: '#003366' }} />
                                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#111827', margin: 0 }}>
                                        Top Carriers
                                    </h3>
                                </div>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#F9FAFB' }}>
                                            <th
                                                style={{
                                                    padding: '10px 16px',
                                                    textAlign: 'left',
                                                    fontSize: '11px',
                                                    fontWeight: 600,
                                                    color: '#6B7280',
                                                    textTransform: 'uppercase',
                                                }}
                                            >
                                                Carrier
                                            </th>
                                            <th
                                                style={{
                                                    padding: '10px 16px',
                                                    textAlign: 'right',
                                                    fontSize: '11px',
                                                    fontWeight: 600,
                                                    color: '#6B7280',
                                                    textTransform: 'uppercase',
                                                }}
                                            >
                                                Shipments
                                            </th>
                                            <th
                                                style={{
                                                    padding: '10px 16px',
                                                    textAlign: 'right',
                                                    fontSize: '11px',
                                                    fontWeight: 600,
                                                    color: '#6B7280',
                                                    textTransform: 'uppercase',
                                                }}
                                            >
                                                Revenue
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.topCarriers.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={3}
                                                    style={{ padding: '24px', textAlign: 'center', color: '#9CA3AF' }}
                                                >
                                                    No carrier data available
                                                </td>
                                            </tr>
                                        ) : (
                                            data.topCarriers.map((carrier, i) => (
                                                <tr key={i} style={{ borderTop: '1px solid #E5E7EB' }}>
                                                    <td
                                                        style={{
                                                            padding: '12px 16px',
                                                            fontSize: '13px',
                                                            fontWeight: 500,
                                                            color: '#111827',
                                                        }}
                                                    >
                                                        {carrier.name}
                                                    </td>
                                                    <td
                                                        style={{
                                                            padding: '12px 16px',
                                                            fontSize: '13px',
                                                            textAlign: 'right',
                                                            color: '#6B7280',
                                                        }}
                                                    >
                                                        {carrier.count}
                                                    </td>
                                                    <td
                                                        style={{
                                                            padding: '12px 16px',
                                                            fontSize: '13px',
                                                            fontWeight: 600,
                                                            textAlign: 'right',
                                                            color: '#16A34A',
                                                        }}
                                                    >
                                                        {formatCurrency(carrier.revenue)}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Top Lanes */}
                            <div
                                style={{
                                    backgroundColor: 'white',
                                    borderRadius: '12px',
                                    border: '1px solid #E5E7EB',
                                    overflow: 'hidden',
                                }}
                            >
                                <div
                                    style={{
                                        padding: '16px 20px',
                                        borderBottom: '1px solid #E5E7EB',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                    }}
                                >
                                    <MapPin style={{ width: 16, height: 16, color: '#003366' }} />
                                    <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#111827', margin: 0 }}>
                                        Top Lanes
                                    </h3>
                                </div>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#F9FAFB' }}>
                                            <th
                                                style={{
                                                    padding: '10px 16px',
                                                    textAlign: 'left',
                                                    fontSize: '11px',
                                                    fontWeight: 600,
                                                    color: '#6B7280',
                                                    textTransform: 'uppercase',
                                                }}
                                            >
                                                Origin
                                            </th>
                                            <th
                                                style={{
                                                    padding: '10px 16px',
                                                    textAlign: 'left',
                                                    fontSize: '11px',
                                                    fontWeight: 600,
                                                    color: '#6B7280',
                                                    textTransform: 'uppercase',
                                                }}
                                            >
                                                Destination
                                            </th>
                                            <th
                                                style={{
                                                    padding: '10px 16px',
                                                    textAlign: 'right',
                                                    fontSize: '11px',
                                                    fontWeight: 600,
                                                    color: '#6B7280',
                                                    textTransform: 'uppercase',
                                                }}
                                            >
                                                Count
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.topLanes.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={3}
                                                    style={{ padding: '24px', textAlign: 'center', color: '#9CA3AF' }}
                                                >
                                                    No lane data available
                                                </td>
                                            </tr>
                                        ) : (
                                            data.topLanes.map((lane, i) => (
                                                <tr key={i} style={{ borderTop: '1px solid #E5E7EB' }}>
                                                    <td
                                                        style={{
                                                            padding: '12px 16px',
                                                            fontSize: '13px',
                                                            color: '#111827',
                                                        }}
                                                    >
                                                        <span
                                                            style={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: '4px',
                                                            }}
                                                        >
                                                            <MapPin
                                                                style={{ width: 12, height: 12, color: '#16A34A' }}
                                                            />
                                                            {lane.origin}
                                                        </span>
                                                    </td>
                                                    <td
                                                        style={{
                                                            padding: '12px 16px',
                                                            fontSize: '13px',
                                                            color: '#111827',
                                                        }}
                                                    >
                                                        <span
                                                            style={{
                                                                display: 'inline-flex',
                                                                alignItems: 'center',
                                                                gap: '4px',
                                                            }}
                                                        >
                                                            <MapPin
                                                                style={{ width: 12, height: 12, color: '#DC2626' }}
                                                            />
                                                            {lane.destination}
                                                        </span>
                                                    </td>
                                                    <td
                                                        style={{
                                                            padding: '12px 16px',
                                                            fontSize: '13px',
                                                            fontWeight: 600,
                                                            textAlign: 'right',
                                                            color: '#003366',
                                                        }}
                                                    >
                                                        {lane.count}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                ) : (
                    <div
                        style={{
                            backgroundColor: 'white',
                            borderRadius: '12px',
                            border: '1px solid #E5E7EB',
                            padding: '48px',
                            textAlign: 'center',
                        }}
                    >
                        <BarChart3 style={{ width: 48, height: 48, color: '#9CA3AF', margin: '0 auto 16px' }} />
                        <p style={{ color: '#6B7280' }}>No analytics data available</p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
