import { Package } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { CFSInventory as CFSInventoryComponent } from '@/components/lcl/CFSInventory';
import { LCLSubNav } from '@/components/lcl/LCLSubNav';

export default function CFSInventory() {
  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        <LCLSubNav />
        <div className="p-6">
          <div className="max-w-[1400px] mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Package className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">CFS Inventory</h1>
                <p className="text-muted-foreground">Warehouse receipts and cargo inventory management</p>
              </div>
            </div>

            {/* Inventory Component */}
            <CFSInventoryComponent />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
