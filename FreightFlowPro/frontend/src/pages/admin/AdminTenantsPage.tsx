import { useState } from 'react';
import {
    Building2,
    Search,
    Plus,
    MoreVertical,
    Users,
    CreditCard,
    Settings,
    ExternalLink,
    TrendingUp,
    AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import StatusBadge from '../../components/ui/StatusBadge';
import type { Tenant } from '../../types';

// Mock data for tenants
const mockTenants: Tenant[] = [
    {
        id: 'tenant-1',
        name: 'Acme Logistics',
        domain: 'acme.freightflow.com',
        plan: 'enterprise',
        status: 'active',
        userCount: 45,
        maxUsers: 100,
        primaryColor: '#4F46E5',
        createdAt: '2024-01-15T00:00:00Z',
        updatedAt: '2025-01-15T10:30:00Z'
    },
    {
        id: 'tenant-2',
        name: 'Global Freight Co',
        domain: 'globalfreight.freightflow.com',
        plan: 'professional',
        status: 'active',
        userCount: 28,
        maxUsers: 50,
        primaryColor: '#059669',
        createdAt: '2024-03-20T00:00:00Z',
        updatedAt: '2025-01-14T16:45:00Z'
    },
    {
        id: 'tenant-3',
        name: 'Swift Transport',
        domain: 'swift.freightflow.com',
        plan: 'professional',
        status: 'active',
        userCount: 15,
        maxUsers: 50,
        primaryColor: '#DC2626',
        createdAt: '2024-05-10T00:00:00Z',
        updatedAt: '2025-01-10T00:00:00Z'
    },
    {
        id: 'tenant-4',
        name: 'Harbor Shipping',
        domain: 'harbor.freightflow.com',
        plan: 'starter',
        status: 'inactive',
        userCount: 5,
        maxUsers: 10,
        primaryColor: '#7C3AED',
        createdAt: '2024-06-01T00:00:00Z',
        updatedAt: '2024-12-01T00:00:00Z'
    },
    {
        id: 'tenant-5',
        name: 'Pacific Carriers',
        domain: 'pacific.freightflow.com',
        plan: 'enterprise',
        status: 'active',
        userCount: 78,
        maxUsers: 100,
        primaryColor: '#0891B2',
        createdAt: '2024-02-28T00:00:00Z',
        updatedAt: '2025-01-15T08:00:00Z'
    },
    {
        id: 'tenant-6',
        name: 'Mountain Freight',
        domain: 'mountain.freightflow.com',
        plan: 'starter',
        status: 'suspended',
        userCount: 3,
        maxUsers: 10,
        primaryColor: '#EA580C',
        createdAt: '2024-08-15T00:00:00Z',
        updatedAt: '2025-01-05T00:00:00Z'
    }
];

export default function AdminTenantsPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPlan, setSelectedPlan] = useState<Tenant['plan'] | 'all'>('all');
    const [selectedStatus, setSelectedStatus] = useState<Tenant['status'] | 'all'>('all');

    const filteredTenants = mockTenants.filter((tenant) => {
        const matchesSearch =
            tenant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tenant.domain?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesPlan = selectedPlan === 'all' || tenant.plan === selectedPlan;
        const matchesStatus = selectedStatus === 'all' || tenant.status === selectedStatus;
        return matchesSearch && matchesPlan && matchesStatus;
    });

    const getPlanBadgeColor = (plan: Tenant['plan']) => {
        switch (plan) {
            case 'enterprise':
                return 'bg-purple-100 text-purple-800';
            case 'professional':
                return 'bg-blue-100 text-blue-800';
            case 'starter':
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusBadgeVariant = (status: Tenant['status']): 'success' | 'warning' | 'error' => {
        switch (status) {
            case 'active':
                return 'success';
            case 'inactive':
                return 'warning';
            case 'suspended':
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

    const getUserCapacityColor = (userCount: number, maxUsers: number) => {
        const percentage = (userCount / maxUsers) * 100;
        if (percentage >= 90) return 'text-red-600';
        if (percentage >= 70) return 'text-amber-600';
        return 'text-green-600';
    };

    const totalUsers = mockTenants.reduce((sum, t) => sum + t.userCount, 0);
    const totalRevenue = mockTenants.reduce((sum, t) => {
        const planPrices = { starter: 99, professional: 299, enterprise: 799 };
        return sum + planPrices[t.plan];
    }, 0);

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Tenants</h1>
                    <p className="text-gray-500 mt-1">Manage all tenant organizations</p>
                </div>
                <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Tenant
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-50 rounded-lg">
                                <Building2 className="h-5 w-5 text-indigo-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{mockTenants.length}</p>
                                <p className="text-sm text-gray-500">Total Tenants</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-50 rounded-lg">
                                <Users className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{totalUsers}</p>
                                <p className="text-sm text-gray-500">Total Users</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-lg">
                                <CreditCard className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">${totalRevenue.toLocaleString()}</p>
                                <p className="text-sm text-gray-500">Monthly Revenue</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-amber-50 rounded-lg">
                                <TrendingUp className="h-5 w-5 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">
                                    {mockTenants.filter((t) => t.plan === 'enterprise').length}
                                </p>
                                <p className="text-sm text-gray-500">Enterprise</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search by name or domain..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <select
                            value={selectedPlan}
                            onChange={(e) => setSelectedPlan(e.target.value as Tenant['plan'] | 'all')}
                            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="all">All Plans</option>
                            <option value="starter">Starter</option>
                            <option value="professional">Professional</option>
                            <option value="enterprise">Enterprise</option>
                        </select>
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value as Tenant['status'] | 'all')}
                            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="suspended">Suspended</option>
                        </select>
                    </div>
                </CardContent>
            </Card>

            {/* Tenants Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTenants.map((tenant) => (
                    <Card key={tenant.id} className="hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold text-lg"
                                        style={{ backgroundColor: tenant.primaryColor || '#4F46E5' }}
                                    >
                                        {tenant.name.charAt(0)}
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">{tenant.name}</CardTitle>
                                        {tenant.domain && (
                                            <a
                                                href={`https://${tenant.domain}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-1 text-sm text-primary hover:underline"
                                            >
                                                <span>{tenant.domain}</span>
                                                <ExternalLink className="h-3 w-3" />
                                            </a>
                                        )}
                                    </div>
                                </div>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <MoreVertical className="h-4 w-4 text-gray-500" />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-2">
                                <span className={`text-xs font-medium px-2 py-1 rounded-full ${getPlanBadgeColor(tenant.plan)}`}>
                                    {tenant.plan}
                                </span>
                                <StatusBadge variant={getStatusBadgeVariant(tenant.status)}>
                                    {tenant.status}
                                </StatusBadge>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500">Users</span>
                                    <span className={`font-medium ${getUserCapacityColor(tenant.userCount, tenant.maxUsers)}`}>
                                        {tenant.userCount} / {tenant.maxUsers}
                                    </span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2">
                                    <div
                                        className="h-2 rounded-full bg-primary"
                                        style={{ width: `${(tenant.userCount / tenant.maxUsers) * 100}%` }}
                                    ></div>
                                </div>
                            </div>

                            {tenant.status === 'suspended' && (
                                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                                    <AlertCircle className="h-4 w-4" />
                                    <span>Payment overdue</span>
                                </div>
                            )}

                            <div className="text-xs text-gray-400">
                                Created: {formatDate(tenant.createdAt)}
                            </div>

                            <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                                <Button variant="outline" size="sm" className="flex-1 gap-1">
                                    <Settings className="h-4 w-4" />
                                    Settings
                                </Button>
                                <Button variant="outline" size="sm" className="flex-1 gap-1">
                                    <Users className="h-4 w-4" />
                                    Users
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {filteredTenants.length === 0 && (
                <Card>
                    <CardContent className="py-12">
                        <div className="text-center">
                            <Building2 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">No tenants found matching your criteria</p>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
