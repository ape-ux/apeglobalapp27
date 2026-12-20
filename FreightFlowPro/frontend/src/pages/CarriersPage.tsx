import { useState } from 'react';
import {
    Building,
    Search,
    Plus,
    Filter,
    Star,
    Truck,
    MapPin,
    Phone,
    Mail,
    MoreVertical,
    Eye,
    Edit,
    FileText,
    CheckCircle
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

type CarrierStatus = 'all' | 'active' | 'inactive' | 'pending';

interface Carrier {
    id: string;
    name: string;
    mcNumber: string;
    dotNumber: string;
    status: Exclude<CarrierStatus, 'all'>;
    rating: number;
    totalShipments: number;
    onTimeDelivery: number;
    fleetSize: number;
    contact: {
        name: string;
        email: string;
        phone: string;
    };
    location: string;
    insuranceExpiry: string;
    createdAt: string;
}

const mockCarriers: Carrier[] = [
    {
        id: '1',
        name: 'FastFreight Inc.',
        mcNumber: 'MC-123456',
        dotNumber: 'DOT-7891011',
        status: 'active',
        rating: 4.8,
        totalShipments: 1250,
        onTimeDelivery: 96,
        fleetSize: 45,
        contact: {
            name: 'James Wilson',
            email: 'jwilson@fastfreight.com',
            phone: '(555) 111-2222'
        },
        location: 'Los Angeles, CA',
        insuranceExpiry: '2025-12-15',
        createdAt: '2023-06-15T00:00:00Z'
    },
    {
        id: '2',
        name: 'Swift Logistics',
        mcNumber: 'MC-234567',
        dotNumber: 'DOT-1234567',
        status: 'active',
        rating: 4.6,
        totalShipments: 890,
        onTimeDelivery: 94,
        fleetSize: 32,
        contact: {
            name: 'Sarah Miller',
            email: 'smiller@swiftlogistics.com',
            phone: '(555) 222-3333'
        },
        location: 'Chicago, IL',
        insuranceExpiry: '2025-09-20',
        createdAt: '2023-08-20T00:00:00Z'
    },
    {
        id: '3',
        name: 'Mountain Express',
        mcNumber: 'MC-345678',
        dotNumber: 'DOT-2345678',
        status: 'active',
        rating: 4.5,
        totalShipments: 560,
        onTimeDelivery: 92,
        fleetSize: 18,
        contact: {
            name: 'Mike Thompson',
            email: 'mthompson@mountainexpress.com',
            phone: '(555) 333-4444'
        },
        location: 'Denver, CO',
        insuranceExpiry: '2025-11-30',
        createdAt: '2024-01-10T00:00:00Z'
    },
    {
        id: '4',
        name: 'Desert Haulers',
        mcNumber: 'MC-456789',
        dotNumber: 'DOT-3456789',
        status: 'inactive',
        rating: 3.9,
        totalShipments: 320,
        onTimeDelivery: 85,
        fleetSize: 12,
        contact: {
            name: 'Lisa Garcia',
            email: 'lgarcia@deserthaulers.com',
            phone: '(555) 444-5555'
        },
        location: 'Phoenix, AZ',
        insuranceExpiry: '2025-03-15',
        createdAt: '2024-03-05T00:00:00Z'
    },
    {
        id: '5',
        name: 'East Coast Freight',
        mcNumber: 'MC-567890',
        dotNumber: 'DOT-4567890',
        status: 'pending',
        rating: 0,
        totalShipments: 0,
        onTimeDelivery: 0,
        fleetSize: 25,
        contact: {
            name: 'Robert Chen',
            email: 'rchen@eastcoastfreight.com',
            phone: '(555) 555-6666'
        },
        location: 'Boston, MA',
        insuranceExpiry: '2026-01-01',
        createdAt: '2025-01-10T00:00:00Z'
    }
];

const statusTabs: { value: CarrierStatus; label: string }[] = [
    { value: 'all', label: 'All Carriers' },
    { value: 'active', label: 'Active' },
    { value: 'pending', label: 'Pending Approval' },
    { value: 'inactive', label: 'Inactive' }
];

export default function CarriersPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<CarrierStatus>('all');
    const [carriers] = useState<Carrier[]>(mockCarriers);

    const filteredCarriers = carriers.filter((carrier) => {
        const matchesSearch =
            carrier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            carrier.mcNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            carrier.location.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || carrier.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusBadgeVariant = (status: Carrier['status']): 'success' | 'warning' | 'error' => {
        switch (status) {
            case 'active':
                return 'success';
            case 'pending':
                return 'warning';
            case 'inactive':
                return 'error';
        }
    };

    const renderRatingStars = (rating: number) => {
        return (
            <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`h-4 w-4 ${
                            star <= Math.round(rating)
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                        }`}
                    />
                ))}
                <span className="text-sm text-gray-600 ml-1">({rating.toFixed(1)})</span>
            </div>
        );
    };

    const getStatusCount = (status: CarrierStatus) => {
        if (status === 'all') return carriers.length;
        return carriers.filter((c) => c.status === status).length;
    };

    const averageRating = carriers.filter(c => c.rating > 0).reduce((sum, c) => sum + c.rating, 0) /
        carriers.filter(c => c.rating > 0).length;

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Carriers</h1>
                    <p className="text-gray-500 mt-1">Manage your carrier network and partnerships</p>
                </div>
                <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Carrier
                </Button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="Total Carriers"
                    value={carriers.length}
                    change={4.2}
                    changeType="up"
                    icon={Building}
                    iconColor="bg-indigo-50 text-indigo-600"
                />
                <KPICard
                    title="Active Carriers"
                    value={carriers.filter((c) => c.status === 'active').length}
                    change={8.5}
                    changeType="up"
                    icon={CheckCircle}
                    iconColor="bg-green-50 text-green-600"
                />
                <KPICard
                    title="Total Fleet Size"
                    value={carriers.reduce((sum, c) => sum + c.fleetSize, 0)}
                    change={12.1}
                    changeType="up"
                    icon={Truck}
                    iconColor="bg-blue-50 text-blue-600"
                />
                <KPICard
                    title="Avg. Rating"
                    value={averageRating.toFixed(1)}
                    change={2.3}
                    changeType="up"
                    icon={Star}
                    iconColor="bg-yellow-50 text-yellow-600"
                />
            </div>

            {/* Filters and Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search carriers by name, MC#, or location..."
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

            {/* Carriers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCarriers.map((carrier) => (
                    <Card key={carrier.id} className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold text-lg">
                                        {carrier.name.charAt(0)}
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">{carrier.name}</CardTitle>
                                        <p className="text-sm text-gray-500">{carrier.mcNumber}</p>
                                    </div>
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                            <MoreVertical className="h-4 w-4 text-gray-500" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem className="gap-2">
                                            <Eye className="h-4 w-4" />
                                            View Profile
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="gap-2">
                                            <Edit className="h-4 w-4" />
                                            Edit Carrier
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="gap-2">
                                            <FileText className="h-4 w-4" />
                                            View Documents
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <StatusBadge variant={getStatusBadgeVariant(carrier.status)}>
                                {carrier.status}
                            </StatusBadge>

                            {carrier.rating > 0 && renderRatingStars(carrier.rating)}

                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-gray-500">Shipments</p>
                                    <p className="font-semibold">{carrier.totalShipments.toLocaleString()}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500">On-Time</p>
                                    <p className="font-semibold">{carrier.onTimeDelivery}%</p>
                                </div>
                                <div>
                                    <p className="text-gray-500">Fleet Size</p>
                                    <p className="font-semibold">{carrier.fleetSize} trucks</p>
                                </div>
                                <div>
                                    <p className="text-gray-500">DOT#</p>
                                    <p className="font-semibold text-xs">{carrier.dotNumber}</p>
                                </div>
                            </div>

                            <div className="border-t border-gray-100 pt-4 space-y-2">
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <MapPin className="h-4 w-4" />
                                    <span>{carrier.location}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <Mail className="h-4 w-4" />
                                    <span className="truncate">{carrier.contact.email}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                    <Phone className="h-4 w-4" />
                                    <span>{carrier.contact.phone}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {filteredCarriers.length === 0 && (
                <Card>
                    <CardContent className="py-12">
                        <div className="text-center">
                            <Building className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">No carriers found matching your criteria</p>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
