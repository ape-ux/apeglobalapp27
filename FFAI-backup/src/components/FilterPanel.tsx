import { useState } from 'react';
import { format } from 'date-fns';
import { CalendarIcon, Filter, X, CheckCircle2, Clock, AlertTriangle, Package, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { ContainerStatus } from '@/types/cfs';
import { CFSLocation, CFS_LOCATIONS } from '@/lib/api';

export interface FilterOptions {
  statuses: ContainerStatus[];
  locations: CFSLocation[];
  dateFrom: Date | undefined;
  dateTo: Date | undefined;
}

interface FilterPanelProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onClearFilters: () => void;
}

const statusOptions: { value: ContainerStatus; label: string; icon: typeof CheckCircle2; color: string }[] = [
  { value: 'AVAILABLE', label: 'Available', icon: CheckCircle2, color: 'text-success' },
  { value: 'IN_TRANSIT', label: 'In Transit', icon: Clock, color: 'text-info' },
  { value: 'ON_HOLD', label: 'On Hold', icon: AlertTriangle, color: 'text-warning' },
  { value: 'AT_PORT', label: 'At Port', icon: Package, color: 'text-secondary' },
  { value: 'DELIVERED', label: 'Delivered', icon: CheckCircle2, color: 'text-muted-foreground' },
];

const locationOptions: { value: CFSLocation; label: string }[] = [
  { value: 'LAX', label: 'Los Angeles (LAX)' },
  { value: 'NYC', label: 'New York (NYC)' },
];

export function FilterPanel({ filters, onFiltersChange, onClearFilters }: FilterPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleStatus = (status: ContainerStatus) => {
    const newStatuses = filters.statuses.includes(status)
      ? filters.statuses.filter(s => s !== status)
      : [...filters.statuses, status];
    onFiltersChange({ ...filters, statuses: newStatuses });
  };

  const toggleLocation = (location: CFSLocation) => {
    const newLocations = filters.locations.includes(location)
      ? filters.locations.filter(l => l !== location)
      : [...filters.locations, location];
    onFiltersChange({ ...filters, locations: newLocations });
  };

  const hasActiveFilters = filters.statuses.length > 0 || filters.locations.length < CFS_LOCATIONS.length || filters.dateFrom || filters.dateTo;
  const activeFilterCount = filters.statuses.length + (filters.locations.length < CFS_LOCATIONS.length ? 1 : 0) + (filters.dateFrom ? 1 : 0) + (filters.dateTo ? 1 : 0);

  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm animate-fade-in">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
        >
          <Filter className="h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="inline-flex items-center justify-center h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs font-bold">
              {activeFilterCount}
            </span>
          )}
        </button>
        
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4 mr-1" />
            Clear all
          </Button>
        )}
      </div>

      {isExpanded && (
        <div className="mt-4 space-y-4 pt-4 border-t border-border">
          {/* Location Filters */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              CFS Location
            </label>
            <div className="flex flex-wrap gap-2">
              {locationOptions.map((location) => {
                const isActive = filters.locations.includes(location.value);
                return (
                  <button
                    key={location.value}
                    onClick={() => toggleLocation(location.value)}
                    className={cn(
                      'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all border',
                      isActive
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                    )}
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    {location.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status Filters */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Container Status
            </label>
            <div className="flex flex-wrap gap-2">
              {statusOptions.map((status) => {
                const Icon = status.icon;
                const isActive = filters.statuses.includes(status.value);
                return (
                  <button
                    key={status.value}
                    onClick={() => toggleStatus(status.value)}
                    className={cn(
                      'flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all border',
                      isActive
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                    )}
                  >
                    <Icon className={cn('h-3.5 w-3.5', isActive ? '' : status.color)} />
                    {status.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date Range Filters */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Date Range (ETA)
            </label>
            <div className="flex flex-wrap gap-3">
              {/* From Date */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-[160px] justify-start text-left font-normal',
                      !filters.dateFrom && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.dateFrom ? format(filters.dateFrom, 'MMM dd, yyyy') : 'From date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={filters.dateFrom}
                    onSelect={(date) => onFiltersChange({ ...filters, dateFrom: date })}
                    initialFocus
                    className={cn('p-3 pointer-events-auto')}
                  />
                </PopoverContent>
              </Popover>

              <span className="flex items-center text-muted-foreground">to</span>

              {/* To Date */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-[160px] justify-start text-left font-normal',
                      !filters.dateTo && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.dateTo ? format(filters.dateTo, 'MMM dd, yyyy') : 'To date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={filters.dateTo}
                    onSelect={(date) => onFiltersChange({ ...filters, dateTo: date })}
                    initialFocus
                    className={cn('p-3 pointer-events-auto')}
                  />
                </PopoverContent>
              </Popover>

              {(filters.dateFrom || filters.dateTo) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onFiltersChange({ ...filters, dateFrom: undefined, dateTo: undefined })}
                  className="text-muted-foreground"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Active Filter Pills (shown when collapsed) */}
      {!isExpanded && hasActiveFilters && (
        <div className="mt-3 flex flex-wrap gap-2">
          {filters.locations.length < CFS_LOCATIONS.length && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-info/10 text-info text-xs font-medium">
              <MapPin className="h-3 w-3" />
              {filters.locations.length === 0 ? 'No locations' : filters.locations.join(', ')}
            </span>
          )}
          {filters.statuses.map((status) => {
            const statusOption = statusOptions.find(s => s.value === status);
            return (
              <span
                key={status}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium"
              >
                {statusOption?.label || status}
                <button
                  onClick={() => toggleStatus(status)}
                  className="hover:bg-primary/20 rounded-full p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            );
          })}
          {filters.dateFrom && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
              From: {format(filters.dateFrom, 'MMM dd')}
              <button
                onClick={() => onFiltersChange({ ...filters, dateFrom: undefined })}
                className="hover:bg-primary/20 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {filters.dateTo && (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
              To: {format(filters.dateTo, 'MMM dd')}
              <button
                onClick={() => onFiltersChange({ ...filters, dateTo: undefined })}
                className="hover:bg-primary/20 rounded-full p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
