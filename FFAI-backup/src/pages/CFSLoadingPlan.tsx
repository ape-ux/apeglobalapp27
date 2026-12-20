import { Boxes } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingPlan } from '@/components/lcl/LoadingPlan';
import { LCLSubNav } from '@/components/lcl/LCLSubNav';

export default function CFSLoadingPlan() {
  const [searchParams] = useSearchParams();
  const consolidationId = searchParams.get('consolidation');

  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        <LCLSubNav />
        <div className="p-6">
          <div className="max-w-[1400px] mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Boxes className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">CFS Loading Plan</h1>
                <p className="text-muted-foreground">Container consolidation and loading plans</p>
              </div>
            </div>

            {/* Loading Plan Component */}
            <LoadingPlan consolidationId={consolidationId || undefined} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
