import { Upload } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { LCLRateUpload } from '@/components/lcl/LCLRateUpload';
import { LCLSubNav } from '@/components/lcl/LCLSubNav';

export default function LCLUpload() {
  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        <LCLSubNav />
        <div className="p-6">
          <div className="max-w-[1400px] mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Upload className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Upload Rate Files</h1>
                <p className="text-muted-foreground">Import rate agreements from Excel or CSV files</p>
              </div>
            </div>

            {/* Upload Component */}
            <LCLRateUpload />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
