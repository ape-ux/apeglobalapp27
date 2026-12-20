import { NavLink, useLocation } from 'react-router-dom';
import { DollarSign, Calendar, Package, Boxes, MapPin, Upload, Download, Ship } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { title: 'Rate Engine', url: '/lcl/rates', icon: DollarSign },
  { title: 'Sailings', url: '/lcl/sailings', icon: Calendar },
  { title: 'Inventory', url: '/lcl/inventory', icon: Package },
  { title: 'Loading Plan', url: '/lcl/loading-plan', icon: Boxes },
  { title: 'CFS Locations', url: '/lcl/locations', icon: MapPin },
  { title: 'Upload Rates', url: '/lcl/upload', icon: Upload },
  { title: 'Export Quotes', url: '/lcl/export', icon: Download },
];

export function LCLSubNav() {
  const location = useLocation();

  return (
    <div className="border-b border-border bg-card/50">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="flex items-center gap-2 py-2">
          <div className="flex items-center gap-2 pr-4 border-r border-border mr-2">
            <Ship className="h-5 w-5 text-primary" />
            <span className="font-semibold text-foreground">LCL</span>
          </div>
          <nav className="flex items-center gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const isActive = location.pathname === item.url;
              return (
                <NavLink
                  key={item.url}
                  to={item.url}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.title}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
