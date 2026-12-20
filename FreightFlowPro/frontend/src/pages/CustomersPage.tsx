import { useState } from 'react';
import {
    Users,
    Search,
    Plus,
    Filter,
    Building2,
    Mail,
    MapPin,
    DollarSign,
    Package,
    MoreVertical,
    Eye,
    Edit,
    FileText,
    TrendingUp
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

type CustomerStatus = 'all' | 'active' | 'inactive' | 'prospect';

interface Customer {
    id: string;
    name: string;
    company: string;
    status: Exclude<CustomerStatus, 'all'>;
    email: string;
    phone: string;
    location: string;
    totalShipments: number;
    totalRevenue: number;
    lastOrderDate: string;
    createdAt: string;
}

const mockCustomers: Customer[] = [
    {
        id: '1',
        name: 'John Anderson',
        company: 'Acme Corporation',
        status: 'active',
        email: 'john.anderson@acme.com',
        phone: '(555) 123-4567',
        location: 'New York, NY',
        totalShipments: 156,
        totalRevenue: 245000,
        lastOrderDate: '2025-01-14T00:00:00Z',
        createdAt: '2023-03-15T00:00:00Z'
    },
    {
        id: '2',
        name: 'Sarah Martinez',
        company: 'Global Trade Inc.',
        status: 'active',
        email: 'sarah.m@globaltrade.com',
        phone: '(555) 234-5678',
        location: 'Los Angeles, CA',
        totalShipments: 89,
        totalRevenue: 178500,
        lastOrderDate: '2025-01-15T00:00:00Z',
        createdAt: '2023-06-20T00:00:00Z'
    },
    {
        id: '3',
        name: 'Michael Chen',
        company: 'Tech Solutions Ltd.',
        status: 'active',
        email: 'mchen@techsolutions.com',
        phone: '(555) 345-6789',
        location: 'San Francisco, CA',
        totalShipments: 67,
        totalRevenue: 134000,
        lastOrderDate: '2025-01-10T00:00:00Z',
        createdAt: '2023-09-10T00:00:00Z'
    },
    {
        id: '4',
        name: 'Emily Watson',
        company: 'Retail Plus',
        status: 'inactive',
        email: 'ewatson@retailplus.com',
        phone: '(555) 456-7890',
        location: 'Chicago, IL',
        totalShipments: 23,
        totalRevenue: 45600,
        lastOrderDate: '2024-08-20T00:00:00Z',
        createdAt: '2024-01-05T00:00:00Z'
    },
    {
        id: '5',
        name: 'David Kim',
        company: 'Pacific Imports',
        status: 'prospect',
        email: 'dkim@pacificimports.com',
        phone: '(555) 567-8901',
        location: 'Seattle, WA',
        totalShipments: 0,
        totalRevenue: 0,
        lastOrderDate: '',
        createdAt: '2025-01-10T00:00:00Z'
    },
    {
        id: '6',
        name: 'Lisa Thompson',
        company: 'Southern Manufacturing',
        status: 'active',
        email: 'lthompson@southmfg.com',
        phone: '(555) 678-9012',
        location: 'Atlanta, GA',
        totalShipments: 112,
        totalRevenue: 198000,
        lastOrderDate: '2025-01-13T00:00:00Z',
        createdAt: '2023-04-18T00:00:00Z'
    }
];

const statusTabs: { value: CustomerStatus; label: string }[] = [
    { value: 'all', label: 'All Customers' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'prospect', label: 'Prospects' }
];

export default function CustomersPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<CustomerStatus>('all');
    const [customers] = useState<Customer[]>(mockCustomers);

    const filteredCustomers = customers.filter((customer) => {
        const matchesSearch =
            customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || customer.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusBadgeVariant = (status: Customer['status']): 'success' | 'warning' | 'error' => {
        switch (status) {
            case 'active':
                return 'success';
            case 'prospect':
                return 'warning';
            case 'inactive':
                return 'error';
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getStatusCount = (status: CustomerStatus) => {
        if (status === 'all') return customers.length;
        return customers.filter((c) => c.status === status).length;
    };

    const totalRevenue = customers.reduce((sum, c) => sum + c.totalRevenue, 0);
    const totalShipments = customers.reduce((sum, c) => sum + c.totalShipments, 0);

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
                    <p className="text-gray-500 mt-1">Manage your customer relationships and accounts</p>
                </div>
                <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Customer
                </Button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="Total Customers"
                    value={customers.length}
                    change={5.8}
                    changeType="up"
                    icon={Users}
                    iconColor="bg-indigo-50 text-indigo-600"
                />
                <KPICard
                    title="Active Customers"
                    value={customers.filter((c) => c.status === 'active').length}
                    change={8.2}
                    changeType="up"
                    icon={Building2}
                    iconColor="bg-green-50 text-green-600"
                />
                <KPICard
                    title="Total Revenue"
                    value={formatCurrency(totalRevenue)}
                    change={15.3}
                    changeType="up"
                    icon={DollarSign}
                    iconColor="bg-primary/10 text-primary"
                />
                <KPICard
                    title="Total Shipments"
                    value={totalShipments}
                    change={10.5}
                    changeType="up"
                    icon={Package}
                    iconColor="bg-blue-50 text-blue-600"
                />
            </div>

            {/* Filters and Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search by name, company, or email..."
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

            {/* Customers Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Customers ({filteredCustomers.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Customer
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Contact
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Status
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Shipments
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Revenue
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Last Order
                                    </th>
                                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredCustomers.map((customer) => (
                                    <tr
                                        key={customer.id}
                                        className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                                    >
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-medium">
                                                    {customer.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">{customer.name}</p>
                                                    <div className="flex items-center gap-1 text-sm text-gray-500">
                                                        <Building2 className="h-3 w-3" />
                                                        <span>{customer.company}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="space-y-1">
                                                <div className="flex items-center gap-1 text-sm text-gray-600">
                                                    <Mail className="h-3 w-3" />
                                                    <span>{customer.email}</span>
                                                </div>
                                                <div className="flex items-center gap-1 text-sm text-gray-500">
                                                    <MapPin className="h-3 w-3" />
                                                    <span>{customer.location}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <StatusBadge variant={getStatusBadgeVariant(customer.status)}>
                                                {customer.status}
                                            </StatusBadge>
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-1 text-sm">
                                                <Package className="h-4 w-4 text-gray-400" />
                                                <span className="font-medium">{customer.totalShipments}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-1 text-sm">
                                                <TrendingUp className="h-4 w-4 text-green-500" />
                                                <span className="font-medium text-green-600">
                                                    {formatCurrency(customer.totalRevenue)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-sm text-gray-600">
                                            {formatDate(customer.lastOrderDate)}
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center justify-end">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem className="gap-2">
                                                            <Eye className="h-4 w-4" />
                                                            View Profile
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem className="gap-2">
                                                            <Edit className="h-4 w-4" />
                                                            Edit Customer
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem className="gap-2">
                                                            <FileText className="h-4 w-4" />
                                                            View Orders
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredCustomers.length === 0 && (
                        <div className="text-center py-12">
                            <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">No customers found matching your criteria</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
