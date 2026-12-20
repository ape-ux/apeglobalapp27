import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { UniversalSearch } from './UniversalSearch';
import { UserProfileMenu } from './UserProfileMenu';

interface DashboardHeaderProps {
  viewMode: 'personal' | 'organization';
  onViewModeChange: (mode: 'personal' | 'organization') => void;
}

export function DashboardHeader({ viewMode, onViewModeChange }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-foreground tracking-tight">
          Logistics Command Center
        </h1>
        <p className="text-muted-foreground mt-1 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          AI-powered overview for your operations.
        </p>
      </div>

      <div className="flex items-center gap-4">
        {/* Universal Search */}
        <UniversalSearch />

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
            onCheckedChange={(checked) => onViewModeChange(checked ? 'organization' : 'personal')}
          />
          <Label 
            htmlFor="view-mode" 
            className={`text-sm cursor-pointer ${viewMode === 'organization' ? 'text-foreground font-medium' : 'text-muted-foreground'}`}
          >
            Organization
          </Label>
        </div>

        {/* User Profile */}
        <UserProfileMenu />
      </div>
    </div>
  );
}
