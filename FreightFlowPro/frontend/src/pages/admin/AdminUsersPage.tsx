import { useState } from 'react';
import {
    Users,
    Search,
    Plus,
    MoreVertical,
    Mail,
    Shield,
    Building2,
    UserCheck,
    UserX,
    Edit,
    Trash2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import StatusBadge from '../../components/ui/StatusBadge';
import type { User, UserRole } from '../../types';

// Mock data for users
const mockUsers: User[] = [
    {
        id: '1',
        email: 'admin@freightflow.com',
        name: 'System Admin',
        role: 'super_admin',
        status: 'active',
        lastLogin: '2025-01-15T10:30:00Z',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2025-01-15T10:30:00Z'
    },
    {
        id: '2',
        email: 'john@acmelogistics.com',
        name: 'John Smith',
        role: 'admin',
        tenantId: 'tenant-1',
        status: 'active',
        lastLogin: '2025-01-15T09:00:00Z',
        createdAt: '2024-03-15T00:00:00Z',
        updatedAt: '2025-01-15T09:00:00Z'
    },
    {
        id: '3',
        email: 'sarah@globalfreight.com',
        name: 'Sarah Johnson',
        role: 'admin',
        tenantId: 'tenant-2',
        status: 'active',
        lastLogin: '2025-01-14T16:45:00Z',
        createdAt: '2024-05-20T00:00:00Z',
        updatedAt: '2025-01-14T16:45:00Z'
    },
    {
        id: '4',
        email: 'mike@swifttransport.com',
        name: 'Mike Wilson',
        role: 'user',
        tenantId: 'tenant-3',
        status: 'inactive',
        createdAt: '2024-06-10T00:00:00Z',
        updatedAt: '2024-12-01T00:00:00Z'
    },
    {
        id: '5',
        email: 'emily@harbor.com',
        name: 'Emily Davis',
        role: 'user',
        tenantId: 'tenant-4',
        status: 'pending',
        createdAt: '2025-01-10T00:00:00Z',
        updatedAt: '2025-01-10T00:00:00Z'
    }
];

const tenantNames: Record<string, string> = {
    'tenant-1': 'Acme Logistics',
    'tenant-2': 'Global Freight Co',
    'tenant-3': 'Swift Transport',
    'tenant-4': 'Harbor Shipping'
};

export default function AdminUsersPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRole, setSelectedRole] = useState<UserRole | 'all'>('all');
    const [selectedStatus, setSelectedStatus] = useState<User['status'] | 'all'>('all');

    const filteredUsers = mockUsers.filter((user) => {
        const matchesSearch =
            user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRole = selectedRole === 'all' || user.role === selectedRole;
        const matchesStatus = selectedStatus === 'all' || user.status === selectedStatus;
        return matchesSearch && matchesRole && matchesStatus;
    });

    const getRoleBadgeColor = (role: UserRole) => {
        switch (role) {
            case 'super_admin':
                return 'bg-red-100 text-red-800';
            case 'admin':
                return 'bg-blue-100 text-blue-800';
            case 'user':
                return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusBadgeVariant = (status: User['status']): 'success' | 'warning' | 'error' => {
        switch (status) {
            case 'active':
                return 'success';
            case 'pending':
                return 'warning';
            case 'inactive':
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

    const formatLastLogin = (dateString?: string) => {
        if (!dateString) return 'Never';
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

        if (diffHours < 1) return 'Just now';
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffHours < 48) return 'Yesterday';
        return formatDate(dateString);
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Users</h1>
                    <p className="text-gray-500 mt-1">Manage all users across the platform</p>
                </div>
                <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add User
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-50 rounded-lg">
                                <Users className="h-5 w-5 text-indigo-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">{mockUsers.length}</p>
                                <p className="text-sm text-gray-500">Total Users</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-50 rounded-lg">
                                <UserCheck className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">
                                    {mockUsers.filter((u) => u.status === 'active').length}
                                </p>
                                <p className="text-sm text-gray-500">Active</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-amber-50 rounded-lg">
                                <Shield className="h-5 w-5 text-amber-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">
                                    {mockUsers.filter((u) => u.role === 'admin' || u.role === 'super_admin').length}
                                </p>
                                <p className="text-sm text-gray-500">Admins</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-red-50 rounded-lg">
                                <UserX className="h-5 w-5 text-red-600" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold">
                                    {mockUsers.filter((u) => u.status === 'inactive').length}
                                </p>
                                <p className="text-sm text-gray-500">Inactive</p>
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
                                placeholder="Search by name or email..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <select
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(e.target.value as UserRole | 'all')}
                            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="all">All Roles</option>
                            <option value="super_admin">Super Admin</option>
                            <option value="admin">Admin</option>
                            <option value="user">User</option>
                        </select>
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value as User['status'] | 'all')}
                            className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="pending">Pending</option>
                        </select>
                    </div>
                </CardContent>
            </Card>

            {/* Users Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Users ({filteredUsers.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        User
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Role
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Tenant
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Status
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Last Login
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Created
                                    </th>
                                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                                    >
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-white font-medium">
                                                    {user.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-900">{user.name}</p>
                                                    <div className="flex items-center gap-1 text-sm text-gray-500">
                                                        <Mail className="h-3 w-3" />
                                                        <span>{user.email}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className={`text-xs font-medium px-2 py-1 rounded-full ${getRoleBadgeColor(user.role)}`}>
                                                {user.role.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4">
                                            {user.tenantId ? (
                                                <div className="flex items-center gap-1 text-sm text-gray-600">
                                                    <Building2 className="h-4 w-4" />
                                                    <span>{tenantNames[user.tenantId] || user.tenantId}</span>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-gray-400">Platform</span>
                                            )}
                                        </td>
                                        <td className="py-4 px-4">
                                            <StatusBadge variant={getStatusBadgeVariant(user.status)}>
                                                {user.status}
                                            </StatusBadge>
                                        </td>
                                        <td className="py-4 px-4 text-sm text-gray-600">
                                            {formatLastLogin(user.lastLogin)}
                                        </td>
                                        <td className="py-4 px-4 text-sm text-gray-600">
                                            {formatDate(user.createdAt)}
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                    <Edit className="h-4 w-4 text-gray-500" />
                                                </Button>
                                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                    <Trash2 className="h-4 w-4 text-red-500" />
                                                </Button>
                                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                    <MoreVertical className="h-4 w-4 text-gray-500" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredUsers.length === 0 && (
                        <div className="text-center py-12">
                            <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">No users found matching your criteria</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
