import { useState, useEffect } from 'react';
import { Truck, Clock, ChevronRight, ChevronLeft, Loader2, RefreshCw, Check, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { BookingFormData } from '@/pages/NewBooking';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Props {
  formData: BookingFormData;
  updateFormData: (updates: Partial<BookingFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

interface AccessorialCharge {
  code: string;
  price: number;
}

interface RateQuote {
  id: string;
  carrier: string;
  scac: string;
  carrierLogo?: string;
  service: string;
  serviceLevel: string;
  tariffDescription: string;
  transitDays: number;
  deliveryDate: string;
  linehaul: number;
  fuelSurcharge: number;
  accessorials: AccessorialCharge[];
  accessorialsTotal: number;
  totalPrice: number;
  rating: number;
  guaranteed: boolean;
  apiQuoteNumber?: string;
  pricingInstructions?: string;
}

export function BookingRateResults({ formData, updateFormData, onNext, onBack }: Props) {
  const [loading, setLoading] = useState(true);
  const [quotes, setQuotes] = useState<RateQuote[]>([]);
  const [sortBy, setSortBy] = useState<'price' | 'transit' | 'rating'>('price');

  useEffect(() => {
    fetchRates();
  }, []);

  const fetchRates = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('get-shipping-rates', {
        body: {
          origin: {
            zip: formData.origin.zip,
            city: formData.origin.city,
            state: formData.origin.state,
            country: formData.origin.country,
          },
          destination: {
            zip: formData.destination.zip,
            city: formData.destination.city,
            state: formData.destination.state,
            country: formData.destination.country,
          },
          cargo: {
            weight: formData.cargo.weight,
            weightUnit: formData.cargo.weightUnit,
            pieces: formData.cargo.pieces,
            pallets: formData.cargo.pallets,
            length: formData.cargo.length,
            width: formData.cargo.width,
            height: formData.cargo.height,
            dimUnit: formData.cargo.dimUnit,
            freightClass: formData.cargo.freightClass,
            hazmat: formData.cargo.hazmat,
            liftgate: formData.cargo.liftgate,
            residential: formData.cargo.residential,
            appointment: formData.cargo.appointment,
            insideDelivery: formData.cargo.insideDelivery,
            limitedAccess: formData.cargo.limitedAccess,
          },
          mode: formData.mode,
          pickupDate: formData.origin.pickupDate?.toISOString(),
        },
      });

      if (error) throw error;
      
      // Take first 8 quotes
      const ratesData = data?.quotes || [];
      setQuotes(ratesData.slice(0, 8));
      
      if (ratesData.length > 0) {
        toast.success(`Found ${Math.min(ratesData.length, 8)} carrier rates`);
      }
    } catch (error) {
      console.error('Error fetching rates:', error);
      toast.error('Failed to fetch live rates, showing sample rates');
      setQuotes([]);
    } finally {
      setLoading(false);
    }
  };

  const sortedQuotes = [...quotes].sort((a, b) => {
    switch (sortBy) {
      case 'price': return a.totalPrice - b.totalPrice;
      case 'transit': return a.transitDays - b.transitDays;
      case 'rating': return b.rating - a.rating;
      default: return 0;
    }
  });

  const selectQuote = (quote: RateQuote) => {
    updateFormData({ selectedQuote: quote });
  };

  const isSelected = (quote: RateQuote) => formData.selectedQuote?.id === quote.id;

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-foreground mb-2">Rate Results</h2>
        <p className="text-muted-foreground">
          {formData.origin.city}, {formData.origin.state} → {formData.destination.city}, {formData.destination.state}
          <span className="mx-2">•</span>
          {formData.cargo.weight} {formData.cargo.weightUnit}
        </p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
          <p className="text-muted-foreground">Fetching rates from carriers...</p>
        </div>
      ) : quotes.length === 0 ? (
        <div className="text-center py-20">
          <Truck className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No rates available</h3>
          <p className="text-muted-foreground mb-4">Unable to retrieve carrier rates for this lane.</p>
          <Button onClick={fetchRates}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        </div>
      ) : (
        <>
          {/* Sort Controls */}
          <div className="flex justify-between items-center mb-6 max-w-5xl mx-auto">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Sort by:</span>
              <div className="flex gap-1">
                {[
                  { key: 'price', label: 'Price' },
                  { key: 'transit', label: 'Transit' },
                  { key: 'rating', label: 'Rating' },
                ].map((option) => (
                  <Button
                    key={option.key}
                    variant={sortBy === option.key ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSortBy(option.key as any)}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">{quotes.length} carriers</span>
              <Button variant="outline" size="sm" onClick={fetchRates}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </div>
          </div>

          {/* Quote Cards - Grid Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-5xl mx-auto">
            {sortedQuotes.map((quote, index) => (
              <Card
                key={quote.id}
                className={`p-4 cursor-pointer transition-all hover:shadow-lg ${
                  isSelected(quote)
                    ? 'ring-2 ring-primary bg-primary/5'
                    : 'hover:border-primary/50'
                }`}
                onClick={() => selectQuote(quote)}
              >
                <div className="flex items-start justify-between gap-4">
                  {/* Left: Carrier Info */}
                  <div className="flex items-start gap-3 flex-1">
                    {/* Carrier Logo */}
                    <div className="relative shrink-0">
                      <img 
                        src={quote.carrierLogo || `https://ui-avatars.com/api/?name=${encodeURIComponent(quote.carrier)}&background=0066cc&color=fff&size=48&bold=true`}
                        alt={`${quote.carrier} logo`}
                        className="w-12 h-12 rounded-lg object-contain bg-background border border-border"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(quote.carrier)}&background=0066cc&color=fff&size=48&bold=true`;
                        }}
                      />
                      {/* Rank Badge */}
                      <div className={`absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        index === 0 ? 'bg-success text-success-foreground' : 'bg-muted text-muted-foreground'
                      }`}>
                        {index + 1}
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-foreground truncate">{quote.carrier}</h4>
                        <Badge variant="outline" className="text-xs font-mono shrink-0">
                          {quote.scac}
                        </Badge>
                        <Badge variant="secondary" className="text-xs shrink-0">
                          {quote.serviceLevel}
                        </Badge>
                      </div>
                      
                      {/* Tariff Description */}
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1" title={quote.tariffDescription}>
                        {quote.tariffDescription}
                      </p>
                      
                      {/* Transit Info */}
                      <div className="flex items-center gap-3 mt-2 text-sm">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{quote.transitDays} days</span>
                        </div>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-muted-foreground">{quote.deliveryDate}</span>
                        {quote.apiQuoteNumber && (
                          <>
                            <span className="text-muted-foreground">•</span>
                            <span className="text-xs text-muted-foreground font-mono">#{quote.apiQuoteNumber}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Price & Selection */}
                  <div className="text-right shrink-0">
                    <p className="text-2xl font-bold text-foreground">${quote.totalPrice.toFixed(2)}</p>
                    
                    {/* Price Breakdown */}
                    <div className="text-xs text-muted-foreground mt-1 space-y-0.5">
                      <div className="flex justify-between gap-2">
                        <span>Linehaul:</span>
                        <span>${quote.linehaul.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>FSC:</span>
                        <span>${quote.fuelSurcharge.toFixed(2)}</span>
                      </div>
                      {quote.accessorials.length > 0 && quote.accessorials.map((acc, i) => (
                        <div key={i} className="flex justify-between gap-2">
                          <span>{acc.code}:</span>
                          <span>${acc.price.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>

                    {/* Pricing Instructions Tooltip */}
                    {quote.pricingInstructions && (
                      <Tooltip>
                        <TooltipTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <button className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 mt-2 ml-auto">
                            <Info className="h-3.5 w-3.5" />
                            <span>Details</span>
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="left" className="max-w-xs p-3 text-xs" onClick={(e) => e.stopPropagation()}>
                          <p className="whitespace-pre-wrap">{quote.pricingInstructions}</p>
                        </TooltipContent>
                      </Tooltip>
                    )}

                    {/* Selection Indicator */}
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-2 ml-auto ${
                      isSelected(quote) ? 'border-primary bg-primary' : 'border-muted-foreground'
                    }`}>
                      {isSelected(quote) && <Check className="h-3 w-3 text-primary-foreground" />}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      <div className="flex justify-center gap-4 mt-8">
        <Button variant="outline" size="lg" onClick={onBack}>
          <ChevronLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button 
          size="lg" 
          onClick={onNext} 
          disabled={!formData.selectedQuote || loading} 
          className="bg-primary hover:bg-primary/90"
        >
          Book Selected Rate
          <ChevronRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
