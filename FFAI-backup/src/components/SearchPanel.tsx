import { useState } from 'react';
import { Search, Container, FileText, Plane } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchFilters } from '@/types/cfs';

interface SearchPanelProps {
  onSearch: (filters: SearchFilters) => void;
  isLoading: boolean;
  mode?: 'ocean' | 'air';
}

const oceanSearchTypes = [
  { value: 'container', label: 'Container #', icon: Container },
  { value: 'mbl', label: 'Master B/L', icon: FileText },
  { value: 'hbl', label: 'House B/L', icon: FileText },
] as const;

const airSearchTypes = [
  { value: 'mawb', label: 'Master AWB', icon: Plane },
] as const;

export function SearchPanel({ onSearch, isLoading, mode = 'ocean' }: SearchPanelProps) {
  const searchTypes = mode === 'ocean' ? oceanSearchTypes : airSearchTypes;
  const [searchType, setSearchType] = useState<SearchFilters['searchType']>(searchTypes[0].value as SearchFilters['searchType']);
  const [searchValue, setSearchValue] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      searchType,
      searchValue,
    });
  };

  const getPlaceholder = () => {
    if (mode === 'air') return 'Enter Master Airway Bill (e.g., 057-92675925)';
    switch (searchType) {
      case 'container':
        return 'Enter container number (e.g., MSKU1234567)';
      case 'mbl':
        return 'Enter Master Bill of Lading number';
      case 'hbl':
        return 'Enter House Bill of Lading number';
      default:
        return 'Enter search value';
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-6 shadow-sm animate-fade-in">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-foreground">
          {mode === 'ocean' ? 'Track Ocean Shipment' : 'Track Air Shipment'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {mode === 'ocean' 
            ? 'Select search type below, then enter your tracking number'
            : 'Search by Master Airway Bill number'}
        </p>
      </div>

      <form onSubmit={handleSearch} className="space-y-4">
        {mode === 'ocean' && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Search By:</label>
            <div className="flex flex-wrap gap-2">
              {searchTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setSearchType(type.value as SearchFilters['searchType'])}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all border ${
                      searchType === type.value
                        ? 'bg-primary text-primary-foreground shadow-sm border-primary'
                        : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground border-transparent'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {type.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder={getPlaceholder()}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="pl-10 h-12 text-base bg-background"
            />
          </div>
          <Button 
            type="submit" 
            className="h-12 px-8 bg-gradient-primary hover:opacity-90 transition-opacity"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Searching...
              </span>
            ) : (
              'Search'
            )}
          </Button>
        </div>
        
        {mode === 'ocean' && (
          <p className="text-xs text-muted-foreground">
            <strong>Tip:</strong> Make sure to select the correct search type. 
            {searchType === 'container' && ' Container numbers are like MSKU1234567.'}
            {searchType === 'mbl' && ' Master B/L numbers are like MAEU260772086.'}
            {searchType === 'hbl' && ' House B/L numbers are like DL25S0005689.'}
          </p>
        )}
      </form>
    </div>
  );
}
