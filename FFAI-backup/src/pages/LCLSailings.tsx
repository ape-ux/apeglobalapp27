import { useState } from 'react';
import { Calendar, Ship } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AppLayout } from '@/components/layout/AppLayout';
import { getUniquePOLs, getUniquePODs } from '@/data/lcl-rates';
import { LCLSailingSchedule } from '@/components/lcl/LCLSailingSchedule';
import { LCLSubNav } from '@/components/lcl/LCLSubNav';

export default function LCLSailings() {
  const [pol, setPol] = useState('');
  const [pod, setPod] = useState('');

  const pols = getUniquePOLs();
  const pods = getUniquePODs();

  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        <LCLSubNav />
        <div className="p-6">
          <div className="max-w-[1400px] mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Calendar className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">LCL Sailing Schedule</h1>
                <p className="text-muted-foreground">View upcoming sailing schedules and ETAs</p>
              </div>
            </div>

            {/* Route Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ship className="h-5 w-5" />
                  Select Route
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                  <div className="space-y-2">
                    <Label>Port of Loading (POL)</Label>
                    <Select value={pol} onValueChange={setPol}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select origin port" />
                      </SelectTrigger>
                      <SelectContent>
                        {pols.map(p => (
                          <SelectItem key={p} value={p}>{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Port of Discharge (POD)</Label>
                    <Select value={pod} onValueChange={setPod}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select destination" />
                      </SelectTrigger>
                      <SelectContent>
                        {pods.map(p => (
                          <SelectItem key={p} value={p}>{p}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Schedule */}
            <LCLSailingSchedule pol={pol} pod={pod} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
