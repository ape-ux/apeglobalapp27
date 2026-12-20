import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Users, Truck, Package, FileText, BarChart3 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { AppLayout } from '@/components/layout/AppLayout';
import { AdminUsersTab } from '@/components/admin/AdminUsersTab';
import { AdminShipmentsTab } from '@/components/admin/AdminShipmentsTab';
import { AdminCarriersTab } from '@/components/admin/AdminCarriersTab';
import { AdminQuotesTab } from '@/components/admin/AdminQuotesTab';
import { AdminAnalyticsTab } from '@/components/admin/AdminAnalyticsTab';
import { toast } from 'sonner';

export default function Admin() {
  const navigate = useNavigate();
  const { user, role, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    if (!isLoading && (!user || role !== 'admin')) {
      toast.error('Access denied. Admin privileges required.');
      navigate('/');
    }
  }, [user, role, isLoading, navigate]);

  if (isLoading) {
    return (
      <AppLayout title="Admin Panel" subtitle="Loading...">
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </AppLayout>
    );
  }

  if (!user || role !== 'admin') {
    return null;
  }

  return (
    <AppLayout title="Admin Panel" subtitle="Manage users, shipments, and settings">
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-muted/50 p-1">
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="shipments" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Shipments
            </TabsTrigger>
            <TabsTrigger value="carriers" className="flex items-center gap-2">
              <Truck className="h-4 w-4" />
              Carriers
            </TabsTrigger>
            <TabsTrigger value="quotes" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Quotes
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            <AdminUsersTab />
          </TabsContent>

          <TabsContent value="shipments">
            <AdminShipmentsTab />
          </TabsContent>

          <TabsContent value="carriers">
            <AdminCarriersTab />
          </TabsContent>

          <TabsContent value="quotes">
            <AdminQuotesTab />
          </TabsContent>

          <TabsContent value="analytics">
            <AdminAnalyticsTab />
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
}
