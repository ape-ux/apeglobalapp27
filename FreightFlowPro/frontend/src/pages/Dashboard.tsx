import {
    Package,
    FileText,
    DollarSign,
    Timer,
    Plus,
    Truck,
    MapPin,
    BarChart3,
    Container,
    Clock,
    ArrowRight
} from 'lucide-react';
import KPICard from '../components/ui/KPICard';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import StatusBadge from '../components/ui/StatusBadge';
import { Button } from '../components/ui/button';

export default function Dashboard() {
    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-500 mt-1">Welcome back! Here's what's happening today.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="Active Shipments"
                    value={24}
                    change={12.5}
                    changeType="up"
                    icon={Package}
                    iconColor="bg-indigo-50 text-indigo-600"
                />
                <KPICard
                    title="Pending Quotes"
                    value={18}
                    change={8.2}
                    changeType="up"
                    icon={FileText}
                    iconColor="bg-emerald-50 text-emerald-600"
                />
                <KPICard
                    title="Monthly Revenue"
                    value="$127.5K"
                    change={15.3}
                    changeType="up"
                    icon={DollarSign}
                    iconColor="bg-primary/10 text-primary"
                />
                <KPICard
                    title="Avg. Transit Time"
                    value="2.4 days"
                    change={5.1}
                    changeType="down"
                    icon={Timer}
                    iconColor="bg-amber-50 text-amber-600"
                />
            </div>

            {/* Quick Actions */}
            <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Button
                        variant="outline"
                        className="h-24 flex-col gap-2 hover:border-primary hover:text-primary transition-colors"
                    >
                        <Plus className="h-6 w-6" />
                        <span className="font-medium">New Quote</span>
                    </Button>
                    <Button
                        variant="outline"
                        className="h-24 flex-col gap-2 hover:border-primary hover:text-primary transition-colors"
                    >
                        <Truck className="h-6 w-6" />
                        <span className="font-medium">Create Dispatch</span>
                    </Button>
                    <Button
                        variant="outline"
                        className="h-24 flex-col gap-2 hover:border-primary hover:text-primary transition-colors"
                    >
                        <MapPin className="h-6 w-6" />
                        <span className="font-medium">Track Shipment</span>
                    </Button>
                    <Button
                        variant="outline"
                        className="h-24 flex-col gap-2 hover:border-primary hover:text-primary transition-colors"
                    >
                        <BarChart3 className="h-6 w-6" />
                        <span className="font-medium">View Reports</span>
                    </Button>
                </div>
            </div>

            {/* Two Column Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Active Shipments */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div className="flex items-center gap-2">
                            <CardTitle>Active Shipments</CardTitle>
                            <span className="bg-indigo-100 text-indigo-700 text-xs font-semibold px-2 py-1 rounded-full">
                                24
                            </span>
                        </div>
                        <Button variant="link" className="text-primary">
                            View All
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {[
                            {
                                container: 'TCLU1234567',
                                status: 'in-transit' as const,
                                origin: 'Port of LA',
                                destination: 'Chicago, IL',
                                eta: '2 hours',
                            },
                            {
                                container: 'MSCU9876543',
                                status: 'at-pickup' as const,
                                origin: 'Oakland Port',
                                destination: 'Phoenix, AZ',
                                eta: '4 hours',
                            },
                            {
                                container: 'HLCU5551234',
                                status: 'delivered' as const,
                                origin: 'Long Beach',
                                destination: 'Las Vegas, NV',
                                eta: 'Completed',
                            },
                        ].map((shipment) => (
                            <div
                                key={shipment.container}
                                className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:border-gray-200 transition-colors"
                            >
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Container className="h-4 w-4 text-gray-400" />
                                        <span className="font-medium text-gray-900">{shipment.container}</span>
                                        <StatusBadge variant={shipment.status}>
                                            {shipment.status.replace('-', ' ')}
                                        </StatusBadge>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-600">
                                        <MapPin className="h-4 w-4" />
                                        <span>{shipment.origin}</span>
                                        <ArrowRight className="h-4 w-4" />
                                        <span>{shipment.destination}</span>
                                    </div>
                                    <div className="flex items-center gap-1 mt-1 text-sm text-gray-500">
                                        <Clock className="h-4 w-4" />
                                        <span>ETA: {shipment.eta}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>

                {/* Recent Quotes */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>Recent Quotes</CardTitle>
                        <Button variant="link" className="text-primary">
                            View All
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {[
                            {
                                number: 'Q-2025-0142',
                                status: 'pending' as const,
                                customer: 'Acme Logistics',
                                route: 'LA → Chicago',
                                price: '$2,450',
                                time: '2 hours ago',
                            },
                            {
                                number: 'Q-2025-0141',
                                status: 'accepted' as const,
                                customer: 'Global Freight Co',
                                route: 'Oakland → Phoenix',
                                price: '$1,890',
                                time: '5 hours ago',
                            },
                            {
                                number: 'Q-2025-0140',
                                status: 'expired' as const,
                                customer: 'Swift Transport',
                                route: 'Long Beach → Vegas',
                                price: '$1,250',
                                time: '1 day ago',
                            },
                        ].map((quote) => (
                            <div
                                key={quote.number}
                                className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:border-gray-200 transition-colors"
                            >
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="font-medium text-gray-900">{quote.number}</span>
                                        <StatusBadge variant={quote.status}>
                                            {quote.status}
                                        </StatusBadge>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-1">{quote.customer}</p>
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <MapPin className="h-4 w-4" />
                                        <span>{quote.route}</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-lg font-bold text-primary">{quote.price}</p>
                                    <p className="text-xs text-gray-500">{quote.time}</p>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
