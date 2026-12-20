import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { Tenant } from '../types';
import { useAuth } from '../hooks/useAuth';

interface TenantContextType {
    tenant: Tenant | null;
    isLoading: boolean;
    error: string | null;
    refreshTenant: () => Promise<void>;
    updateBranding: (branding: TenantBranding) => void;
}

interface TenantBranding {
    primaryColor?: string;
    logo?: string;
    name?: string;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://app.apeglobal.io/api:v1';

// Default branding for when no tenant is loaded
const DEFAULT_BRANDING: TenantBranding = {
    primaryColor: '#2563eb', // Blue-600
    logo: undefined,
    name: 'FreightFlow Pro',
};

// Domain-to-tenant mapping for white-label support
const DOMAIN_TENANT_MAP: Record<string, string> = {
    'amass-amb.com': 'amass',
    'www.amass-amb.com': 'amass',
    'app.apeglobal.io': 'apeglobal',
    'localhost': 'apeglobal', // Default for local development
};

export function TenantProvider({ children }: { children: ReactNode }) {
    const { user, isAuthenticated, token } = useAuth();
    const [tenant, setTenant] = useState<Tenant | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchTenant = useCallback(async (tenantId: string) => {
        try {
            setIsLoading(true);
            setError(null);

            const response = await fetch(`${API_BASE_URL}/tenants/${tenantId}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...(token && { Authorization: `Bearer ${token}` }),
                },
            });

            if (!response.ok) {
                throw new Error('Failed to fetch tenant information');
            }

            const data = await response.json();
            setTenant(data);

            // Apply tenant branding to CSS variables
            applyBranding(data);
        } catch (err) {
            console.error('Error fetching tenant:', err);
            setError(err instanceof Error ? err.message : 'Failed to load tenant');
        } finally {
            setIsLoading(false);
        }
    }, [token]);

    const fetchTenantByDomain = useCallback(async (domain: string) => {
        try {
            setIsLoading(true);
            setError(null);

            const response = await fetch(`${API_BASE_URL}/tenants/by-domain?domain=${encodeURIComponent(domain)}`, {
                headers: {
                    'Content-Type': 'application/json',
                    ...(token && { Authorization: `Bearer ${token}` }),
                },
            });

            if (!response.ok) {
                // If not found, use default branding
                console.log('Tenant not found for domain, using defaults');
                applyBranding(DEFAULT_BRANDING);
                setIsLoading(false);
                return;
            }

            const data = await response.json();
            setTenant(data);
            applyBranding(data);
        } catch (err) {
            console.error('Error fetching tenant by domain:', err);
            applyBranding(DEFAULT_BRANDING);
        } finally {
            setIsLoading(false);
        }
    }, [token]);

    const refreshTenant = useCallback(async () => {
        if (user?.tenantId) {
            await fetchTenant(user.tenantId);
        }
    }, [user?.tenantId, fetchTenant]);

    const updateBranding = useCallback((branding: TenantBranding) => {
        applyBranding(branding);
        if (tenant) {
            setTenant({
                ...tenant,
                ...branding,
            });
        }
    }, [tenant]);

    // Detect tenant from domain on initial load
    useEffect(() => {
        const hostname = window.location.hostname;
        const mappedTenantSlug = DOMAIN_TENANT_MAP[hostname];

        if (mappedTenantSlug && !isAuthenticated) {
            // For unauthenticated users, try to load tenant by domain
            fetchTenantByDomain(hostname);
        } else if (!isAuthenticated) {
            // No domain mapping and not authenticated, use defaults
            applyBranding(DEFAULT_BRANDING);
            setIsLoading(false);
        }
    }, [isAuthenticated, fetchTenantByDomain]);

    // Fetch tenant when user is authenticated
    useEffect(() => {
        if (isAuthenticated && user?.tenantId) {
            fetchTenant(user.tenantId);
        } else if (isAuthenticated && !user?.tenantId) {
            // Super admin without tenant, use default branding
            applyBranding(DEFAULT_BRANDING);
            setIsLoading(false);
        }
    }, [isAuthenticated, user?.tenantId, fetchTenant]);

    return (
        <TenantContext.Provider
            value={{
                tenant,
                isLoading,
                error,
                refreshTenant,
                updateBranding,
            }}
        >
            {children}
        </TenantContext.Provider>
    );
}

export function useTenant() {
    const context = useContext(TenantContext);
    if (context === undefined) {
        throw new Error('useTenant must be used within a TenantProvider');
    }
    return context;
}

// Helper function to apply branding to CSS custom properties
function applyBranding(branding: TenantBranding | Tenant) {
    const root = document.documentElement;

    if (branding.primaryColor) {
        // Set primary color
        root.style.setProperty('--primary-color', branding.primaryColor);

        // Generate color variations
        const hsl = hexToHSL(branding.primaryColor);
        if (hsl) {
            root.style.setProperty('--primary-h', hsl.h.toString());
            root.style.setProperty('--primary-s', `${hsl.s}%`);
            root.style.setProperty('--primary-l', `${hsl.l}%`);
        }
    }

    // Update document title if tenant name is available
    if (branding.name) {
        document.title = `${branding.name} | Logistics Dashboard`;
    }

    // Update favicon if logo is available (for white-label)
    if (branding.logo) {
        const favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
        if (favicon) {
            favicon.href = branding.logo;
        }
    }
}

// Convert hex color to HSL
function hexToHSL(hex: string): { h: number; s: number; l: number } | null {
    // Remove # if present
    hex = hex.replace(/^#/, '');

    // Parse hex
    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

        switch (max) {
            case r:
                h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
                break;
            case g:
                h = ((b - r) / d + 2) / 6;
                break;
            case b:
                h = ((r - g) / d + 4) / 6;
                break;
        }
    }

    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100),
    };
}

export default TenantContext;
