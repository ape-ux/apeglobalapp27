import { Package, Scale, Ruler, AlertTriangle, Layers, Truck, Home, Clock, DoorOpen, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { BookingFormData } from '@/pages/NewBooking';
import { RouteMap } from '@/components/ui/route-map';

interface Props {
  formData: BookingFormData;
  updateFormData: (updates: Partial<BookingFormData>) => void;
  onNext: () => void;
  onBack: () => void;
}

const FREIGHT_CLASSES = [
  { value: '50', label: 'Class 50 - Clean Freight' },
  { value: '55', label: 'Class 55' },
  { value: '60', label: 'Class 60' },
  { value: '65', label: 'Class 65' },
  { value: '70', label: 'Class 70' },
  { value: '77.5', label: 'Class 77.5' },
  { value: '85', label: 'Class 85' },
  { value: '92.5', label: 'Class 92.5' },
  { value: '100', label: 'Class 100' },
  { value: '110', label: 'Class 110' },
  { value: '125', label: 'Class 125' },
  { value: '150', label: 'Class 150' },
  { value: '175', label: 'Class 175' },
  { value: '200', label: 'Class 200' },
  { value: '250', label: 'Class 250' },
  { value: '300', label: 'Class 300' },
  { value: '400', label: 'Class 400' },
  { value: '500', label: 'Class 500 - Low Density' },
];

export function BookingCargoDetails({ formData, updateFormData, onNext, onBack }: Props) {
  const updateCargo = (updates: Partial<BookingFormData['cargo']>) => {
    updateFormData({ cargo: { ...formData.cargo, ...updates } });
  };

  const isValid = formData.cargo.weight > 0 && formData.cargo.description;

  // Calculate density
  const cubicFeet = (formData.cargo.length * formData.cargo.width * formData.cargo.height) / 1728;
  const density = cubicFeet > 0 ? (formData.cargo.weight / cubicFeet).toFixed(2) : '0';

  // Count active accessorials
  const accessorialCount = [
    formData.cargo.liftgate,
    formData.cargo.residential,
    formData.cargo.appointment,
    formData.cargo.insideDelivery,
    formData.cargo.limitedAccess,
    formData.cargo.hazmat,
  ].filter(Boolean).length;

  return (
    <div className="animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-semibold text-foreground mb-2">Cargo Details</h2>
        <p className="text-muted-foreground">Describe your shipment</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
        {/* Main Cargo Info */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
              <Package className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Cargo Information</h3>
              <p className="text-sm text-muted-foreground">Weight, dimensions & class</p>
            </div>
          </div>

          <div className="space-y-6">
            {/* Commodity and Weight on same row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Commodity Description *</Label>
                <Textarea
                  placeholder="Describe your cargo (e.g., Auto parts, machinery, consumer goods)"
                  value={formData.cargo.description}
                  onChange={(e) => updateCargo({ description: e.target.value })}
                  className="mt-1 h-20"
                />
              </div>
              <div>
                <Label className="text-base font-medium">Total Weight * (lbs)</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    type="number"
                    min="0"
                    max="99999"
                    value={formData.cargo.weight || ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value.length <= 5) {
                        updateCargo({ weight: parseFloat(value) || 0 });
                      }
                    }}
                    placeholder="Enter weight (max 99999)"
                    className="flex-1 text-2xl h-20 font-bold tracking-wide"
                  />
                  <Select value={formData.cargo.weightUnit} onValueChange={(v: 'lbs' | 'kg') => updateCargo({ weightUnit: v })}>
                    <SelectTrigger className="w-20 h-20">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lbs">lbs</SelectItem>
                      <SelectItem value="kg">kg</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
              <div>
                <Label>Pieces</Label>
                <Input
                  type="number"
                  min="1"
                  value={formData.cargo.pieces}
                  onChange={(e) => updateCargo({ pieces: parseInt(e.target.value) || 1 })}
                />
              </div>
              <div className="w-20">
                <Label>Pallets</Label>
                <Input
                  type="number"
                  min="0"
                  value={formData.cargo.pallets}
                  onChange={(e) => updateCargo({ pallets: parseInt(e.target.value) || 0 })}
                  className="w-20"
                />
              </div>
              <div>
                <Label>Freight Class</Label>
                <Select value={formData.cargo.freightClass} onValueChange={(v) => updateCargo({ freightClass: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FREIGHT_CLASSES.map(fc => (
                      <SelectItem key={fc.value} value={fc.value}>{fc.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                <Ruler className="h-4 w-4" />
                Dimensions (per piece)
              </h4>
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <Label>Length</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.cargo.length}
                    onChange={(e) => updateCargo({ length: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label>Width</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.cargo.width}
                    onChange={(e) => updateCargo({ width: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label>Height</Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.cargo.height}
                    onChange={(e) => updateCargo({ height: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div>
                  <Label>Unit</Label>
                  <Select value={formData.cargo.dimUnit} onValueChange={(v: 'in' | 'cm') => updateCargo({ dimUnit: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in">inches</SelectItem>
                      <SelectItem value="cm">cm</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Accessorials Section */}
            <div className="border-t border-border pt-4">
              <h4 className="text-sm font-medium text-foreground mb-4 flex items-center gap-2">
                <Truck className="h-4 w-4" />
                Accessorials & Special Services
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                  <Switch
                    checked={formData.cargo.liftgate}
                    onCheckedChange={(v) => updateCargo({ liftgate: v })}
                  />
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-muted-foreground" />
                    <Label className="cursor-pointer text-sm">Liftgate</Label>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                  <Switch
                    checked={formData.cargo.residential}
                    onCheckedChange={(v) => updateCargo({ residential: v })}
                  />
                  <div className="flex items-center gap-2">
                    <Home className="h-4 w-4 text-muted-foreground" />
                    <Label className="cursor-pointer text-sm">Residential</Label>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                  <Switch
                    checked={formData.cargo.appointment}
                    onCheckedChange={(v) => updateCargo({ appointment: v })}
                  />
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <Label className="cursor-pointer text-sm">Appointment</Label>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                  <Switch
                    checked={formData.cargo.insideDelivery}
                    onCheckedChange={(v) => updateCargo({ insideDelivery: v })}
                  />
                  <div className="flex items-center gap-2">
                    <DoorOpen className="h-4 w-4 text-muted-foreground" />
                    <Label className="cursor-pointer text-sm">Inside Delivery</Label>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                  <Switch
                    checked={formData.cargo.limitedAccess}
                    onCheckedChange={(v) => updateCargo({ limitedAccess: v })}
                  />
                  <div className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                    <Label className="cursor-pointer text-sm">Limited Access</Label>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg border border-warning/30 bg-warning/5 hover:bg-warning/10 transition-colors">
                  <Switch
                    checked={formData.cargo.hazmat}
                    onCheckedChange={(v) => updateCargo({ hazmat: v })}
                  />
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-warning" />
                    <Label className="cursor-pointer text-sm">Hazmat</Label>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <h4 className="text-sm font-medium text-foreground mb-3">Handling Options</h4>
              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-3">
                  <Switch
                    checked={formData.cargo.stackable}
                    onCheckedChange={(v) => updateCargo({ stackable: v })}
                  />
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <Label className="cursor-pointer">Stackable</Label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Summary and Map */}
        <div className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold text-foreground mb-4">Cargo Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Mode</span>
                <span className="font-medium text-foreground uppercase">{formData.mode}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Pieces</span>
                <span className="font-medium text-foreground">{formData.cargo.pieces}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Pallets</span>
                <span className="font-medium text-foreground">{formData.cargo.pallets}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Weight</span>
                <span className="font-medium text-foreground">{formData.cargo.weight} {formData.cargo.weightUnit}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Dimensions</span>
                <span className="font-medium text-foreground">
                  {formData.cargo.length}x{formData.cargo.width}x{formData.cargo.height} {formData.cargo.dimUnit}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Density</span>
                <span className="font-medium text-foreground">{density} PCF</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Class</span>
                <span className="font-medium text-foreground">{formData.cargo.freightClass}</span>
              </div>
              
              {accessorialCount > 0 && (
                <div className="border-t border-border pt-3 mt-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Accessorials</span>
                    <span className="font-medium text-foreground">{accessorialCount} selected</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {formData.cargo.liftgate && <span className="text-xs bg-muted px-2 py-0.5 rounded">Liftgate</span>}
                    {formData.cargo.residential && <span className="text-xs bg-muted px-2 py-0.5 rounded">Residential</span>}
                    {formData.cargo.appointment && <span className="text-xs bg-muted px-2 py-0.5 rounded">Appointment</span>}
                    {formData.cargo.insideDelivery && <span className="text-xs bg-muted px-2 py-0.5 rounded">Inside</span>}
                    {formData.cargo.limitedAccess && <span className="text-xs bg-muted px-2 py-0.5 rounded">Limited Access</span>}
                    {formData.cargo.hazmat && <span className="text-xs bg-warning/20 text-warning px-2 py-0.5 rounded">Hazmat</span>}
                  </div>
                </div>
              )}

              <div className="border-t border-border pt-3 mt-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Route</span>
                  <span className="font-medium text-foreground">
                    {formData.origin.city || formData.origin.zip} → {formData.destination.city || formData.destination.zip}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Route Map */}
          <Card className="p-4">
            <RouteMap
              originLat={formData.origin.lat}
              originLng={formData.origin.lng}
              destinationLat={formData.destination.lat}
              destinationLng={formData.destination.lng}
              originLabel={`${formData.origin.city || 'Origin'}${formData.origin.state ? `, ${formData.origin.state}` : ''}`}
              destinationLabel={`${formData.destination.city || 'Destination'}${formData.destination.state ? `, ${formData.destination.state}` : ''}`}
              className="h-40 rounded-lg"
            />
          </Card>
        </div>
      </div>

      <div className="flex justify-center gap-4 mt-8">
        <Button variant="outline" size="lg" onClick={onBack}>
          <ChevronLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button size="lg" onClick={onNext} disabled={!isValid} className="bg-primary hover:bg-primary/90">
          Get Rates
          <ChevronRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
