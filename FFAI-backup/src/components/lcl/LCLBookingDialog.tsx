import { useState } from 'react';
import { Ship, MapPin, Package, Calendar, CreditCard, Loader2, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { LCLQuoteResult, formatCurrency, formatDate } from '@/lib/lcl-rating-engine';
import { useNavigate } from 'react-router-dom';

interface LCLBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quote: LCLQuoteResult | null;
  searchForm: {
    pol: string;
    pod: string;
    cbm: string;
    weight: string;
  };
}

export function LCLBookingDialog({ open, onOpenChange, quote, searchForm }: LCLBookingDialogProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [shipmentNumber, setShipmentNumber] = useState<string | null>(null);
  
  // Form state for additional booking details
  const [formData, setFormData] = useState({
    originContact: '',
    originPhone: '',
    destinationContact: '',
    destinationPhone: '',
    commodityDescription: '',
    specialInstructions: '',
  });

  if (!quote) return null;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleBook = async () => {
    if (!user) {
      toast({
        title: 'Authentication required',
        description: 'Please log in to book a shipment.',
        variant: 'destructive',
      });
      navigate('/auth');
      return;
    }

    setIsBooking(true);

    try {
      const cbmValue = parseFloat(searchForm.cbm) || 1;
      const weightValue = parseFloat(searchForm.weight) || 500;
      
      // Create shipment record
      const { data, error } = await supabase.from('shipments').insert([{
        user_id: user.id,
        shipment_number: `LCL-${Date.now()}`, // Temporary, will be overwritten by trigger
        mode: 'ocean' as const,
        status: 'booked' as const,
        carrier_name: quote.sailing.carrier,
        quoted_price: quote.calculatedRate,
        origin_address: quote.rate.pol,
        origin_city: quote.rate.pol,
        origin_country: quote.rate.country,
        origin_zip: '00000',
        origin_contact: formData.originContact || null,
        origin_phone: formData.originPhone || null,
        destination_address: quote.rate.pod,
        destination_city: quote.rate.pod,
        destination_country: 'US',
        destination_zip: '00000',
        destination_contact: formData.destinationContact || null,
        destination_phone: formData.destinationPhone || null,
        estimated_delivery: quote.estimatedArrival.toISOString().split('T')[0],
        pickup_date: quote.nextDeparture.toISOString().split('T')[0],
        weight_lbs: Math.round(weightValue * 2.20462),
        commodity_description: formData.commodityDescription || `LCL Shipment - ${cbmValue} CBM`,
        special_instructions: formData.specialInstructions || null,
      }]).select('shipment_number').single();

      if (error) throw error;

      setShipmentNumber(data?.shipment_number || null);
      setBookingSuccess(true);
      
      toast({
        title: 'Booking confirmed!',
        description: `Your shipment ${data?.shipment_number} has been booked successfully.`,
      });
    } catch (error) {
      console.error('Booking error:', error);
      toast({
        title: 'Booking failed',
        description: error instanceof Error ? error.message : 'An error occurred while booking. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsBooking(false);
    }
  };

  const handleClose = () => {
    setBookingSuccess(false);
    setShipmentNumber(null);
    setFormData({
      originContact: '',
      originPhone: '',
      destinationContact: '',
      destinationPhone: '',
      commodityDescription: '',
      specialInstructions: '',
    });
    onOpenChange(false);
  };

  const handleViewShipment = () => {
    handleClose();
    navigate('/');
  };

  if (bookingSuccess) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center text-center py-6">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4">
              <Check className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
            <DialogTitle className="text-2xl mb-2">Booking Confirmed!</DialogTitle>
            <DialogDescription className="space-y-2">
              <p>Your LCL shipment has been successfully booked.</p>
              {shipmentNumber && (
                <Badge variant="outline" className="text-lg px-4 py-2">
                  {shipmentNumber}
                </Badge>
              )}
            </DialogDescription>
          </div>
          <div className="bg-muted/50 rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Route</span>
              <span className="font-medium">{quote.rate.pol} → {quote.rate.pod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Carrier</span>
              <span className="font-medium">{quote.sailing.carrier}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">ETA</span>
              <span className="font-medium">{formatDate(quote.estimatedArrival)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total</span>
              <span className="font-bold text-primary">{formatCurrency(quote.calculatedRate)}</span>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={handleClose} className="flex-1">
              Book Another
            </Button>
            <Button onClick={handleViewShipment} className="flex-1">
              View Shipments
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ship className="h-5 w-5" />
            Book LCL Shipment
          </DialogTitle>
          <DialogDescription>
            Confirm your shipment details and complete the booking
          </DialogDescription>
        </DialogHeader>

        {/* Rate Summary */}
        <div className="bg-primary/5 rounded-lg p-4 border border-primary/20">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="font-medium">{quote.rate.pol}</span>
              <span className="text-muted-foreground">→</span>
              <span className="font-medium">{quote.rate.pod}</span>
            </div>
            <Badge>{quote.sailing.carrier}</Badge>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Transit</p>
              <p className="font-medium">{quote.sailing.transitDays} days</p>
            </div>
            <div>
              <p className="text-muted-foreground">Departure</p>
              <p className="font-medium">{formatDate(quote.nextDeparture)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">ETA</p>
              <p className="font-medium">{formatDate(quote.estimatedArrival)}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Total</p>
              <p className="font-bold text-primary text-lg">{formatCurrency(quote.calculatedRate)}</p>
            </div>
          </div>
        </div>

        {/* Cargo Details */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            <h4 className="font-medium">Cargo Details</h4>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm bg-muted/50 p-3 rounded-lg">
            <div>
              <span className="text-muted-foreground">Volume:</span>
              <span className="ml-2 font-medium">{parseFloat(searchForm.cbm) || 1} CBM</span>
            </div>
            <div>
              <span className="text-muted-foreground">Weight:</span>
              <span className="ml-2 font-medium">{parseFloat(searchForm.weight) || 500} KG</span>
            </div>
            <div>
              <span className="text-muted-foreground">Charge Type:</span>
              <span className="ml-2 font-medium">{quote.chargeType === 'W' ? 'Weight' : 'Measure'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Revenue Tons:</span>
              <span className="ml-2 font-medium">{quote.revenueWeight.toFixed(2)} RT</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="commodityDescription">Commodity Description</Label>
            <Input
              id="commodityDescription"
              name="commodityDescription"
              placeholder="e.g., General Merchandise, Furniture, Electronics"
              value={formData.commodityDescription}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <Separator />

        {/* Contact Information */}
        <div className="space-y-4">
          <h4 className="font-medium">Contact Information (Optional)</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Origin Contact</p>
              <div className="space-y-2">
                <Input
                  name="originContact"
                  placeholder="Contact Name"
                  value={formData.originContact}
                  onChange={handleInputChange}
                />
                <Input
                  name="originPhone"
                  placeholder="Phone Number"
                  value={formData.originPhone}
                  onChange={handleInputChange}
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Destination Contact</p>
              <div className="space-y-2">
                <Input
                  name="destinationContact"
                  placeholder="Contact Name"
                  value={formData.destinationContact}
                  onChange={handleInputChange}
                />
                <Input
                  name="destinationPhone"
                  placeholder="Phone Number"
                  value={formData.destinationPhone}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="specialInstructions">Special Instructions</Label>
            <Input
              id="specialInstructions"
              name="specialInstructions"
              placeholder="Any special handling or delivery instructions"
              value={formData.specialInstructions}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2 mt-4">
          <Button variant="outline" onClick={handleClose} disabled={isBooking}>
            Cancel
          </Button>
          <Button onClick={handleBook} disabled={isBooking} className="gap-2">
            {isBooking ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Booking...
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4" />
                Confirm Booking
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}