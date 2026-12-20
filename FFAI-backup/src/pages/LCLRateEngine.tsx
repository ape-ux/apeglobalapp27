import { useState } from 'react';
import { Ship, Search, RefreshCw, Upload, Download, ArrowRightLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { AppLayout } from '@/components/layout/AppLayout';
import { getUniquePOLs, getUniquePODs, getUniqueCarriers } from '@/data/lcl-rates';
import { getExportUniquePOLs, getExportUniquePODs } from '@/data/lcl-export-rates';
import { searchLCLRates, LCLQuoteResult } from '@/lib/lcl-rating-engine';
import { LCLRateResults } from '@/components/lcl/LCLRateResults';
import { LCLSubNav } from '@/components/lcl/LCLSubNav';

export default function LCLRateEngine() {
  const [direction, setDirection] = useState<'import' | 'export'>('import');
  const [searchForm, setSearchForm] = useState({
    pol: '',
    pod: '',
    cbm: '',
    weight: '',
    carrier: '',
  });
  const [quoteResults, setQuoteResults] = useState<LCLQuoteResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const pols = direction === 'import' ? getUniquePOLs() : getExportUniquePOLs();
  const pods = direction === 'import' ? getUniquePODs() : getExportUniquePODs();
  const carriers = getUniqueCarriers();

  const handleSearch = () => {
    if (!searchForm.pol || !searchForm.pod) return;
    
    setIsSearching(true);
    setHasSearched(true);
    
    setTimeout(() => {
      const results = searchLCLRates({
        pol: searchForm.pol,
        pod: searchForm.pod,
        cbm: parseFloat(searchForm.cbm) || 1,
        weight: parseFloat(searchForm.weight) || 500,
        carrier: searchForm.carrier || undefined,
      });
      setQuoteResults(results);
      setIsSearching(false);
    }, 500);
  };

  const handleClear = () => {
    setSearchForm({ pol: '', pod: '', cbm: '', weight: '', carrier: '' });
    setQuoteResults([]);
    setHasSearched(false);
  };

  const handleDirectionChange = (newDirection: 'import' | 'export') => {
    setDirection(newDirection);
    setSearchForm({ pol: '', pod: '', cbm: '', weight: '', carrier: '' });
    setQuoteResults([]);
    setHasSearched(false);
  };

  return (
    <AppLayout>
      <div className="min-h-screen bg-background">
        <LCLSubNav />
        <div className="p-6">
          <div className="max-w-[1400px] mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-primary/10">
                  <Ship className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">LCL Rate Engine</h1>
                  <p className="text-muted-foreground">Search and compare LCL shipping rates</p>
                </div>
              </div>
              <Badge variant="outline" className="text-sm">
                Amass Rate Agreement 2025
              </Badge>
            </div>

            {/* Direction Toggle & Search Form */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Search className="h-5 w-5" />
                    Rate Search
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={direction === 'import' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleDirectionChange('import')}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Import
                    </Button>
                    <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
                    <Button
                      variant={direction === 'export' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleDirectionChange('export')}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
                  <div className="space-y-2">
                    <Label>Port of Loading (POL)</Label>
                    <Select value={searchForm.pol} onValueChange={(v) => setSearchForm(prev => ({ ...prev, pol: v }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select origin port" />
                      </SelectTrigger>
                      <SelectContent>
                        {pols.map(pol => (
                          <SelectItem key={pol} value={pol}>{pol}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Port of Discharge (POD)</Label>
                    <Select value={searchForm.pod} onValueChange={(v) => setSearchForm(prev => ({ ...prev, pod: v }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select destination" />
                      </SelectTrigger>
                      <SelectContent>
                        {pods.map(pod => (
                          <SelectItem key={pod} value={pod}>{pod}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Volume (CBM)</Label>
                    <Input
                      type="number"
                      placeholder="e.g., 5"
                      value={searchForm.cbm}
                      onChange={(e) => setSearchForm(prev => ({ ...prev, cbm: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Weight (KG)</Label>
                    <Input
                      type="number"
                      placeholder="e.g., 1000"
                      value={searchForm.weight}
                      onChange={(e) => setSearchForm(prev => ({ ...prev, weight: e.target.value }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Carrier (Optional)</Label>
                    <Select value={searchForm.carrier || 'all'} onValueChange={(v) => setSearchForm(prev => ({ ...prev, carrier: v === 'all' ? '' : v }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Any carrier" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Any Carrier</SelectItem>
                        {carriers.map(carrier => (
                          <SelectItem key={carrier} value={carrier}>{carrier}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-end gap-2">
                    <Button onClick={handleSearch} disabled={isSearching || !searchForm.pol || !searchForm.pod} className="flex-1">
                      {isSearching ? (
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4 mr-2" />
                      )}
                      Search Rates
                    </Button>
                    <Button variant="outline" onClick={handleClear}>
                      Clear
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Results */}
            <LCLRateResults 
              results={quoteResults} 
              isLoading={isSearching} 
              hasSearched={hasSearched}
              searchForm={searchForm}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
