import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Plug,
  Check,
  ExternalLink,
  Cloud,
  FileText,
  Map,
  Zap,
  Database,
  Ship,
  Plane,
  RefreshCw,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { checkSupabaseConnection, getSupabaseIntegrationStatus } from '@/lib/supabase-integration';
import { checkXanoConnection, getXanoIntegrationStatus } from '@/lib/xano';
import { toast } from 'sonner';

interface Integration {
  id: string;
  name: string;
  description: string;
  icon: any;
  category: string;
  connected: boolean;
  status?: 'checking' | 'connected' | 'error' | 'disconnected';
  statusMessage?: string;
  details?: any;
}

const staticIntegrations: Integration[] = [
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Sync documents and attachments',
    icon: Cloud,
    category: 'Storage',
    connected: false,
  },
  {
    id: 'microsoft-office',
    name: 'Microsoft Office',
    description: 'Create and edit documents',
    icon: FileText,
    category: 'Productivity',
    connected: false,
  },
  {
    id: 'google-maps',
    name: 'Google Maps',
    description: 'Location and routing services',
    icon: Map,
    category: 'Location',
    connected: true,
  },
  {
    id: 'zapier',
    name: 'Zapier',
    description: 'Connect to 5000+ apps',
    icon: Zap,
    category: 'Automation',
    connected: false,
  },
  {
    id: 'freightos',
    name: 'Freightos',
    description: 'Ocean freight rates & booking',
    icon: Ship,
    category: 'Carriers',
    connected: false,
  },
  {
    id: 'project44',
    name: 'Project44',
    description: 'Real-time visibility platform',
    icon: Plane,
    category: 'Tracking',
    connected: false,
  },
];

export default function Integrations() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);

  const checkConnections = async () => {
    setLoading(true);

    try {
      // Check Supabase connection
      const supabaseStatus = await checkSupabaseConnection();
      const supabaseInfo = getSupabaseIntegrationStatus();

      // Check Xano connection
      const xanoStatus = await checkXanoConnection();
      const xanoInfo = getXanoIntegrationStatus();

      const dynamicIntegrations: Integration[] = [
        {
          id: 'supabase',
          name: 'Supabase',
          description: supabaseInfo.description,
          icon: Database,
          category: 'Backend',
          connected: supabaseStatus.connected,
          status: supabaseStatus.connected ? 'connected' : 'error',
          statusMessage: supabaseStatus.message,
          details: {
            projectId: supabaseStatus.projectId,
            edgeFunctions: supabaseStatus.edgeFunctions,
            authenticated: supabaseStatus.authenticated,
          },
        },
        {
          id: 'xano',
          name: 'Xano',
          description: xanoInfo.description,
          icon: Database,
          category: 'Backend',
          connected: xanoStatus.connected,
          status: xanoStatus.connected ? 'connected' : 'error',
          statusMessage: xanoStatus.message,
          details: {
            baseUrl: xanoStatus.baseUrl,
            workspaceName: xanoStatus.workspaceName,
          },
        },
      ];

      setIntegrations([...dynamicIntegrations, ...staticIntegrations]);
    } catch (error) {
      console.error('Error checking integrations:', error);
      toast.error('Failed to check integration status');
      setIntegrations(staticIntegrations);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkConnections();
  }, []);

  const handleRefresh = async () => {
    toast.info('Refreshing integration status...');
    await checkConnections();
    toast.success('Integration status updated');
  };

  return (
    <AppLayout title="Integrations" subtitle="Connect your tools and services">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Integration Manager</h1>
            <p className="text-muted-foreground">Connect external services and MCP tools</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleRefresh} disabled={loading} className="gap-2">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Status
            </Button>
            <Button variant="outline" className="gap-2">
              <Plug className="h-4 w-4" />
              Browse Marketplace
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-4">
          <Badge variant="secondary" className="text-sm px-3 py-1">
            {integrations.filter(i => i.connected).length} Connected
          </Badge>
          <Badge variant="outline" className="text-sm px-3 py-1">
            {integrations.filter(i => !i.connected).length} Available
          </Badge>
        </div>

        {/* Integration Cards */}
        {loading && integrations.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-12 w-12 text-primary animate-spin" />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {integrations.map((integration) => (
              <Card key={integration.id} className={integration.connected ? 'border-primary/30 bg-primary/5' : ''}>
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                      integration.connected ? 'bg-primary/20' : 'bg-muted'
                    }`}>
                      <integration.icon className={`h-5 w-5 ${
                        integration.connected ? 'text-primary' : 'text-muted-foreground'
                      }`} />
                    </div>
                    <div>
                      <CardTitle className="text-base">{integration.name}</CardTitle>
                      <Badge variant="outline" className="mt-1 text-xs">
                        {integration.category}
                      </Badge>
                    </div>
                  </div>
                  {integration.connected ? (
                    <div className="h-6 w-6 rounded-full bg-success/20 flex items-center justify-center">
                      <Check className="h-3 w-3 text-success" />
                    </div>
                  ) : integration.status === 'error' ? (
                    <div className="h-6 w-6 rounded-full bg-destructive/20 flex items-center justify-center">
                      <AlertCircle className="h-3 w-3 text-destructive" />
                    </div>
                  ) : null}
                </CardHeader>
                <CardContent>
                  <CardDescription className="mb-2">{integration.description}</CardDescription>

                  {/* Status Message */}
                  {integration.statusMessage && (
                    <p className={`text-xs mb-3 ${
                      integration.connected ? 'text-success' : 'text-muted-foreground'
                    }`}>
                      {integration.statusMessage}
                    </p>
                  )}

                  {/* Details */}
                  {integration.details && integration.connected && (
                    <div className="text-xs text-muted-foreground mb-3 space-y-1">
                      {integration.details.projectId && (
                        <div>Project: {integration.details.projectId}</div>
                      )}
                      {integration.details.edgeFunctions !== undefined && (
                        <div>{integration.details.edgeFunctions} Edge Functions</div>
                      )}
                      {integration.details.baseUrl && (
                        <div className="truncate" title={integration.details.baseUrl}>
                          Endpoint: {integration.details.baseUrl.split('/').pop()}
                        </div>
                      )}
                      {integration.details.workspaceName && (
                        <div>Workspace: {integration.details.workspaceName}</div>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2">
                    {integration.connected ? (
                      <>
                        <Button variant="outline" size="sm" className="flex-1">
                          Configure
                        </Button>
                        {integration.id !== 'supabase' && integration.id !== 'xano' && (
                          <Button variant="ghost" size="sm">
                            Disconnect
                          </Button>
                        )}
                      </>
                    ) : (
                      <Button size="sm" className="flex-1 gap-1" disabled={integration.id === 'supabase' || integration.id === 'xano'}>
                        <ExternalLink className="h-3 w-3" />
                        {integration.status === 'error' ? 'Fix Connection' : 'Connect'}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
