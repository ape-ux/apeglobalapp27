/**
 * Supabase Integration Utilities
 *
 * This module provides utilities for managing and monitoring Supabase integration status.
 */

import { supabase } from '@/integrations/supabase/client';

/**
 * Supabase Configuration
 */
export const supabaseConfig = {
  projectId: import.meta.env.VITE_SUPABASE_PROJECT_ID,
  url: import.meta.env.VITE_SUPABASE_URL,
  anonKey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  enabled: import.meta.env.VITE_ENABLE_STG_API !== 'false',
};

/**
 * Check Supabase connection status
 */
export async function checkSupabaseConnection(): Promise<{
  connected: boolean;
  message: string;
  projectId?: string;
  authenticated?: boolean;
  edgeFunctions?: number;
}> {
  if (!supabaseConfig.url || !supabaseConfig.anonKey) {
    return {
      connected: false,
      message: 'Supabase credentials are not configured',
    };
  }

  try {
    // Check auth status
    const { data: { session } } = await supabase.auth.getSession();

    // Test database connection by querying a simple table
    const { error: dbError } = await supabase
      .from('profiles')
      .select('count')
      .limit(1)
      .single();

    // Note: A "PGRST116" error (no rows returned) is actually a successful connection
    if (dbError && !dbError.message.includes('PGRST116')) {
      return {
        connected: false,
        message: `Database connection error: ${dbError.message}`,
      };
    }

    return {
      connected: true,
      message: 'Successfully connected to Supabase',
      projectId: supabaseConfig.projectId,
      authenticated: !!session,
      edgeFunctions: 6, // STG API, Air API, Xano rates, AI chat, Google Maps, Mapbox
    };
  } catch (error) {
    return {
      connected: false,
      message: error instanceof Error ? error.message : 'Unknown error connecting to Supabase',
    };
  }
}

/**
 * Available Edge Functions
 */
export const edgeFunctions = {
  'stg-api': {
    name: 'STG Container API',
    description: 'Ocean freight container tracking via STG validation API',
    status: 'active',
  },
  'stg-air-api': {
    name: 'STG Air Freight API',
    description: 'Air freight shipment tracking',
    status: 'active',
  },
  'get-shipping-rates': {
    name: 'Xano Shipping Rates',
    description: 'LTL shipping rate quotes via Xano integration',
    status: 'active',
  },
  'ai-chat': {
    name: 'AI Chat Assistant',
    description: 'Natural language logistics queries',
    status: 'active',
  },
  'google-maps': {
    name: 'Google Maps Integration',
    description: 'Location services and routing',
    status: 'active',
  },
  'mapbox-config': {
    name: 'Mapbox Configuration',
    description: 'Map visualization configuration',
    status: 'active',
  },
} as const;

/**
 * Database Tables
 */
export const databaseTables = {
  profiles: 'User profiles and company information',
  user_roles: 'Role-based access control (admin/shipper/carrier)',
  shipments: 'Main shipment records (ocean & air)',
  tracking_events: 'Milestone tracking for shipments',
  quotes: 'Shipping rate quotes',
  carriers: 'Carrier information & capabilities',
  documents: 'Attachment storage',
  warehouse_receipts: 'CFS warehouse intake records',
  loading_plan_bookings: 'LCL consolidation booking records',
  loading_plans: 'Consolidated shipping plans',
} as const;

/**
 * Get Supabase integration status for UI display
 */
export function getSupabaseIntegrationStatus() {
  return {
    name: 'Supabase',
    description: 'Backend database, authentication, and edge functions',
    category: 'Backend',
    projectId: supabaseConfig.projectId,
    url: supabaseConfig.url,
    enabled: supabaseConfig.enabled,
    edgeFunctions: Object.keys(edgeFunctions).length,
    tables: Object.keys(databaseTables).length,
  };
}

/**
 * Test specific edge function
 */
export async function testEdgeFunction(
  functionName: keyof typeof edgeFunctions,
  payload?: any
): Promise<{ success: boolean; message: string; data?: any }> {
  try {
    const { data, error } = await supabase.functions.invoke(functionName, {
      body: payload,
    });

    if (error) {
      return {
        success: false,
        message: error.message,
      };
    }

    return {
      success: true,
      message: `${edgeFunctions[functionName].name} is working correctly`,
      data,
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Get authentication status
 */
export async function getAuthStatus() {
  const { data: { session }, error } = await supabase.auth.getSession();

  if (error) {
    return {
      authenticated: false,
      error: error.message,
    };
  }

  return {
    authenticated: !!session,
    user: session?.user,
    expiresAt: session?.expires_at,
  };
}

/**
 * Get database statistics
 */
export async function getDatabaseStats() {
  try {
    const stats: Record<string, number> = {};

    // Get counts for key tables (only if authenticated)
    const { data: { session } } = await supabase.auth.getSession();

    if (session) {
      for (const table of Object.keys(databaseTables)) {
        const { count, error } = await supabase
          .from(table as any)
          .select('*', { count: 'exact', head: true });

        if (!error && count !== null) {
          stats[table] = count;
        }
      }
    }

    return {
      success: true,
      stats,
      totalTables: Object.keys(databaseTables).length,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
