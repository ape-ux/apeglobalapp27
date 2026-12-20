import { useState, useCallback } from 'react';
import {
  FileText,
  Plus,
  Loader2,
  Truck,
  Clock,
  DollarSign,
  Package,
  MapPin,
  ArrowRight,
  Bookmark,
  ShoppingCart,
  Navigation,
  Shield,
  ShieldAlert,
  Zap,
  TrendingDown,
  Info,
  History,
  Trash2,
  Eye,
  Calendar,
  ChevronDown,
  ChevronUp,
  FileBarChart,
  Map,
  Calculator,
  X,
  Home,
  AlertTriangle,
  Warehouse,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';
import { xano } from '@/lib/xano';
import { useQuotesStore, useActivitiesStore, type SavedQuote } from '@/hooks/useShippingStore';
import { ZipCodeInput } from '@/components/maps/ZipCodeInput';
import { RouteMap } from '@/components/maps/RouteMap';
import { calculateFreightClass, getFreightClasses } from '@/lib/freightClass';
import type { ZipCodeResult } from '@/hooks/useGoogleMaps';
import type { RateQuoteRequest, QuoteResult, QuoteApiResponse, Commodity } from '@/types/shipping';

const FREIGHT_CLASSES = getFreightClasses();

interface CommodityItem {
  id: string;
  weight: string;
  pieces: string;
  length: string;
  width: string;
  height: string;
  freightClass: string;
  description: string;
  handlingQuantity: string;
  hazmat: boolean;
}

interface AccessorialOptions {
  cfsPickup: boolean;
  residential: boolean;
  liftGate: boolean;
  appointment: boolean;
}

interface QuoteFormData {
  originZip: string;
  originCity: string;
  originState: string;
  destinationZip: string;
  destinationCity: string;
  destinationState: string;
  weight: string;
  pieces: string;
  length: string;
  width: string;
  height: string;
  freightClass: string;
  description: string;
  handlingQuantity: string;
}

const createInitialCommodity = (): CommodityItem => ({
  id: crypto.randomUUID(),
  weight: '',
  pieces: '1',
  length: '48',
  width: '40',
  height: '48',
  freightClass: '70',
  description: 'General Freight',
  handlingQuantity: '1',
  hazmat: false,
});

const initialAccessorials: AccessorialOptions = {
  cfsPickup: false,
  residential: false,
  liftGate: false,
  appointment: false,
};

const initialFormData: QuoteFormData = {
  originZip: '',
  originCity: '',
  originState: '',
  destinationZip: '',
  destinationCity: '',
  destinationState: '',
  weight: '',
  pieces: '1',
  length: '48',
  width: '40',
  height: '48',
  freightClass: '70',
  description: 'General Freight',
  handlingQuantity: '1',
};

export default function QuotesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [formData, setFormData] = useState<QuoteFormData>(initialFormData);
  const [commodities, setCommodities] = useState<CommodityItem[]>([createInitialCommodity()]);
  const [accessorials, setAccessorials] = useState<AccessorialOptions>(initialAccessorials);
  const [currentQuote, setCurrentQuote] = useState<SavedQuote | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [deleteQuoteId, setDeleteQuoteId] = useState<string | null>(null);
  const [expandedHistory, setExpandedHistory] = useState<string[]>([]);

  const { quotes, addQuote, saveRateToQuote, deleteQuote, updateQuoteStatus } = useQuotesStore();
  const { addActivity } = useActivitiesStore();

  const handleInputChange = (field: keyof QuoteFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleOriginLocationResolved = useCallback((location: ZipCodeResult) => {
    setFormData((prev) => ({
      ...prev,
      originCity: location.city,
      originState: location.state,
    }));
  }, []);

  const handleDestinationLocationResolved = useCallback((location: ZipCodeResult) => {
    setFormData((prev) => ({
      ...prev,
      destinationCity: location.city,
      destinationState: location.state,
    }));
  }, []);

  // Commodity management functions
  const handleCommodityChange = (commodityId: string, field: keyof CommodityItem, value: string | boolean) => {
    setCommodities(prev => prev.map(c =>
      c.id === commodityId ? { ...c, [field]: value } : c
    ));
  };

  const addCommodity = () => {
    setCommodities(prev => [...prev, createInitialCommodity()]);
  };

  const removeCommodity = (commodityId: string) => {
    if (commodities.length > 1) {
      setCommodities(prev => prev.filter(c => c.id !== commodityId));
    }
  };

  // Calculate freight class for a specific commodity
  const calculateCommodityFreightClass = (commodity: CommodityItem) => {
    const weight = parseFloat(commodity.weight);
    const length = parseFloat(commodity.length);
    const width = parseFloat(commodity.width);
    const height = parseFloat(commodity.height);
    const pieces = parseInt(commodity.pieces) || 1;

    if (weight > 0 && length > 0 && width > 0 && height > 0) {
      return calculateFreightClass(weight, length, width, height, pieces);
    }
    return null;
  };

  // Get accessorial codes array for API request
  const getAccessorialCodes = (): string[] => {
    const codes: string[] = [];
    if (accessorials.cfsPickup) codes.push('CFS');
    if (accessorials.residential) codes.push('RES');
    if (accessorials.liftGate) codes.push('LFT');
    if (accessorials.appointment) codes.push('APT');
    return codes;
  };

  const handleGetQuotes = async () => {
    // Validate origin/destination
    if (!formData.originZip || !formData.destinationZip) {
      toast.error('Please fill in required fields: Origin ZIP and Destination ZIP');
      return;
    }

    // Validate at least one commodity has weight
    const validCommodities = commodities.filter(c => parseFloat(c.weight) > 0);
    if (validCommodities.length === 0) {
      toast.error('Please add at least one item with a valid weight');
      return;
    }

    setIsLoading(true);
    setLoadingMessage('Connecting to carriers...');
    setElapsedTime(0);
    setCurrentQuote(null);

    const startTime = Date.now();
    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    const messages = [
      'Connecting to carriers...',
      'Fetching rates from multiple carriers...',
      'Calculating transit times...',
      'Comparing pricing options...',
      'Almost there...',
    ];
    let messageIndex = 0;
    const messageInterval = setInterval(() => {
      messageIndex = (messageIndex + 1) % messages.length;
      setLoadingMessage(messages[messageIndex]);
    }, 8000);

    try {
      // Build commodities array from state
      const apiCommodities: Commodity[] = validCommodities.map(c => ({
        HandlingQuantity: parseInt(c.handlingQuantity) || 1,
        PackagingType: 120,
        Length: parseFloat(c.length) || 48,
        Width: parseFloat(c.width) || 40,
        Height: parseFloat(c.height) || 48,
        WeightTotal: parseFloat(c.weight),
        HazardousMaterial: c.hazmat,
        PiecesTotal: parseInt(c.pieces) || 1,
        FreightClass: parseFloat(c.freightClass) || 70,
        Description: c.description || 'General Freight',
      }));

      // Calculate total weight for form data storage
      const totalWeight = validCommodities.reduce((sum, c) => sum + (parseFloat(c.weight) || 0), 0);
      const totalPieces = validCommodities.reduce((sum, c) => sum + (parseInt(c.pieces) || 1), 0);

      const request: RateQuoteRequest = {
        OriginZipCode: formData.originZip,
        OriginCountry: 1,
        DestinationZipCode: formData.destinationZip,
        DestinationCountry: 1,
        WeightUnits: 'lb',
        DimensionUnits: 'in',
        AccessorialCodes: getAccessorialCodes(),
        LegacySupport: false,
        CustomerReferenceNumber: '10325638',
        Commodities: apiCommodities,
      };

      const response = await xano.getRateQuote(request);

      // Save quote to store
      const savedQuote = addQuote(response, {
        originZip: formData.originZip,
        destinationZip: formData.destinationZip,
        weight: totalWeight.toString(),
        pieces: totalPieces.toString(),
        description: validCommodities.map(c => c.description).join(', '),
      });

      setCurrentQuote(savedQuote);
      setIsDialogOpen(false);

      // Add activity
      addActivity(
        'quote_requested',
        'New Quote Requested',
        `${formData.originZip} → ${formData.destinationZip}`,
        {
          quoteId: response.quote_id,
          origin: formData.originZip,
          destination: formData.destinationZip,
          amount: response.cheapest_rate?.priceTotal,
        }
      );

      toast.success(`Found ${response.ShipmentRates?.length || 0} quotes!`);
    } catch (error) {
      console.error('Error getting quotes:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to get quotes');
    } finally {
      clearInterval(interval);
      clearInterval(messageInterval);
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSaveRate = (quoteId: string, rate: QuoteResult) => {
    saveRateToQuote(quoteId, rate);
    addActivity(
      'quote_saved',
      'Rate Saved',
      `${rate.carrierName} - ${formatCurrency(rate.priceTotal)}`,
      {
        carrierName: rate.carrierName,
        amount: rate.priceTotal,
      }
    );
    toast.success('Rate saved!');
  };

  const handleBookQuote = (quote: SavedQuote, rate: QuoteResult) => {
    updateQuoteStatus(quote.id, 'booked');
    sessionStorage.setItem(
      'selectedQuote',
      JSON.stringify({
        ...rate,
        quote_result_id: rate.quote_result_id || rate.db_id,
        origin: quote.quoteResponse.origin?.zip || quote.formData.originZip,
        destination: quote.quoteResponse.destination?.zip || quote.formData.destinationZip,
        weight: quote.formData.weight,
        pieces: quote.formData.pieces,
        description: quote.formData.description,
      })
    );
    window.location.href = '/app/shipments?book=true';
  };

  const handleDeleteQuote = (quoteId: string) => {
    deleteQuote(quoteId);
    if (currentQuote?.id === quoteId) {
      setCurrentQuote(null);
    }
    setDeleteQuoteId(null);
    toast.success('Quote deleted');
  };

  const handleViewQuote = (quote: SavedQuote) => {
    setCurrentQuote(quote);
  };

  const toggleHistoryExpand = (quoteId: string) => {
    setExpandedHistory(prev =>
      prev.includes(quoteId)
        ? prev.filter(id => id !== quoteId)
        : [...prev, quoteId]
    );
  };

  const isCheapest = (quote: SavedQuote, rate: QuoteResult) => {
    return quote.quoteResponse.cheapest_rate?.carrierSCAC === rate.carrierSCAC &&
           quote.quoteResponse.cheapest_rate?.priceTotal === rate.priceTotal;
  };

  const isFastest = (quote: SavedQuote, rate: QuoteResult) => {
    return quote.quoteResponse.fastest_rate?.carrierSCAC === rate.carrierSCAC &&
           quote.quoteResponse.fastest_rate?.transitTime === rate.transitTime;
  };

  const isRateSaved = (quote: SavedQuote, rate: QuoteResult) => {
    return quote.selectedRates.some(r => r.quote_result_id === rate.quote_result_id);
  };

  const rates = currentQuote?.quoteResponse.ShipmentRates || [];
  const activeQuotes = quotes.filter(q => q.status === 'active');
  const bookedQuotes = quotes.filter(q => q.status === 'booked');

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold flex items-center gap-2">
          <FileText className="h-6 w-6 text-primary" />
          Quotes
        </h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="hero">
              <Plus className="mr-2 h-4 w-4" />
              New Quote
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Get Rate Quote</DialogTitle>
              <DialogDescription>
                Enter shipment details to get rates from multiple carriers.
              </DialogDescription>
            </DialogHeader>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <div className="relative">
                  <Loader2 className="h-16 w-16 animate-spin text-primary" />
                  <Truck className="h-6 w-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <p className="text-lg font-medium text-center">{loadingMessage}</p>
                <p className="text-sm text-muted-foreground">This may take 30-60 seconds...</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span>Elapsed: {elapsedTime}s</span>
                </div>
                <div className="w-full max-w-xs bg-muted rounded-full h-2 overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all duration-1000 ease-linear"
                    style={{ width: `${Math.min((elapsedTime / 60) * 100, 95)}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-6 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <ZipCodeInput
                    id="originZip"
                    label="Origin ZIP Code"
                    value={formData.originZip}
                    onChange={(value) => handleInputChange('originZip', value)}
                    onLocationResolved={handleOriginLocationResolved}
                    required
                  />
                  <ZipCodeInput
                    id="destinationZip"
                    label="Destination ZIP Code"
                    value={formData.destinationZip}
                    onChange={(value) => handleInputChange('destinationZip', value)}
                    onLocationResolved={handleDestinationLocationResolved}
                    required
                  />
                </div>

                {/* Commodities Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-semibold flex items-center gap-2">
                      <Package className="h-4 w-4" />
                      Items ({commodities.length})
                    </Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={addCommodity}
                      className="h-8"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Item
                    </Button>
                  </div>

                  {commodities.map((commodity, index) => {
                    const calcClass = calculateCommodityFreightClass(commodity);
                    return (
                      <div key={commodity.id} className="p-4 border rounded-lg space-y-4 relative">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-muted-foreground">
                            Item {index + 1}
                          </span>
                          {commodities.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeCommodity(commodity.id)}
                              className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Weight (lbs) *</Label>
                            <Input
                              type="number"
                              placeholder="e.g., 500"
                              value={commodity.weight}
                              onChange={(e) => handleCommodityChange(commodity.id, 'weight', e.target.value)}
                              className="h-9"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Pieces</Label>
                            <Input
                              type="number"
                              placeholder="1"
                              value={commodity.pieces}
                              onChange={(e) => handleCommodityChange(commodity.id, 'pieces', e.target.value)}
                              className="h-9"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-4 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Length (in)</Label>
                            <Input
                              type="number"
                              placeholder="48"
                              value={commodity.length}
                              onChange={(e) => handleCommodityChange(commodity.id, 'length', e.target.value)}
                              className="h-9"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Width (in)</Label>
                            <Input
                              type="number"
                              placeholder="40"
                              value={commodity.width}
                              onChange={(e) => handleCommodityChange(commodity.id, 'width', e.target.value)}
                              className="h-9"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Height (in)</Label>
                            <Input
                              type="number"
                              placeholder="48"
                              value={commodity.height}
                              onChange={(e) => handleCommodityChange(commodity.id, 'height', e.target.value)}
                              className="h-9"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Handling Units</Label>
                            <Input
                              type="number"
                              placeholder="1"
                              value={commodity.handlingQuantity}
                              onChange={(e) => handleCommodityChange(commodity.id, 'handlingQuantity', e.target.value)}
                              className="h-9"
                            />
                          </div>
                        </div>

                        {/* Auto Freight Class Calculator for this commodity */}
                        {calcClass && (
                          <div className="p-2 bg-primary/5 border border-primary/20 rounded space-y-1">
                            <div className="flex items-center gap-2 text-xs">
                              <Calculator className="h-3 w-3 text-primary" />
                              <span className="text-muted-foreground">Auto-calculated:</span>
                              <span className="font-semibold text-primary">Class {calcClass.freightClass}</span>
                              <span className="text-muted-foreground">({calcClass.density} PCF)</span>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <Label className="text-xs">Freight Class</Label>
                            <Select
                              value={commodity.freightClass}
                              onValueChange={(value) => handleCommodityChange(commodity.id, 'freightClass', value)}
                            >
                              <SelectTrigger className="h-9">
                                <SelectValue placeholder="Select class" />
                              </SelectTrigger>
                              <SelectContent>
                                {FREIGHT_CLASSES.map((fc) => (
                                  <SelectItem key={fc.value} value={fc.value}>
                                    Class {fc.label}
                                    {calcClass && fc.value === calcClass.freightClass.toString() && ' (Recommended)'}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">Description</Label>
                            <Input
                              placeholder="General Freight"
                              value={commodity.description}
                              onChange={(e) => handleCommodityChange(commodity.id, 'description', e.target.value)}
                              className="h-9"
                            />
                          </div>
                        </div>

                        {/* Hazmat checkbox for this commodity */}
                        <div className="flex items-center gap-2">
                          <Checkbox
                            id={`hazmat-${commodity.id}`}
                            checked={commodity.hazmat}
                            onCheckedChange={(checked) => handleCommodityChange(commodity.id, 'hazmat', checked === true)}
                          />
                          <Label htmlFor={`hazmat-${commodity.id}`} className="text-xs flex items-center gap-1 cursor-pointer">
                            <AlertTriangle className="h-3 w-3 text-orange-500" />
                            Hazardous Material
                          </Label>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Separator />

                {/* Accessorials Section */}
                <div className="space-y-3">
                  <Label className="text-base font-semibold">Accessorials</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 p-2 border rounded hover:bg-muted/50 transition-colors">
                      <Checkbox
                        id="cfsPickup"
                        checked={accessorials.cfsPickup}
                        onCheckedChange={(checked) => setAccessorials(prev => ({ ...prev, cfsPickup: checked === true }))}
                      />
                      <Label htmlFor="cfsPickup" className="text-sm flex items-center gap-1 cursor-pointer flex-1">
                        <Warehouse className="h-4 w-4 text-blue-500" />
                        CFS Pickup
                      </Label>
                    </div>
                    <div className="flex items-center gap-2 p-2 border rounded hover:bg-muted/50 transition-colors">
                      <Checkbox
                        id="residential"
                        checked={accessorials.residential}
                        onCheckedChange={(checked) => setAccessorials(prev => ({ ...prev, residential: checked === true }))}
                      />
                      <Label htmlFor="residential" className="text-sm flex items-center gap-1 cursor-pointer flex-1">
                        <Home className="h-4 w-4 text-green-500" />
                        Residential
                      </Label>
                    </div>
                    <div className="flex items-center gap-2 p-2 border rounded hover:bg-muted/50 transition-colors">
                      <Checkbox
                        id="liftGate"
                        checked={accessorials.liftGate}
                        onCheckedChange={(checked) => setAccessorials(prev => ({ ...prev, liftGate: checked === true }))}
                      />
                      <Label htmlFor="liftGate" className="text-sm flex items-center gap-1 cursor-pointer flex-1">
                        <Truck className="h-4 w-4 text-purple-500" />
                        Lift Gate
                      </Label>
                    </div>
                    <div className="flex items-center gap-2 p-2 border rounded hover:bg-muted/50 transition-colors">
                      <Checkbox
                        id="appointment"
                        checked={accessorials.appointment}
                        onCheckedChange={(checked) => setAccessorials(prev => ({ ...prev, appointment: checked === true }))}
                      />
                      <Label htmlFor="appointment" className="text-sm flex items-center gap-1 cursor-pointer flex-1">
                        <Calendar className="h-4 w-4 text-orange-500" />
                        Appointment
                      </Label>
                    </div>
                  </div>
                </div>

                <Button variant="hero" className="w-full" onClick={handleGetQuotes} disabled={isLoading}>
                  Get Quotes
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="results" className="space-y-6">
        <TabsList>
          <TabsTrigger value="results">
            Current Results {currentQuote && `(${rates.length})`}
          </TabsTrigger>
          <TabsTrigger value="history">
            Quote History ({quotes.length})
          </TabsTrigger>
        </TabsList>

        {/* Current Results Tab */}
        <TabsContent value="results">
          {currentQuote && rates.length > 0 ? (
            <div className="space-y-6">
              {/* Summary Header */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="glass-card">
                  <CardHeader className="pb-2">
                    <CardDescription>Quote ID</CardDescription>
                    <CardTitle className="text-xl">#{currentQuote.quoteResponse.quote_id}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground truncate">
                      {currentQuote.quoteResponse.quote_request_id}
                    </p>
                  </CardContent>
                </Card>

                <Card className="glass-card">
                  <CardHeader className="pb-2">
                    <CardDescription className="flex items-center gap-1">
                      <Navigation className="h-4 w-4" />
                      Distance
                    </CardDescription>
                    <CardTitle className="text-xl">
                      {currentQuote.quoteResponse.distance_miles?.toFixed(1)} mi
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">
                      {currentQuote.quoteResponse.total_rates_returned} rates found
                    </p>
                  </CardContent>
                </Card>

                {currentQuote.quoteResponse.cheapest_rate && (
                  <Card className="glass-card border-green-500/30">
                    <CardHeader className="pb-2">
                      <CardDescription className="flex items-center gap-1">
                        <TrendingDown className="h-4 w-4 text-green-500" />
                        Cheapest
                      </CardDescription>
                      <CardTitle className="text-xl text-green-500">
                        {formatCurrency(currentQuote.quoteResponse.cheapest_rate.priceTotal)}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        {currentQuote.quoteResponse.cheapest_rate.carrierName}
                      </p>
                    </CardContent>
                  </Card>
                )}

                {currentQuote.quoteResponse.fastest_rate && (
                  <Card className="glass-card border-blue-500/30">
                    <CardHeader className="pb-2">
                      <CardDescription className="flex items-center gap-1">
                        <Zap className="h-4 w-4 text-blue-500" />
                        Fastest
                      </CardDescription>
                      <CardTitle className="text-xl text-blue-500">
                        {currentQuote.quoteResponse.fastest_rate.transitTime} days
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        {currentQuote.quoteResponse.fastest_rate.carrierName}
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Route Info with Map */}
              <Card className="glass-card overflow-hidden">
                <CardContent className="p-0">
                  {/* Route Map */}
                  {currentQuote.quoteResponse.origin?.latitude && currentQuote.quoteResponse.destination?.latitude && (
                    <RouteMap
                      origin={{
                        lat: currentQuote.quoteResponse.origin.latitude,
                        lng: currentQuote.quoteResponse.origin.longitude,
                        label: `Origin: ${currentQuote.quoteResponse.origin.zip}`,
                      }}
                      destination={{
                        lat: currentQuote.quoteResponse.destination.latitude,
                        lng: currentQuote.quoteResponse.destination.longitude,
                        label: `Destination: ${currentQuote.quoteResponse.destination.zip}`,
                      }}
                      className="h-[250px]"
                    />
                  )}

                  {/* Route Details */}
                  <div className="p-4">
                    <div className="flex flex-wrap items-center justify-center gap-4 text-sm md:text-base">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500" />
                        <div>
                          <span className="font-medium">{currentQuote.quoteResponse.origin?.zip}</span>
                          {currentQuote.quoteResponse.origin?.city && (
                            <span className="text-xs text-muted-foreground ml-1">
                              ({currentQuote.quoteResponse.origin.city}, {currentQuote.quoteResponse.origin.state})
                            </span>
                          )}
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground" />
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500" />
                        <div>
                          <span className="font-medium">{currentQuote.quoteResponse.destination?.zip}</span>
                          {currentQuote.quoteResponse.destination?.city && (
                            <span className="text-xs text-muted-foreground ml-1">
                              ({currentQuote.quoteResponse.destination.city}, {currentQuote.quoteResponse.destination.state})
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-muted-foreground">|</span>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Navigation className="h-4 w-4" />
                        <span>{currentQuote.quoteResponse.distance_miles?.toFixed(1)} mi</span>
                      </div>
                      <span className="text-muted-foreground">|</span>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Package className="h-4 w-4" />
                        <span>{currentQuote.formData.weight} lbs</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quote Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                <TooltipProvider>
                  {rates.slice(0, 12).map((rate, index) => {
                    const quoteId = rate.quote_result_id || rate.db_id || index;
                    const isSaved = isRateSaved(currentQuote, rate);
                    const cheapest = isCheapest(currentQuote, rate);
                    const fastest = isFastest(currentQuote, rate) && !cheapest;

                    return (
                      <Card
                        key={quoteId}
                        className={`glass-card relative overflow-hidden transition-all hover:scale-[1.02] ${
                          cheapest
                            ? 'border-green-500/50 shadow-green-500/20 shadow-lg'
                            : fastest
                            ? 'border-blue-500/50 shadow-blue-500/20 shadow-lg'
                            : ''
                        }`}
                      >
                        <div className="absolute top-2 right-2 flex gap-1">
                          {cheapest && (
                            <Badge className="bg-green-500/20 text-green-400 text-xs">
                              <TrendingDown className="h-3 w-3 mr-1" />
                              Cheapest
                            </Badge>
                          )}
                          {fastest && (
                            <Badge className="bg-blue-500/20 text-blue-400 text-xs">
                              <Zap className="h-3 w-3 mr-1" />
                              Fastest
                            </Badge>
                          )}
                        </div>

                        <CardHeader className="pb-2">
                          <div className="flex items-start gap-2">
                            <Truck className="h-5 w-5 text-primary mt-1" />
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-base truncate">
                                {rate.carrierName || 'Unknown Carrier'}
                              </CardTitle>
                              <CardDescription className="text-xs">
                                SCAC: {rate.carrierSCAC}
                              </CardDescription>
                            </div>
                          </div>
                        </CardHeader>

                        <CardContent className="space-y-3 pb-2">
                          <div className="text-center py-2 bg-muted/50 rounded-lg">
                            <p className="text-2xl font-bold text-primary">
                              {formatCurrency(rate.priceTotal)}
                            </p>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              <span>{rate.transitTime} days</span>
                            </div>
                            <div className="flex items-center gap-1">
                              {rate.tsaCompliance === 'TSA Compliant' ? (
                                <Shield className="h-3 w-3 text-green-500" />
                              ) : (
                                <ShieldAlert className="h-3 w-3 text-yellow-500" />
                              )}
                              <span className="truncate">{rate.tsaCompliance || 'N/A'}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Line Haul:</span>
                              <span className="ml-1">{formatCurrency(rate.priceLineHaul)}</span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">FSC:</span>
                              <span className="ml-1">{formatCurrency(rate.priceFuelSurcharge)}</span>
                            </div>
                          </div>

                          <div className="text-xs">
                            <span className="text-muted-foreground">Service:</span>
                            <span className="ml-1">{rate.serviceLevel || 'Standard'}</span>
                          </div>

                          {rate.tariffDescription && (
                            <div className="text-xs bg-muted/50 rounded px-2 py-1">
                              <div className="flex items-center gap-1 text-muted-foreground mb-0.5">
                                <FileBarChart className="h-3 w-3" />
                                <span>Tariff:</span>
                              </div>
                              <p className="font-medium text-foreground/80 line-clamp-2">
                                {rate.tariffDescription}
                              </p>
                            </div>
                          )}

                          {rate.priceAccessorials && rate.priceAccessorials.length > 0 && (
                            <div className="text-xs">
                              <span className="text-muted-foreground">Accessorials:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {rate.priceAccessorials.map((acc, i) => (
                                  <Badge key={i} variant="outline" className="text-[10px] px-1 py-0">
                                    {acc.accessorialCode}: {formatCurrency(acc.accessorialPrice)}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="text-[10px] text-muted-foreground space-y-0.5">
                            <p>Quote Result ID: {rate.quote_result_id || rate.db_id || 'N/A'}</p>
                            <p className="truncate">API Quote #: {rate.apiQuoteNumber || rate.api_quote_number || 'N/A'}</p>
                          </div>

                          {rate.pricingInstructions && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center gap-1 text-xs text-muted-foreground cursor-help">
                                  <Info className="h-3 w-3" />
                                  <span>Pricing instructions available</span>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent side="bottom" className="max-w-sm">
                                <p className="text-xs">{rate.pricingInstructions}</p>
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </CardContent>

                        <Separator />

                        <CardFooter className="pt-3 pb-3 gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className={`flex-1 ${isSaved ? 'bg-primary/10' : ''}`}
                            onClick={() => handleSaveRate(currentQuote.id, rate)}
                          >
                            <Bookmark className={`h-4 w-4 mr-1 ${isSaved ? 'fill-current' : ''}`} />
                            {isSaved ? 'Saved' : 'Save'}
                          </Button>
                          <Button
                            variant="hero"
                            size="sm"
                            className="flex-1"
                            onClick={() => handleBookQuote(currentQuote, rate)}
                          >
                            <ShoppingCart className="h-4 w-4 mr-1" />
                            Book
                          </Button>
                        </CardFooter>
                      </Card>
                    );
                  })}
                </TooltipProvider>
              </div>

              {rates.length > 12 && (
                <div className="text-center text-muted-foreground">
                  Showing top 12 of {rates.length} quotes
                </div>
              )}
            </div>
          ) : (
            <div className="glass-card p-12 text-center">
              <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Current Quote</h3>
              <p className="text-muted-foreground mb-6">
                Get started by requesting a new quote or view a previous quote from history.
              </p>
              <Button variant="hero" onClick={() => setIsDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Get Your First Quote
              </Button>
            </div>
          )}
        </TabsContent>

        {/* Quote History Tab */}
        <TabsContent value="history">
          {quotes.length > 0 ? (
            <div className="space-y-4">
              {/* Active Quotes */}
              {activeQuotes.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <FileText className="h-5 w-5 text-primary" />
                    Active Quotes ({activeQuotes.length})
                  </h3>
                  {activeQuotes.map((quote) => (
                    <QuoteHistoryCard
                      key={quote.id}
                      quote={quote}
                      isExpanded={expandedHistory.includes(quote.id)}
                      onToggleExpand={() => toggleHistoryExpand(quote.id)}
                      onView={() => handleViewQuote(quote)}
                      onDelete={() => setDeleteQuoteId(quote.id)}
                      onBookRate={(rate) => handleBookQuote(quote, rate)}
                      formatCurrency={formatCurrency}
                      formatDate={formatDate}
                    />
                  ))}
                </div>
              )}

              {/* Booked Quotes */}
              {bookedQuotes.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold flex items-center gap-2 mt-6">
                    <ShoppingCart className="h-5 w-5 text-green-500" />
                    Booked Quotes ({bookedQuotes.length})
                  </h3>
                  {bookedQuotes.map((quote) => (
                    <QuoteHistoryCard
                      key={quote.id}
                      quote={quote}
                      isExpanded={expandedHistory.includes(quote.id)}
                      onToggleExpand={() => toggleHistoryExpand(quote.id)}
                      onView={() => handleViewQuote(quote)}
                      onDelete={() => setDeleteQuoteId(quote.id)}
                      onBookRate={(rate) => handleBookQuote(quote, rate)}
                      formatCurrency={formatCurrency}
                      formatDate={formatDate}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="glass-card p-12 text-center">
              <History className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Quote History</h3>
              <p className="text-muted-foreground mb-6">
                Your quote history will appear here after you request quotes.
              </p>
              <Button variant="hero" onClick={() => setIsDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Get Your First Quote
              </Button>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteQuoteId} onOpenChange={() => setDeleteQuoteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Quote?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this quote from your history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteQuoteId && handleDeleteQuote(deleteQuoteId)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

// Quote History Card Component
function QuoteHistoryCard({
  quote,
  isExpanded,
  onToggleExpand,
  onView,
  onDelete,
  onBookRate,
  formatCurrency,
  formatDate,
}: {
  quote: SavedQuote;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onView: () => void;
  onDelete: () => void;
  onBookRate: (rate: QuoteResult) => void;
  formatCurrency: (amount: number) => string;
  formatDate: (timestamp: number) => string;
}) {
  return (
    <Card className="glass-card">
      <Collapsible open={isExpanded} onOpenChange={onToggleExpand}>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  Quote #{quote.quoteResponse.quote_id}
                  <Badge
                    variant="outline"
                    className={
                      quote.status === 'booked'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-primary/20 text-primary'
                    }
                  >
                    {quote.status}
                  </Badge>
                </CardTitle>
                <CardDescription className="flex items-center gap-2 text-xs">
                  <MapPin className="h-3 w-3" />
                  {quote.formData.originZip} → {quote.formData.destinationZip}
                  <span className="text-muted-foreground">|</span>
                  <Calendar className="h-3 w-3" />
                  {formatDate(quote.createdAt)}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={onView}>
                <Eye className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={onDelete}>
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm">
                  {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </CollapsibleTrigger>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pb-2">
          <div className="flex flex-wrap gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Weight:</span>
              <span className="ml-1 font-medium">{quote.formData.weight} lbs</span>
            </div>
            <div>
              <span className="text-muted-foreground">Rates:</span>
              <span className="ml-1 font-medium">{quote.quoteResponse.ShipmentRates?.length || 0}</span>
            </div>
            {quote.quoteResponse.cheapest_rate && (
              <div>
                <span className="text-muted-foreground">Best Price:</span>
                <span className="ml-1 font-medium text-green-500">
                  {formatCurrency(quote.quoteResponse.cheapest_rate.priceTotal)}
                </span>
              </div>
            )}
            {quote.selectedRates.length > 0 && (
              <div>
                <span className="text-muted-foreground">Saved Rates:</span>
                <span className="ml-1 font-medium">{quote.selectedRates.length}</span>
              </div>
            )}
          </div>
        </CardContent>

        <CollapsibleContent>
          <Separator className="my-2" />
          <CardContent className="pt-2">
            {quote.selectedRates.length > 0 ? (
              <div className="space-y-2">
                <p className="text-sm font-medium">Saved Rates:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {quote.selectedRates.map((rate, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 bg-muted/50 rounded-lg text-sm"
                    >
                      <div>
                        <p className="font-medium">{rate.carrierName}</p>
                        <p className="text-xs text-muted-foreground">
                          {rate.transitTime} days • {rate.carrierSCAC}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{formatCurrency(rate.priceTotal)}</span>
                        {quote.status !== 'booked' && (
                          <Button size="sm" variant="hero" onClick={() => onBookRate(rate)}>
                            Book
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No rates saved. Click "View" to see all rates and save your favorites.
              </p>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
