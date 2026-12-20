import { MapPin, Calendar, Clock, User, Phone, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { BookingFormData } from '@/pages/NewBooking';
import { AddressAutocomplete } from '@/components/ui/address-autocomplete';
import { useGoogleMaps } from '@/hooks/useGoogleMaps';
import { useState, useEffect } from 'react';
import { RouteMap } from '@/components/ui/route-map';

interface Props {
  formData: BookingFormData;
  updateFormData: (updates: Partial<BookingFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
];

export function BookingOriginDestination({ formData, updateFormData, onNext, onBack }: Props) {
  const { zipcodeLookup, calculateDistance, loading: mapsLoading } = useGoogleMaps();
  const [distance, setDistance] = useState<{ text: string; duration: string } | null>(null);
  const [lookingUpOrigin, setLookingUpOrigin] = useState(false);
  const [lookingUpDestination, setLookingUpDestination] = useState(false);

  const updateOrigin = (updates: Partial<BookingFormData['origin']>) => {
    updateFormData({ origin: { ...formData.origin, ...updates } });
  };

  const updateDestination = (updates: Partial<BookingFormData['destination']>) => {
    updateFormData({ destination: { ...formData.destination, ...updates } });
  };

  // Auto-lookup city/state when zipcode changes
  const handleOriginZipChange = async (zip: string) => {
    updateOrigin({ zip });
    if (zip.length === 5) {
      setLookingUpOrigin(true);
      try {
        const result = await zipcodeLookup(zip);
        if (result) {
          updateOrigin({ 
            zip,
            city: result.city, 
            state: result.state,
            lat: result.lat,
            lng: result.lng
          });
        }
      } catch (error) {
        console.error('Zipcode lookup error:', error);
      } finally {
        setLookingUpOrigin(false);
      }
    }
  };

  const handleDestinationZipChange = async (zip: string) => {
    updateDestination({ zip });
    if (zip.length === 5) {
      setLookingUpDestination(true);
      try {
        const result = await zipcodeLookup(zip);
        if (result) {
          updateDestination({ 
            zip,
            city: result.city, 
            state: result.state,
            lat: result.lat,
            lng: result.lng
          });
        }
      } catch (error) {
        console.error('Zipcode lookup error:', error);
      } finally {
        setLookingUpDestination(false);
      }
    }
  };

  // Handle address autocomplete selection
  const handleOriginAddressSelect = (address: {
    streetNumber?: string;
    street?: string;
    city?: string;
    state?: string;
    zipcode?: string;
    lat?: number;
    lng?: number;
  }) => {
    const streetAddress = [address.streetNumber, address.street].filter(Boolean).join(' ');
    updateOrigin({
      address: streetAddress,
      city: address.city || formData.origin.city,
      state: address.state || formData.origin.state,
      zip: address.zipcode || formData.origin.zip,
      lat: address.lat,
      lng: address.lng
    });
  };

  const handleDestinationAddressSelect = (address: {
    streetNumber?: string;
    street?: string;
    city?: string;
    state?: string;
    zipcode?: string;
    lat?: number;
    lng?: number;
  }) => {
    const streetAddress = [address.streetNumber, address.street].filter(Boolean).join(' ');
    updateDestination({
      address: streetAddress,
      city: address.city || formData.destination.city,
      state: address.state || formData.destination.state,
      zip: address.zipcode || formData.destination.zip,
      lat: address.lat,
      lng: address.lng
    });
  };

  // Calculate distance when both zips are available
  useEffect(() => {
    const calcDistance = async () => {
      if (formData.origin.zip?.length === 5 && formData.destination.zip?.length === 5) {
        try {
          const result = await calculateDistance(
            `${formData.origin.zip}, USA`,
            `${formData.destination.zip}, USA`
          );
          if (result) {
            setDistance({ text: result.distance, duration: result.duration });
          }
        } catch (error) {
          console.error('Distance calculation error:', error);
        }
      }
    };
    calcDistance();
  }, [formData.origin.zip, formData.destination.zip, calculateDistance]);

  const isValid = formData.origin.zip && formData.destination.zip && formData.origin.city && formData.destination.city;

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-semibold text-foreground mb-2">Origin & Destination</h2>
        <p className="text-muted-foreground">Enter pickup and delivery locations</p>
        {distance && (
          <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium">
            <MapPin className="h-4 w-4" />
            {distance.text} • {distance.duration}
          </div>
        )}
      </div>

      {/* Route Map */}
      <div className="max-w-5xl mx-auto mb-6">
        <RouteMap
          originLat={formData.origin.lat}
          originLng={formData.origin.lng}
          destinationLat={formData.destination.lat}
          destinationLng={formData.destination.lng}
          originLabel={`${formData.origin.city || 'Origin'}${formData.origin.state ? `, ${formData.origin.state}` : ''}`}
          destinationLabel={`${formData.destination.city || 'Destination'}${formData.destination.state ? `, ${formData.destination.state}` : ''}`}
          className="h-48 border border-border shadow-sm"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
        {/* Origin */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-success" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Pickup Location</h3>
              <p className="text-sm text-muted-foreground">Origin address</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label>Street Address</Label>
              <AddressAutocomplete
                value={formData.origin.address}
                onChange={(value) => updateOrigin({ address: value })}
                onAddressSelect={handleOriginAddressSelect}
                placeholder="Start typing address..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>City *</Label>
                <Input
                  placeholder="City"
                  value={formData.origin.city}
                  onChange={(e) => updateOrigin({ city: e.target.value })}
                />
              </div>
              <div>
                <Label>State *</Label>
                <Select value={formData.origin.state} onValueChange={(v) => updateOrigin({ state: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="State" />
                  </SelectTrigger>
                  <SelectContent>
                    {US_STATES.map(state => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>ZIP Code *</Label>
                <div className="relative">
                  <Input
                    placeholder="12345"
                    value={formData.origin.zip}
                    onChange={(e) => handleOriginZipChange(e.target.value)}
                    maxLength={5}
                  />
                  {lookingUpOrigin && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                </div>
              </div>
              <div>
                <Label>Country</Label>
                <Select value={formData.origin.country} onValueChange={(v) => updateOrigin({ country: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="US">United States</SelectItem>
                    <SelectItem value="CA">Canada</SelectItem>
                    <SelectItem value="MX">Mexico</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border-t border-border pt-4 mt-4">
              <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Pickup Schedule
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Pickup Date</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left">
                        <Calendar className="mr-2 h-4 w-4" />
                        {formData.origin.pickupDate ? format(formData.origin.pickupDate, 'MMM dd, yyyy') : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <CalendarComponent
                        mode="single"
                        selected={formData.origin.pickupDate || undefined}
                        onSelect={(date) => updateOrigin({ pickupDate: date || null })}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>From</Label>
                    <Select value={formData.origin.pickupTimeFrom} onValueChange={(v) => updateOrigin({ pickupTimeFrom: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00'].map(t => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>To</Label>
                    <Select value={formData.origin.pickupTimeTo} onValueChange={(v) => updateOrigin({ pickupTimeTo: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {['14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'].map(t => (
                          <SelectItem key={t} value={t}>{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <User className="h-4 w-4" />
                Contact Information
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Contact Name</Label>
                  <Input
                    placeholder="John Doe"
                    value={formData.origin.contactName}
                    onChange={(e) => updateOrigin({ contactName: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input
                    placeholder="(555) 123-4567"
                    value={formData.origin.contactPhone}
                    onChange={(e) => updateOrigin({ contactPhone: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Destination */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Delivery Location</h3>
              <p className="text-sm text-muted-foreground">Destination address</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label>Street Address</Label>
              <AddressAutocomplete
                value={formData.destination.address}
                onChange={(value) => updateDestination({ address: value })}
                onAddressSelect={handleDestinationAddressSelect}
                placeholder="Start typing address..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>City *</Label>
                <Input
                  placeholder="City"
                  value={formData.destination.city}
                  onChange={(e) => updateDestination({ city: e.target.value })}
                />
              </div>
              <div>
                <Label>State *</Label>
                <Select value={formData.destination.state} onValueChange={(v) => updateDestination({ state: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="State" />
                  </SelectTrigger>
                  <SelectContent>
                    {US_STATES.map(state => (
                      <SelectItem key={state} value={state}>{state}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>ZIP Code *</Label>
                <div className="relative">
                  <Input
                    placeholder="67890"
                    value={formData.destination.zip}
                    onChange={(e) => handleDestinationZipChange(e.target.value)}
                    maxLength={5}
                  />
                  {lookingUpDestination && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                </div>
              </div>
              <div>
                <Label>Country</Label>
                <Select value={formData.destination.country} onValueChange={(v) => updateDestination({ country: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="US">United States</SelectItem>
                    <SelectItem value="CA">Canada</SelectItem>
                    <SelectItem value="MX">Mexico</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border-t border-border pt-4 mt-4">
              <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <User className="h-4 w-4" />
                Delivery Contact
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Contact Name</Label>
                  <Input
                    placeholder="Jane Smith"
                    value={formData.destination.contactName}
                    onChange={(e) => updateDestination({ contactName: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Phone</Label>
                  <Input
                    placeholder="(555) 987-6543"
                    value={formData.destination.contactPhone}
                    onChange={(e) => updateDestination({ contactPhone: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="flex justify-center gap-4 mt-8">
        <Button variant="outline" size="lg" onClick={onBack}>
          <ChevronLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button size="lg" onClick={onNext} disabled={!isValid} className="bg-primary hover:bg-primary/90">
          Continue
          <ChevronRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
