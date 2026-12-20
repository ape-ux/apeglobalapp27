import { Search, Package } from 'lucide-react';

interface EmptyStateProps {
  type?: 'no-results' | 'initial';
  searchValue?: string;
}

export function EmptyState({ type = 'initial', searchValue }: EmptyStateProps) {
  if (type === 'no-results') {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 p-4 rounded-full bg-muted">
          <Search className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2">No results found</h3>
        <p className="text-muted-foreground max-w-md">
          {searchValue 
            ? `We couldn't find any shipments matching "${searchValue}". Please check the number and try again.`
            : 'No shipments match your search criteria.'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 p-4 rounded-full bg-primary/10">
        <Package className="h-8 w-8 text-primary" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">Track Your Shipments</h3>
      <p className="text-muted-foreground max-w-md">
        Enter a container number, Master B/L, or House B/L above to view availability and tracking details.
      </p>
    </div>
  );
}
