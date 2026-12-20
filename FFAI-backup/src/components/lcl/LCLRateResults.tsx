import { useState } from 'react';
import { Ship, Clock, Package, Anchor, Calendar, ArrowRight, Check } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LCLQuoteResult, formatCurrency, formatDate } from '@/lib/lcl-rating-engine';
import { LCLBookingDialog } from './LCLBookingDialog';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';

interface LCLRateResultsProps {
  results: LCLQuoteResult[];
  isLoading: boolean;
  hasSearched: boolean;
  searchForm: {
    pol: string;
    pod: string;
    cbm: string;
    weight: string;
  };
}

export function LCLRateResults({ results, isLoading, hasSearched, searchForm }: LCLRateResultsProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedQuote, setSelectedQuote] = useState<LCLQuoteResult | null>(null);
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);

  const handleBookNow = (quote: LCLQuoteResult) => {
    if (!user) {
      navigate('/auth');
      return;
    }
    setSelectedQuote(quote);
    setIsBookingDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
          <p className="text-muted-foreground">Searching rates...</p>
        </div>
      </div>
    );
  }

  if (!hasSearched) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <Ship className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">Search for LCL Rates</h3>
          <p className="text-muted-foreground text-center max-w-md">
            Enter your origin port, destination port, volume, and weight to get instant rate quotes from our carriers.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (results.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <Package className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-semibold text-muted-foreground mb-2">No Rates Found</h3>
          <p className="text-muted-foreground text-center max-w-md">
            No rates available for {searchForm.pol} to {searchForm.pod}. Try adjusting your search criteria.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Found <strong>{results.length}</strong> rate options for {searchForm.pol} → {searchForm.pod}
          </p>
          <Badge variant="secondary">
            {parseFloat(searchForm.cbm) || 1} CBM / {parseFloat(searchForm.weight) || 500} KG
          </Badge>
        </div>

        <div className="grid gap-4">
          {results.map((result, index) => (
            <Card 
              key={`${result.rate.id}-${result.sailing.carrier}-${index}`}
              className={`transition-all hover:shadow-lg ${index === 0 ? 'ring-2 ring-primary' : ''}`}
            >
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  {/* Route & Carrier Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <Anchor className="h-4 w-4 text-muted-foreground" />
                        <span className="font-semibold">{result.rate.pol}</span>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                      <div className="flex items-center gap-2">
                        <Anchor className="h-4 w-4 text-muted-foreground" />
                        <span className="font-semibold">{result.rate.pod}</span>
                      </div>
                      {index === 0 && (
                        <Badge className="bg-green-600 text-white ml-2">Best Rate</Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Ship className="h-4 w-4 text-primary" />
                        <span className="font-medium">{result.sailing.carrier}</span>
                      </div>
                      <Badge variant="outline">{result.rate.service}</Badge>
                      <Badge variant="secondary">{result.rate.country}</Badge>
                    </div>
                  </div>

                  {/* Transit Info */}
                  <div className="flex flex-col sm:flex-row gap-4 lg:gap-8">
                    <div className="text-center px-4 py-2 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                        <Clock className="h-3 w-3" />
                        <span className="text-xs">Transit</span>
                      </div>
                      <p className="font-bold text-lg">{result.sailing.transitDays} days</p>
                    </div>

                    <div className="text-center px-4 py-2 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                        <Calendar className="h-3 w-3" />
                        <span className="text-xs">Cutoff</span>
                      </div>
                      <p className="font-bold text-sm">{formatDate(result.nextCutoff)}</p>
                    </div>

                    <div className="text-center px-4 py-2 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                        <Calendar className="h-3 w-3" />
                        <span className="text-xs">ETA</span>
                      </div>
                      <p className="font-bold text-sm">{formatDate(result.estimatedArrival)}</p>
                    </div>
                  </div>

                  {/* Price & Action */}
                  <div className="flex flex-col items-end gap-2">
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">
                        {formatCurrency(result.calculatedRate)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {result.chargeType === 'W' ? 'Weight' : 'Measure'} • {result.revenueWeight.toFixed(2)} RT
                      </p>
                      <p className="text-xs text-muted-foreground">
                        ${result.rate.perCbm}/CBM • ${result.rate.perTon}/TON
                      </p>
                    </div>
                    <Button 
                      size="sm" 
                      className="w-full lg:w-auto"
                      onClick={() => handleBookNow(result)}
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Book Now
                    </Button>
                  </div>
                </div>

                {/* Schedule Details */}
                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                    <div>
                      <span className="text-xs">Cutoff:</span>
                      <span className="ml-1 font-medium text-foreground">{result.sailing.cutoff}</span>
                    </div>
                    <div>
                      <span className="text-xs">Departs:</span>
                      <span className="ml-1 font-medium text-foreground">{result.sailing.departs}</span>
                    </div>
                    <div>
                      <span className="text-xs">Arrives:</span>
                      <span className="ml-1 font-medium text-foreground">{result.sailing.arrives}</span>
                    </div>
                    <div>
                      <span className="text-xs">Frequency:</span>
                      <span className="ml-1 font-medium text-foreground">{result.rate.frequency}</span>
                    </div>
                    <div>
                      <span className="text-xs">Min CBM:</span>
                      <span className="ml-1 font-medium text-foreground">{result.rate.minCbm}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <LCLBookingDialog
        open={isBookingDialogOpen}
        onOpenChange={setIsBookingDialogOpen}
        quote={selectedQuote}
        searchForm={searchForm}
      />
    </>
  );
}