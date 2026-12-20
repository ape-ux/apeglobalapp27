import { Link, useLocation } from 'react-router-dom';
import {
    BarChart3,
    FileText,
    Truck,
    Users,
    Building,
    TrendingUp,
    Settings,
    Menu,
    X
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useState } from 'react';
import { useTenant } from '../../contexts/TenantContext';

const navigation = [
    { name: 'Dashboard', href: '/', icon: BarChart3, badge: null },
    { name: 'Quotes', href: '/quotes', icon: FileText, badge: 12 },
    { name: 'Dispatches', href: '/dispatches', icon: Truck, badge: 8 },
    { name: 'Carriers', href: '/carriers', icon: Users, badge: null },
    { name: 'Customers', href: '/customers', icon: Building, badge: null },
    { name: 'Analytics', href: '/analytics', icon: TrendingUp, badge: null },
    { name: 'Settings', href: '/settings', icon: Settings, badge: null },
];

export default function Sidebar() {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const { tenant } = useTenant();

    // Parse tenant name for display (e.g., "Amass Logistics" -> "Amass" and "Logistics")
    const brandName = tenant?.name?.split(' ')[0] || 'FreightFlow';
    const brandSuffix = tenant?.name?.split(' ').slice(1).join(' ') || 'Pro';

    return (
        <>
            {/* Mobile menu button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-white shadow-md"
            >
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>

            {/* Overlay */}
            {isOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-40"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed top-0 left-0 z-40 h-screen w-64 bg-white border-r border-gray-200 transition-transform duration-300",
                    isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                )}
            >
                <div className="flex flex-col h-full">
                    {/* Logo Section */}
                    <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-200">
                        <div className="bg-primary/10 p-2 rounded-lg">
                            <Truck className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-gray-900">{brandName}</h1>
                            {brandSuffix && (
                                <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded">
                                    {brandSuffix}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* AI Assistant Status */}
                    <div className="px-6 py-3 border-b border-gray-200">
                        <div className="flex items-center gap-2 text-sm">
                            <div className="relative">
                                <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                                <div className="absolute inset-0 h-2 w-2 bg-green-500 rounded-full animate-pulse-slow"></div>
                            </div>
                            <span className="text-gray-600">AI Assistant Active</span>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 px-3 py-4 overflow-y-auto">
                        <ul className="space-y-1">
                            {navigation.map((item) => {
                                const isActive = location.pathname === item.href;
                                return (
                                    <li key={item.name}>
                                        <Link
                                            to={item.href}
                                            onClick={() => setIsOpen(false)}
                                            className={cn(
                                                "flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                                                isActive
                                                    ? "bg-primary/10 text-primary"
                                                    : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                                            )}
                                        >
                                            <div className="flex items-center gap-3">
                                                <item.icon className="h-5 w-5" />
                                                <span>{item.name}</span>
                                            </div>
                                            {item.badge && (
                                                <span className={cn(
                                                    "px-2 py-0.5 text-xs font-semibold rounded-full",
                                                    isActive
                                                        ? "bg-primary text-white"
                                                        : "bg-gray-100 text-gray-600"
                                                )}>
                                                    {item.badge}
                                                </span>
                                            )}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>

                    {/* Footer */}
                    <div className="px-6 py-4 border-t border-gray-200">
                        <p className="text-xs text-gray-500">
                            © 2025 {tenant?.name || 'FreightFlow Pro'}
                        </p>
                    </div>
                </div>
            </aside>
        </>
    );
}
