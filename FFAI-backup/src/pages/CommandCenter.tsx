import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { KPICards } from '@/components/command-center/KPICards';
import { QuickActions } from '@/components/command-center/QuickActions';
import { ConsolidationWidget } from '@/components/command-center/ConsolidationWidget';
import { AIInsights } from '@/components/command-center/AIInsights';
import { MyAssignments } from '@/components/command-center/MyAssignments';
import { LiveTrackingFeed } from '@/components/command-center/LiveTrackingFeed';
import { RecentWarehouseReceipts } from '@/components/command-center/RecentWarehouseReceipts';
import { UrgentContainersWidget } from '@/components/dispatch/UrgentContainersWidget';
import { AIChatbot } from '@/components/command-center/AIChatbot';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Sparkles } from 'lucide-react';

export default function CommandCenter() {
  const [viewMode, setViewMode] = useState<'personal' | 'organization'>('personal');

  return (
    <AppLayout title="Command Center" subtitle="AI-powered overview">
      <div className="p-6 space-y-6">
        {/* Header with View Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 animate-fade-in">
          <div>
            <h1 className="text-2xl font-bold text-foreground tracking-tight">
              Logistics Command Center
            </h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              AI-powered overview for your operations.
            </p>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-muted/50">
            <Label 
              htmlFor="view-mode" 
              className={`text-sm cursor-pointer ${viewMode === 'personal' ? 'text-foreground font-medium' : 'text-muted-foreground'}`}
            >
              Personal
            </Label>
            <Switch
              id="view-mode"
              checked={viewMode === 'organization'}
              onCheckedChange={(checked) => setViewMode(checked ? 'organization' : 'personal')}
            />
            <Label 
              htmlFor="view-mode" 
              className={`text-sm cursor-pointer ${viewMode === 'organization' ? 'text-foreground font-medium' : 'text-muted-foreground'}`}
            >
              Organization
            </Label>
          </div>
        </div>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-12 gap-6">
          {/* Left Column */}
          <div className="col-span-12 lg:col-span-3 space-y-6">
            <KPICards />
            <QuickActions />
            <ConsolidationWidget />
          </div>

          {/* Center Column */}
          <div className="col-span-12 lg:col-span-5 space-y-6">
            <AIInsights />
            <MyAssignments />
          </div>

          {/* Right Column */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            <UrgentContainersWidget />
            <LiveTrackingFeed />
            <RecentWarehouseReceipts />
          </div>
        </div>
      </div>

      {/* AI Chatbot */}
      <AIChatbot />
    </AppLayout>
  );
}
