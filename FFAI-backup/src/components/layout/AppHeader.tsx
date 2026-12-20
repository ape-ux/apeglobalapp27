import { SidebarTrigger } from '@/components/ui/sidebar';
import { UniversalSearch } from '@/components/command-center/UniversalSearch';
import { UserProfileMenu } from '@/components/command-center/UserProfileMenu';
import { NotificationsPanel } from '@/components/dispatch/NotificationsPanel';
import { HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface AppHeaderProps {
  title?: string;
  subtitle?: string;
}

export function AppHeader({ title, subtitle }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60 px-4">
      {/* Sidebar Toggle */}
      <SidebarTrigger className="text-muted-foreground hover:text-foreground" />

      {/* Page Title (optional) */}
      {title && (
        <div className="hidden md:block">
          <h1 className="text-sm font-semibold text-foreground">{title}</h1>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        {/* Universal Search */}
        <UniversalSearch />

        {/* Notifications */}
        <NotificationsPanel />

        {/* Help */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <HelpCircle className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Help & Support</TooltipContent>
        </Tooltip>

        {/* User Profile */}
        <UserProfileMenu />
      </div>
    </header>
  );
}
