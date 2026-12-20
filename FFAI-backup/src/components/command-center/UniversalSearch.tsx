import { useState } from 'react';
import { Search, Ship, Package, FileText, Truck, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';

const mockResults = {
  shipments: [
    { id: 'MAEU12345', type: 'shipment', carrier: 'Maersk', status: 'In Transit' },
    { id: 'TQL98765', type: 'shipment', carrier: 'TQL', status: 'Delivered' },
  ],
  containers: [
    { id: 'MSKU1234567', type: 'container', location: 'LAX CFS', status: 'Available' },
    { id: 'CMAU7654321', type: 'container', location: 'NYC CFS', status: 'On Hold' },
  ],
  documents: [
    { id: 'BOL-2024-001', type: 'document', name: 'Bill of Lading', shipment: 'MAEU12345' },
    { id: 'INV-2024-045', type: 'document', name: 'Commercial Invoice', shipment: 'TQL98765' },
  ],
  warehouseReceipts: [
    { id: 'WR23205', type: 'warehouse', details: '12 Pallets / Electronics' },
    { id: 'WR23204', type: 'warehouse', details: '2 Crates / Machinery' },
  ],
};

export function UniversalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const getIcon = (type: string) => {
    switch (type) {
      case 'shipment':
        return <Ship className="h-4 w-4 text-primary" />;
      case 'container':
        return <Package className="h-4 w-4 text-info" />;
      case 'document':
        return <FileText className="h-4 w-4 text-warning" />;
      case 'warehouse':
        return <Truck className="h-4 w-4 text-success" />;
      default:
        return <Search className="h-4 w-4" />;
    }
  };

  return (
    <>
      <Button
        variant="outline"
        className="relative h-10 w-full max-w-sm justify-start text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <Search className="mr-2 h-4 w-4" />
        <span>Search shipments, containers, docs...</span>
        <kbd className="pointer-events-none absolute right-2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <span className="text-xs">⌘</span>K
        </kbd>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput 
          placeholder="Search across all modules..." 
          value={query}
          onValueChange={setQuery}
        />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          
          <CommandGroup heading="Shipments">
            {mockResults.shipments.map((item) => (
              <CommandItem key={item.id} className="flex items-center gap-3">
                {getIcon(item.type)}
                <div>
                  <p className="font-medium">#{item.id}</p>
                  <p className="text-xs text-muted-foreground">{item.carrier} · {item.status}</p>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandGroup heading="Containers">
            {mockResults.containers.map((item) => (
              <CommandItem key={item.id} className="flex items-center gap-3">
                {getIcon(item.type)}
                <div>
                  <p className="font-medium">{item.id}</p>
                  <p className="text-xs text-muted-foreground">{item.location} · {item.status}</p>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandGroup heading="Documents">
            {mockResults.documents.map((item) => (
              <CommandItem key={item.id} className="flex items-center gap-3">
                {getIcon(item.type)}
                <div>
                  <p className="font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.id} · {item.shipment}</p>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandGroup heading="Warehouse Receipts">
            {mockResults.warehouseReceipts.map((item) => (
              <CommandItem key={item.id} className="flex items-center gap-3">
                {getIcon(item.type)}
                <div>
                  <p className="font-medium">{item.id}</p>
                  <p className="text-xs text-muted-foreground">{item.details}</p>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
