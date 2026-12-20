import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    Building2,
    Settings,
    Menu,
    X,
    Shield,
    CreditCard,
    Activity,
    LogOut
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTenant } from '../../contexts/TenantContext';

const getNavigation = (isSuperAdmin: boolean) => [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Users', href: '/admin/users', icon: Users },
    ...(isSuperAdmin ? [{ name: 'Tenants', href: '/admin/tenants', icon: Building2 }] : []),
    { name: 'Billing', href: '/admin/billing', icon: CreditCard },
    { name: 'System Health', href: '/admin/health', icon: Activity },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
];


export default function AdminSidebar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const location = useLocation();
    const { logout, user } = useAuth();
    const { tenant } = useTenant();

    // Get role-based navigation
    const isSuperAdmin = user?.role === 'super_admin';
    const navigation = getNavigation(isSuperAdmin);

    // Parse tenant name for display
    const brandName = tenant?.name?.split(' ')[0] || 'FreightFlow';
    const brandSuffix = tenant?.name?.split(' ').slice(1).join(' ') || 'Admin';

    const isActive = (href: string) => {
        if (href === '/admin') {
            return location.pathname === '/admin';
        }
        return location.pathname.startsWith(href);
    };

    const handleLogout = () => {
        logout();
    };

    const SidebarContent = () => (
        <div className="flex flex-col h-full">
            {/* Logo */}
            <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-800">
                <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-xl flex items-center justify-center">
                    <Shield className="h-6 w-6 text-white" />
                </div>
                <div>
                    <h1 className="text-lg font-bold text-white">{brandName}</h1>
                    <p className="text-xs text-red-400 font-medium">{brandSuffix}</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                {navigation.map((item) => {
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.name}
                            to={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                                active
                                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/25'
                                    : 'text-gray-400 hover:text-white hover:bg-gray-800'
                            }`}
                        >
                            <item.icon className={`h-5 w-5 ${active ? 'text-white' : ''}`} />
                            <span>{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* User Section */}
            <div className="px-4 py-4 border-t border-gray-800">
                <div className="flex items-center gap-3 px-4 py-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-white font-medium">
                        {user?.name?.charAt(0) || 'A'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                            {user?.name || 'Admin'}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                            {user?.email || 'admin@freightflow.com'}
                        </p>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
                >
                    <LogOut className="h-5 w-5" />
                    <span>Sign Out</span>
                </button>
            </div>

            {/* Back to App Link */}
            <div className="px-4 pb-4">
                <Link
                    to="/"
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-white border border-gray-700 hover:border-gray-600 transition-colors"
                >
                    <span>Back to App</span>
                </Link>
            </div>
        </div>
    );

    return (
        <>
            {/* Mobile menu button */}
            <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-gray-900 text-white shadow-lg"
            >
                <Menu className="h-6 w-6" />
            </button>

            {/* Mobile sidebar */}
            {mobileOpen && (
                <div className="lg:hidden fixed inset-0 z-50">
                    <div
                        className="fixed inset-0 bg-black/50"
                        onClick={() => setMobileOpen(false)}
                    />
                    <div className="fixed inset-y-0 left-0 w-64 bg-gray-900">
                        <button
                            onClick={() => setMobileOpen(false)}
                            className="absolute top-4 right-4 p-2 rounded-lg text-gray-400 hover:text-white"
                        >
                            <X className="h-6 w-6" />
                        </button>
                        <SidebarContent />
                    </div>
                </div>
            )}

            {/* Desktop sidebar */}
            <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col bg-gray-900">
                <SidebarContent />
            </div>
        </>
    );
}
