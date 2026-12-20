import { Package, Plane, Ship, BarChart3 } from 'lucide-react';
import { NavLink } from '@/components/NavLink';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-primary">
            <Package className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">STG CFS</h1>
            <p className="text-xs text-muted-foreground">Availability & Tracking</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-1">
          <NavLink
            to="/"
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            activeClassName="bg-primary/10 text-primary"
          >
            <Ship className="h-4 w-4" />
            Ocean Freight
          </NavLink>
          <NavLink
            to="/air"
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            activeClassName="bg-primary/10 text-primary"
          >
            <Plane className="h-4 w-4" />
            Air Freight
          </NavLink>
          <NavLink
            to="/analytics"
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            activeClassName="bg-primary/10 text-primary"
          >
            <BarChart3 className="h-4 w-4" />
            Analytics
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-xs text-muted-foreground">API Status</span>
            <span className="flex items-center gap-1.5 text-xs font-medium text-success">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
              Connected
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
