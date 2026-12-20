import { Download } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LCLRateExport } from '@/components/lcl/LCLRateExport';
import { LCLSubNav } from '@/components/lcl/LCLSubNav';

export default function LCLExport() {
  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        <LCLSubNav />
        <div className="p-6">
          <div className="max-w-[1400px] mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Download className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Export Rate Quotes</h1>
                <p className="text-muted-foreground">Generate professional PDF or Excel rate quotes</p>
              </div>
            </div>

            {/* Export Component */}
            <LCLRateExport />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
