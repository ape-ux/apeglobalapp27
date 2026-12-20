import {
    Users,
    Building2,
    DollarSign,
    TrendingUp,
    Activity,
    AlertCircle,
    CheckCircle,
    Clock
} from 'lucide-react';
import KPICard from '../../components/ui/KPICard';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';

interface TenantActivity {
    id: string;
    tenantName: string;
    action: string;
    timestamp: string;
    status: 'success' | 'warning' | 'error';
}

interface SystemHealth {
    service: string;
    status: 'operational' | 'degraded' | 'down';
    uptime: string;
    lastChecked: string;
}

export default function AdminDashboard() {
    // Mock data - will be replaced with API calls
    const recentActivity: TenantActivity[] = [
        {
            id: '1',
            tenantName: 'Acme Logistics',
            action: 'New user registered',
            timestamp: '5 minutes ago',
            status: 'success'
        },
        {
            id: '2',
            tenantName: 'Global Freight Co',
            action: 'Subscription upgraded to Enterprise',
            timestamp: '1 hour ago',
            status: 'success'
        },
        {
            id: '3',
            tenantName: 'Swift Transport',
            action: 'Payment failed',
            timestamp: '2 hours ago',
            status: 'error'
        },
        {
            id: '4',
            tenantName: 'Harbor Shipping',
            action: 'API rate limit warning',
            timestamp: '3 hours ago',
            status: 'warning'
        }
    ];

    const systemHealth: SystemHealth[] = [
        { service: 'API Gateway', status: 'operational', uptime: '99.99%', lastChecked: '1 min ago' },
        { service: 'Database', status: 'operational', uptime: '99.95%', lastChecked: '1 min ago' },
        { service: 'AI Services', status: 'operational', uptime: '99.87%', lastChecked: '2 min ago' },
        { service: 'File Storage', status: 'operational', uptime: '99.99%', lastChecked: '1 min ago' }
    ];

    const getStatusIcon = (status: TenantActivity['status']) => {
        switch (status) {
            case 'success':
                return <CheckCircle className="h-4 w-4 text-green-500" />;
            case 'warning':
                return <AlertCircle className="h-4 w-4 text-amber-500" />;
            case 'error':
                return <AlertCircle className="h-4 w-4 text-red-500" />;
        }
    };

    const getHealthStatusColor = (status: SystemHealth['status']) => {
        switch (status) {
            case 'operational':
                return 'bg-green-100 text-green-800';
            case 'degraded':
                return 'bg-amber-100 text-amber-800';
            case 'down':
                return 'bg-red-100 text-red-800';
        }
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-gray-500 mt-1">Platform-wide overview and system health</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="Total Tenants"
                    value={42}
                    change={8.3}
                    changeType="up"
                    icon={Building2}
                    iconColor="bg-indigo-50 text-indigo-600"
                />
                <KPICard
                    title="Total Users"
                    value={847}
                    change={12.1}
                    changeType="up"
                    icon={Users}
                    iconColor="bg-emerald-50 text-emerald-600"
                />
                <KPICard
                    title="Monthly Revenue"
                    value="$284.5K"
                    change={18.7}
                    changeType="up"
                    icon={DollarSign}
                    iconColor="bg-primary/10 text-primary"
                />
                <KPICard
                    title="Growth Rate"
                    value="23.4%"
                    change={4.2}
                    changeType="up"
                    icon={TrendingUp}
                    iconColor="bg-amber-50 text-amber-600"
                />
            </div>

            {/* Tenant Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Plan Distribution</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                                <span className="text-sm text-gray-600">Starter</span>
                            </div>
                            <span className="font-semibold">18 tenants</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                <span className="text-sm text-gray-600">Professional</span>
                            </div>
                            <span className="font-semibold">16 tenants</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                                <span className="text-sm text-gray-600">Enterprise</span>
                            </div>
                            <span className="font-semibold">8 tenants</span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Tenant Status</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                <span className="text-sm text-gray-600">Active</span>
                            </div>
                            <span className="font-semibold">38 tenants</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                                <span className="text-sm text-gray-600">Inactive</span>
                            </div>
                            <span className="font-semibold">3 tenants</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                <span className="text-sm text-gray-600">Suspended</span>
                            </div>
                            <span className="font-semibold">1 tenant</span>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">User Roles</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                <span className="text-sm text-gray-600">Super Admins</span>
                            </div>
                            <span className="font-semibold">3 users</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                <span className="text-sm text-gray-600">Tenant Admins</span>
                            </div>
                            <span className="font-semibold">84 users</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                                <span className="text-sm text-gray-600">Regular Users</span>
                            </div>
                            <span className="font-semibold">760 users</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Two Column Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Activity */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Activity className="h-5 w-5 text-gray-500" />
                            <CardTitle>Recent Activity</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {recentActivity.map((activity) => (
                            <div
                                key={activity.id}
                                className="flex items-start gap-3 p-3 border border-gray-100 rounded-lg"
                            >
                                {getStatusIcon(activity.status)}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900">
                                        {activity.tenantName}
                                    </p>
                                    <p className="text-sm text-gray-500">{activity.action}</p>
                                </div>
                                <div className="flex items-center gap-1 text-xs text-gray-400">
                                    <Clock className="h-3 w-3" />
                                    <span>{activity.timestamp}</span>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* System Health */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Activity className="h-5 w-5 text-gray-500" />
                            <CardTitle>System Health</CardTitle>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {systemHealth.map((service) => (
                            <div
                                key={service.service}
                                className="flex items-center justify-between p-3 border border-gray-100 rounded-lg"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                                    <span className="font-medium text-gray-900">{service.service}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-sm text-gray-500">
                                        Uptime: {service.uptime}
                                    </span>
                                    <span className={`text-xs px-2 py-1 rounded-full ${getHealthStatusColor(service.status)}`}>
                                        {service.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
