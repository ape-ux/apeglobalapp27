import { useState } from 'react';
import {
    Package,
    Search,
    Plus,
    Filter,
    MapPin,
    Truck,
    Clock,
    ChevronRight,
    MoreVertical,
    Eye,
    Edit,
    FileText
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import KPICard from '../components/ui/KPICard';
import StatusBadge from '../components/ui/StatusBadge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from '../components/ui/dropdown-menu';

type ShipmentStatus = 'all' | 'in_transit' | 'delivered' | 'pending' | 'delayed';

interface Shipment {
    id: string;
    trackingNumber: string;
    origin: string;
    destination: string;
    status: Exclude<ShipmentStatus, 'all'>;
    carrier: string;
    estimatedDelivery: string;
    weight: string;
    customer: string;
    createdAt: string;
}

const mockShipments: Shipment[] = [
    {
        id: '1',
        trackingNumber: 'SHP-2025-001',
        origin: 'Los Angeles, CA',
        destination: 'New York, NY',
        status: 'in_transit',
        carrier: 'FastFreight Inc.',
        estimatedDelivery: '2025-01-18',
        weight: '2,500 lbs',
        customer: 'Acme Corp',
        createdAt: '2025-01-15T10:00:00Z'
    },
    {
        id: '2',
        trackingNumber: 'SHP-2025-002',
        origin: 'Chicago, IL',
        destination: 'Miami, FL',
        status: 'delivered',
        carrier: 'Swift Logistics',
        estimatedDelivery: '2025-01-14',
        weight: '1,200 lbs',
        customer: 'Global Trade Co',
        createdAt: '2025-01-12T14:30:00Z'
    },
    {
        id: '3',
        trackingNumber: 'SHP-2025-003',
        origin: 'Seattle, WA',
        destination: 'Denver, CO',
        status: 'pending',
        carrier: 'Mountain Express',
        estimatedDelivery: '2025-01-20',
        weight: '800 lbs',
        customer: 'Tech Solutions',
        createdAt: '2025-01-15T09:00:00Z'
    },
    {
        id: '4',
        trackingNumber: 'SHP-2025-004',
        origin: 'Houston, TX',
        destination: 'Phoenix, AZ',
        status: 'delayed',
        carrier: 'Desert Haulers',
        estimatedDelivery: '2025-01-17',
        weight: '3,000 lbs',
        customer: 'Southwest Industries',
        createdAt: '2025-01-13T11:15:00Z'
    },
    {
        id: '5',
        trackingNumber: 'SHP-2025-005',
        origin: 'Boston, MA',
        destination: 'Atlanta, GA',
        status: 'in_transit',
        carrier: 'East Coast Freight',
        estimatedDelivery: '2025-01-19',
        weight: '1,800 lbs',
        customer: 'Southern Retail',
        createdAt: '2025-01-14T16:45:00Z'
    }
];

const statusTabs: { value: ShipmentStatus; label: string }[] = [
    { value: 'all', label: 'All Shipments' },
    { value: 'in_transit', label: 'In Transit' },
    { value: 'pending', label: 'Pending' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'delayed', label: 'Delayed' }
];

export default function ShipmentsPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<ShipmentStatus>('all');
    const [shipments] = useState<Shipment[]>(mockShipments);

    const filteredShipments = shipments.filter((shipment) => {
        const matchesSearch =
            shipment.trackingNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            shipment.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
            shipment.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
            shipment.customer.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || shipment.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusBadgeVariant = (status: Shipment['status']): 'success' | 'warning' | 'error' | 'info' => {
        switch (status) {
            case 'delivered':
                return 'success';
            case 'in_transit':
                return 'info';
            case 'pending':
                return 'warning';
            case 'delayed':
                return 'error';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getStatusCount = (status: ShipmentStatus) => {
        if (status === 'all') return shipments.length;
        return shipments.filter((s) => s.status === status).length;
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Shipments</h1>
                    <p className="text-gray-500 mt-1">Track and manage all your shipments</p>
                </div>
                <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    New Shipment
                </Button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="Total Shipments"
                    value={shipments.length}
                    change={8.2}
                    changeType="up"
                    icon={Package}
                    iconColor="bg-indigo-50 text-indigo-600"
                />
                <KPICard
                    title="In Transit"
                    value={shipments.filter((s) => s.status === 'in_transit').length}
                    change={5.1}
                    changeType="up"
                    icon={Truck}
                    iconColor="bg-blue-50 text-blue-600"
                />
                <KPICard
                    title="Delivered"
                    value={shipments.filter((s) => s.status === 'delivered').length}
                    change={12.3}
                    changeType="up"
                    icon={MapPin}
                    iconColor="bg-green-50 text-green-600"
                />
                <KPICard
                    title="Delayed"
                    value={shipments.filter((s) => s.status === 'delayed').length}
                    change={2.1}
                    changeType="down"
                    icon={Clock}
                    iconColor="bg-red-50 text-red-600"
                />
            </div>

            {/* Filters and Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search shipments..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Button variant="outline" className="gap-2">
                            <Filter className="h-4 w-4" />
                            Filters
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Status Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
                {statusTabs.map((tab) => (
                    <button
                        key={tab.value}
                        onClick={() => setStatusFilter(tab.value)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                            statusFilter === tab.value
                                ? 'bg-primary text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        {tab.label} ({getStatusCount(tab.value)})
                    </button>
                ))}
            </div>

            {/* Shipments List */}
            <Card>
                <CardHeader>
                    <CardTitle>Shipments ({filteredShipments.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {filteredShipments.map((shipment) => (
                        <div
                            key={shipment.id}
                            className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:border-gray-200 hover:shadow-sm transition-all"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center">
                                    <Package className="h-6 w-6 text-indigo-600" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-gray-900">
                                            {shipment.trackingNumber}
                                        </span>
                                        <StatusBadge variant={getStatusBadgeVariant(shipment.status)}>
                                            {shipment.status.replace('_', ' ')}
                                        </StatusBadge>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                        <MapPin className="h-3 w-3" />
                                        <span>{shipment.origin}</span>
                                        <ChevronRight className="h-3 w-3" />
                                        <span>{shipment.destination}</span>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                        <span className="flex items-center gap-1">
                                            <Truck className="h-3 w-3" />
                                            {shipment.carrier}
                                        </span>
                                        <span>|</span>
                                        <span>{shipment.weight}</span>
                                        <span>|</span>
                                        <span>ETA: {formatDate(shipment.estimatedDelivery)}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500">{shipment.customer}</span>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                            <MoreVertical className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem className="gap-2">
                                            <Eye className="h-4 w-4" />
                                            View Details
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="gap-2">
                                            <Edit className="h-4 w-4" />
                                            Edit Shipment
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="gap-2">
                                            <FileText className="h-4 w-4" />
                                            Generate BOL
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    ))}

                    {filteredShipments.length === 0 && (
                        <div className="text-center py-12">
                            <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">No shipments found matching your criteria</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
