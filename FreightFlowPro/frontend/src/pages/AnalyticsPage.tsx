import {
    BarChart3,
    TrendingUp,
    TrendingDown,
    DollarSign,
    Package,
    Truck,
    Users,
    Clock,
    ArrowUpRight,
    ArrowDownRight,
    Calendar
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import KPICard from '../components/ui/KPICard';

interface MetricData {
    label: string;
    value: number;
    change: number;
    changeType: 'up' | 'down';
}

interface ChartData {
    month: string;
    revenue: number;
    shipments: number;
}

const monthlyData: ChartData[] = [
    { month: 'Aug', revenue: 185000, shipments: 145 },
    { month: 'Sep', revenue: 210000, shipments: 168 },
    { month: 'Oct', revenue: 195000, shipments: 152 },
    { month: 'Nov', revenue: 248000, shipments: 189 },
    { month: 'Dec', revenue: 278000, shipments: 215 },
    { month: 'Jan', revenue: 312000, shipments: 243 }
];

const topCarriers: MetricData[] = [
    { label: 'FastFreight Inc.', value: 89500, change: 12.5, changeType: 'up' },
    { label: 'Swift Logistics', value: 67200, change: 8.3, changeType: 'up' },
    { label: 'Mountain Express', value: 45800, change: -2.1, changeType: 'down' },
    { label: 'East Coast Freight', value: 38400, change: 15.7, changeType: 'up' },
    { label: 'Desert Haulers', value: 28100, change: 5.2, changeType: 'up' }
];

const topCustomers: MetricData[] = [
    { label: 'Acme Corporation', value: 145200, change: 18.4, changeType: 'up' },
    { label: 'Global Trade Inc.', value: 98700, change: 12.1, changeType: 'up' },
    { label: 'Tech Solutions Ltd.', value: 76500, change: 6.8, changeType: 'up' },
    { label: 'Southern Manufacturing', value: 54300, change: -4.2, changeType: 'down' },
    { label: 'Pacific Imports', value: 42100, change: 22.5, changeType: 'up' }
];

const deliveryMetrics = [
    { label: 'On-Time Delivery', value: '94.5%', trend: '+2.3%', positive: true },
    { label: 'Average Transit Time', value: '3.2 days', trend: '-0.4 days', positive: true },
    { label: 'Damage Rate', value: '0.8%', trend: '-0.2%', positive: true },
    { label: 'Customer Satisfaction', value: '4.7/5', trend: '+0.2', positive: true }
];

export default function AnalyticsPage() {
    const maxRevenue = Math.max(...monthlyData.map((d) => d.revenue));

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
                    <p className="text-gray-500 mt-1">Track performance metrics and business insights</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="gap-2">
                        <Calendar className="h-4 w-4" />
                        Last 6 Months
                    </Button>
                    <Button className="gap-2">
                        <BarChart3 className="h-4 w-4" />
                        Export Report
                    </Button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="Total Revenue"
                    value="$1.43M"
                    change={18.2}
                    changeType="up"
                    icon={DollarSign}
                    iconColor="bg-primary/10 text-primary"
                />
                <KPICard
                    title="Total Shipments"
                    value="1,112"
                    change={15.8}
                    changeType="up"
                    icon={Package}
                    iconColor="bg-indigo-50 text-indigo-600"
                />
                <KPICard
                    title="Active Carriers"
                    value={42}
                    change={8.5}
                    changeType="up"
                    icon={Truck}
                    iconColor="bg-blue-50 text-blue-600"
                />
                <KPICard
                    title="Active Customers"
                    value={156}
                    change={12.3}
                    changeType="up"
                    icon={Users}
                    iconColor="bg-green-50 text-green-600"
                />
            </div>

            {/* Revenue Chart */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5 text-primary" />
                            Revenue Trend
                        </CardTitle>
                        <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-primary"></div>
                                <span className="text-gray-600">Revenue</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-indigo-300"></div>
                                <span className="text-gray-600">Shipments</span>
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="h-64 flex items-end gap-4">
                        {monthlyData.map((data) => (
                            <div key={data.month} className="flex-1 flex flex-col items-center gap-2">
                                <div className="w-full flex gap-1 justify-center items-end h-48">
                                    <div
                                        className="w-8 bg-primary rounded-t transition-all hover:bg-primary/80"
                                        style={{ height: `${(data.revenue / maxRevenue) * 100}%` }}
                                        title={`Revenue: ${formatCurrency(data.revenue)}`}
                                    ></div>
                                    <div
                                        className="w-8 bg-indigo-300 rounded-t transition-all hover:bg-indigo-400"
                                        style={{ height: `${(data.shipments / 300) * 100}%` }}
                                        title={`Shipments: ${data.shipments}`}
                                    ></div>
                                </div>
                                <span className="text-sm text-gray-500">{data.month}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Top Carriers */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Truck className="h-5 w-5 text-blue-600" />
                            Top Carriers by Revenue
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {topCarriers.map((carrier, index) => (
                            <div
                                key={carrier.label}
                                className="flex items-center justify-between p-3 border border-gray-100 rounded-lg"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded text-sm font-medium">
                                        {index + 1}
                                    </span>
                                    <span className="font-medium text-gray-900">{carrier.label}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-semibold">{formatCurrency(carrier.value)}</span>
                                    <span
                                        className={`flex items-center gap-1 text-sm ${
                                            carrier.changeType === 'up' ? 'text-green-600' : 'text-red-600'
                                        }`}
                                    >
                                        {carrier.changeType === 'up' ? (
                                            <ArrowUpRight className="h-4 w-4" />
                                        ) : (
                                            <ArrowDownRight className="h-4 w-4" />
                                        )}
                                        {Math.abs(carrier.change)}%
                                    </span>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Top Customers */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-green-600" />
                            Top Customers by Revenue
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {topCustomers.map((customer, index) => (
                            <div
                                key={customer.label}
                                className="flex items-center justify-between p-3 border border-gray-100 rounded-lg"
                            >
                                <div className="flex items-center gap-3">
                                    <span className="w-6 h-6 flex items-center justify-center bg-gray-100 rounded text-sm font-medium">
                                        {index + 1}
                                    </span>
                                    <span className="font-medium text-gray-900">{customer.label}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-semibold">{formatCurrency(customer.value)}</span>
                                    <span
                                        className={`flex items-center gap-1 text-sm ${
                                            customer.changeType === 'up' ? 'text-green-600' : 'text-red-600'
                                        }`}
                                    >
                                        {customer.changeType === 'up' ? (
                                            <ArrowUpRight className="h-4 w-4" />
                                        ) : (
                                            <ArrowDownRight className="h-4 w-4" />
                                        )}
                                        {Math.abs(customer.change)}%
                                    </span>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            {/* Delivery Performance Metrics */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Clock className="h-5 w-5 text-amber-600" />
                        Delivery Performance
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {deliveryMetrics.map((metric) => (
                            <div
                                key={metric.label}
                                className="p-4 bg-gray-50 rounded-lg text-center"
                            >
                                <p className="text-sm text-gray-500 mb-1">{metric.label}</p>
                                <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                                <p
                                    className={`text-sm mt-1 flex items-center justify-center gap-1 ${
                                        metric.positive ? 'text-green-600' : 'text-red-600'
                                    }`}
                                >
                                    {metric.positive ? (
                                        <TrendingUp className="h-4 w-4" />
                                    ) : (
                                        <TrendingDown className="h-4 w-4" />
                                    )}
                                    {metric.trend}
                                </p>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Monthly Comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center">
                            <p className="text-sm text-gray-500">This Month Revenue</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">$312,000</p>
                            <p className="text-sm text-green-600 flex items-center justify-center gap-1 mt-2">
                                <TrendingUp className="h-4 w-4" />
                                +12.2% vs last month
                            </p>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center">
                            <p className="text-sm text-gray-500">This Month Shipments</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">243</p>
                            <p className="text-sm text-green-600 flex items-center justify-center gap-1 mt-2">
                                <TrendingUp className="h-4 w-4" />
                                +13.0% vs last month
                            </p>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-center">
                            <p className="text-sm text-gray-500">Avg. Revenue per Shipment</p>
                            <p className="text-3xl font-bold text-gray-900 mt-2">$1,284</p>
                            <p className="text-sm text-red-600 flex items-center justify-center gap-1 mt-2">
                                <TrendingDown className="h-4 w-4" />
                                -0.7% vs last month
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
