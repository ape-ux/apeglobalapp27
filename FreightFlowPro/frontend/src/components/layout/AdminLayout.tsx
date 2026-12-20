import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';

export default function AdminLayout() {
    return (
        <div className="min-h-screen bg-gray-100">
            <AdminSidebar />
            <div className="lg:ml-64">
                {/* Admin Header */}
                <header className="bg-white border-b border-gray-200 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="lg:hidden w-10" /> {/* Spacer for mobile menu button */}
                        <div className="flex-1 lg:flex-none">
                            <h2 className="text-lg font-semibold text-gray-900">
                                Admin Portal
                            </h2>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-500">
                                Super Admin Access
                            </span>
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
