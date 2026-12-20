import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import type { UserRole } from '../types';

interface RoleProtectedRouteProps {
    allowedRoles: UserRole[];
}

export default function RoleProtectedRoute({
    allowedRoles,
}: RoleProtectedRouteProps) {
    const { isAuthenticated, user } = useAuth();
    const location = useLocation();

    // Not authenticated - redirect to login
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // User exists but role not allowed
    if (user && !allowedRoles.includes(user.role)) {
        // Redirect based on user's actual role
        const roleRedirect = getRoleBasedRedirect(user.role);
        return <Navigate to={roleRedirect} replace />;
    }

    return <Outlet />;
}

// Helper to get the default redirect path for each role
export function getRoleBasedRedirect(role: UserRole): string {
    switch (role) {
        case 'super_admin':
            return '/admin';
        case 'admin':
            return '/dashboard';
        case 'user':
        default:
            return '/';
    }
}
