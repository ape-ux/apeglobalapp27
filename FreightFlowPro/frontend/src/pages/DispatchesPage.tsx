import { useState } from 'react';
import {
    Truck,
    Search,
    Plus,
    Filter,
    MapPin,
    Clock,
    User,
    Phone,
    MoreVertical,
    Eye,
    Edit,
    CheckCircle,
    AlertCircle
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

type DispatchStatus = 'all' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';

interface Dispatch {
    id: string;
    dispatchNumber: string;
    shipmentId: string;
    driver: {
        name: string;
        phone: string;
    };
    truck: string;
    status: Exclude<DispatchStatus, 'all'>;
    pickupLocation: string;
    deliveryLocation: string;
    scheduledPickup: string;
    scheduledDelivery: string;
    createdAt: string;
}

const mockDispatches: Dispatch[] = [
    {
        id: '1',
        dispatchNumber: 'DSP-2025-001',
        shipmentId: 'SHP-2025-001',
        driver: { name: 'John Martinez', phone: '(555) 123-4567' },
        truck: 'Truck #T-101',
        status: 'in_progress',
        pickupLocation: 'Los Angeles, CA',
        deliveryLocation: 'New York, NY',
        scheduledPickup: '2025-01-15T08:00:00Z',
        scheduledDelivery: '2025-01-18T17:00:00Z',
        createdAt: '2025-01-14T16:00:00Z'
    },
    {
        id: '2',
        dispatchNumber: 'DSP-2025-002',
        shipmentId: 'SHP-2025-002',
        driver: { name: 'Sarah Johnson', phone: '(555) 234-5678' },
        truck: 'Truck #T-205',
        status: 'completed',
        pickupLocation: 'Chicago, IL',
        deliveryLocation: 'Miami, FL',
        scheduledPickup: '2025-01-12T09:00:00Z',
        scheduledDelivery: '2025-01-14T18:00:00Z',
        createdAt: '2025-01-11T14:00:00Z'
    },
    {
        id: '3',
        dispatchNumber: 'DSP-2025-003',
        shipmentId: 'SHP-2025-003',
        driver: { name: 'Mike Wilson', phone: '(555) 345-6789' },
        truck: 'Truck #T-308',
        status: 'assigned',
        pickupLocation: 'Seattle, WA',
        deliveryLocation: 'Denver, CO',
        scheduledPickup: '2025-01-16T07:00:00Z',
        scheduledDelivery: '2025-01-18T16:00:00Z',
        createdAt: '2025-01-15T10:00:00Z'
    },
    {
        id: '4',
        dispatchNumber: 'DSP-2025-004',
        shipmentId: 'SHP-2025-004',
        driver: { name: 'Emily Davis', phone: '(555) 456-7890' },
        truck: 'Truck #T-412',
        status: 'cancelled',
        pickupLocation: 'Houston, TX',
        deliveryLocation: 'Phoenix, AZ',
        scheduledPickup: '2025-01-15T10:00:00Z',
        scheduledDelivery: '2025-01-17T15:00:00Z',
        createdAt: '2025-01-14T09:00:00Z'
    },
    {
        id: '5',
        dispatchNumber: 'DSP-2025-005',
        shipmentId: 'SHP-2025-005',
        driver: { name: 'Robert Brown', phone: '(555) 567-8901' },
        truck: 'Truck #T-156',
        status: 'in_progress',
        pickupLocation: 'Boston, MA',
        deliveryLocation: 'Atlanta, GA',
        scheduledPickup: '2025-01-14T11:00:00Z',
        scheduledDelivery: '2025-01-16T19:00:00Z',
        createdAt: '2025-01-13T15:00:00Z'
    }
];

const statusTabs: { value: DispatchStatus; label: string }[] = [
    { value: 'all', label: 'All Dispatches' },
    { value: 'assigned', label: 'Assigned' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' }
];

export default function DispatchesPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<DispatchStatus>('all');
    const [dispatches] = useState<Dispatch[]>(mockDispatches);

    const filteredDispatches = dispatches.filter((dispatch) => {
        const matchesSearch =
            dispatch.dispatchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            dispatch.driver.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            dispatch.truck.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || dispatch.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusBadgeVariant = (status: Dispatch['status']): 'success' | 'warning' | 'error' | 'info' => {
        switch (status) {
            case 'completed':
                return 'success';
            case 'in_progress':
                return 'info';
            case 'assigned':
                return 'warning';
            case 'cancelled':
                return 'error';
        }
    };

    const formatDateTime = (dateString: string) => {
        return new Date(dateString).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    };

    const getStatusCount = (status: DispatchStatus) => {
        if (status === 'all') return dispatches.length;
        return dispatches.filter((d) => d.status === status).length;
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Dispatches</h1>
                    <p className="text-gray-500 mt-1">Manage driver assignments and dispatch operations</p>
                </div>
                <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create Dispatch
                </Button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="Total Dispatches"
                    value={dispatches.length}
                    change={6.5}
                    changeType="up"
                    icon={Truck}
                    iconColor="bg-indigo-50 text-indigo-600"
                />
                <KPICard
                    title="In Progress"
                    value={dispatches.filter((d) => d.status === 'in_progress').length}
                    change={10.2}
                    changeType="up"
                    icon={Clock}
                    iconColor="bg-blue-50 text-blue-600"
                />
                <KPICard
                    title="Completed Today"
                    value={dispatches.filter((d) => d.status === 'completed').length}
                    change={15.8}
                    changeType="up"
                    icon={CheckCircle}
                    iconColor="bg-green-50 text-green-600"
                />
                <KPICard
                    title="Issues"
                    value={dispatches.filter((d) => d.status === 'cancelled').length}
                    change={3.2}
                    changeType="down"
                    icon={AlertCircle}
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
                                placeholder="Search dispatches, drivers, trucks..."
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

            {/* Dispatches List */}
            <Card>
                <CardHeader>
                    <CardTitle>Dispatches ({filteredDispatches.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {filteredDispatches.map((dispatch) => (
                        <div
                            key={dispatch.id}
                            className="flex items-center justify-between p-4 border border-gray-100 rounded-lg hover:border-gray-200 hover:shadow-sm transition-all"
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                                    <Truck className="h-6 w-6 text-blue-600" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-gray-900">
                                            {dispatch.dispatchNumber}
                                        </span>
                                        <StatusBadge variant={getStatusBadgeVariant(dispatch.status)}>
                                            {dispatch.status.replace('_', ' ')}
                                        </StatusBadge>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                        <User className="h-3 w-3" />
                                        <span>{dispatch.driver.name}</span>
                                        <span>|</span>
                                        <Phone className="h-3 w-3" />
                                        <span>{dispatch.driver.phone}</span>
                                        <span>|</span>
                                        <span>{dispatch.truck}</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
                                        <MapPin className="h-3 w-3" />
                                        <span>{dispatch.pickupLocation} → {dispatch.deliveryLocation}</span>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                        <span className="flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            Pickup: {formatDateTime(dispatch.scheduledPickup)}
                                        </span>
                                        <span>|</span>
                                        <span>Delivery: {formatDateTime(dispatch.scheduledDelivery)}</span>
                                    </div>
                                </div>
                            </div>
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
                                        Edit Dispatch
                                    </DropdownMenuItem>
                                    <DropdownMenuItem className="gap-2">
                                        <MapPin className="h-4 w-4" />
                                        Track Location
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    ))}

                    {filteredDispatches.length === 0 && (
                        <div className="text-center py-12">
                            <Truck className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">No dispatches found matching your criteria</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
