import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, Truck, Plane, Ship, ChevronRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BookingOriginDestination } from '@/components/booking/BookingOriginDestination';
import { BookingCargoDetails } from '@/components/booking/BookingCargoDetails';
import { BookingRateResults } from '@/components/booking/BookingRateResults';
import { BookingConfirmation } from '@/components/booking/BookingConfirmation';

export type BookingMode = 'ltl' | 'ftl' | 'air' | 'ocean';

export interface BookingFormData {
  mode: BookingMode;
  origin: {
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    contactName: string;
    contactPhone: string;
    pickupDate: Date | null;
    pickupTimeFrom: string;
    pickupTimeTo: string;
    lat?: number;
    lng?: number;
  };
  destination: {
    address: string;
    city: string;
    state: string;
    zip: string;
    country: string;
    contactName: string;
    contactPhone: string;
    lat?: number;
    lng?: number;
  };
  cargo: {
    description: string;
    pieces: number;
    pallets: number;
    weight: number;
    weightUnit: 'lbs' | 'kg';
    length: number;
    width: number;
    height: number;
    dimUnit: 'in' | 'cm';
    freightClass: string;
    hazmat: boolean;
    stackable: boolean;
    liftgate: boolean;
    residential: boolean;
    appointment: boolean;
    insideDelivery: boolean;
    limitedAccess: boolean;
  };
  selectedQuote: any | null;
}

const steps = [
  { id: 1, name: 'Mode', icon: Truck },
  { id: 2, name: 'Route', icon: Package },
  { id: 3, name: 'Cargo', icon: Package },
  { id: 4, name: 'Rates', icon: Package },
  { id: 5, name: 'Confirm', icon: Check },
];

const transportModes = [
  { id: 'ltl', name: 'LTL', description: 'Less Than Truckload', icon: Truck },
  { id: 'ftl', name: 'FTL', description: 'Full Truckload', icon: Truck },
  { id: 'air', name: 'Air Freight', description: 'Express Air Cargo', icon: Plane },
  { id: 'ocean', name: 'Ocean Freight', description: 'Sea Container', icon: Ship },
];

export default function NewBooking() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<BookingFormData>({
    mode: 'ltl',
    origin: {
      address: '',
      city: '',
      state: '',
      zip: '',
      country: 'US',
      contactName: '',
      contactPhone: '',
      pickupDate: null,
      pickupTimeFrom: '08:00',
      pickupTimeTo: '17:00',
    },
    destination: {
      address: '',
      city: '',
      state: '',
      zip: '',
      country: 'US',
      contactName: '',
      contactPhone: '',
    },
    cargo: {
      description: '',
      pieces: 1,
      pallets: 1,
      weight: 0,
      weightUnit: 'lbs',
      length: 48,
      width: 40,
      height: 48,
      dimUnit: 'in',
      freightClass: '70',
      hazmat: false,
      stackable: true,
      liftgate: false,
      residential: false,
      appointment: false,
      insideDelivery: false,
      limitedAccess: false,
    },
    selectedQuote: null,
  });

  const updateFormData = (updates: Partial<BookingFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }));
  };

  const nextStep = () => {
    if (currentStep < 5) setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(prev => prev - 1);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-xl font-semibold text-foreground">New Booking</h1>
                <p className="text-sm text-muted-foreground">Create a new shipment booking</p>
              </div>
            </div>

            {/* Step Indicator */}
            <div className="hidden md:flex items-center gap-2">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                      currentStep === step.id
                        ? 'bg-primary text-primary-foreground'
                        : currentStep > step.id
                        ? 'bg-success/20 text-success'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {currentStep > step.id ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <span>{step.id}</span>
                    )}
                    <span className="hidden lg:inline">{step.name}</span>
                  </div>
                  {index < steps.length - 1 && (
                    <ChevronRight className="h-4 w-4 text-muted-foreground mx-1" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1400px] mx-auto p-6">
        {/* Step 1: Transport Mode */}
        {currentStep === 1 && (
          <div className="animate-fade-in">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold text-foreground mb-2">Select Transport Mode</h2>
              <p className="text-muted-foreground">Choose how you want to ship your cargo</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {transportModes.map((mode) => {
                const Icon = mode.icon;
                const isSelected = formData.mode === mode.id;
                return (
                  <Card
                    key={mode.id}
                    className={`p-6 cursor-pointer transition-all hover:shadow-lg ${
                      isSelected
                        ? 'ring-2 ring-primary bg-primary/5'
                        : 'hover:border-primary/50'
                    }`}
                    onClick={() => updateFormData({ mode: mode.id as BookingMode })}
                  >
                    <div className="text-center">
                      <div
                        className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-4 ${
                          isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted'
                        }`}
                      >
                        <Icon className="h-8 w-8" />
                      </div>
                      <h3 className="font-semibold text-foreground">{mode.name}</h3>
                      <p className="text-sm text-muted-foreground">{mode.description}</p>
                    </div>
                  </Card>
                );
              })}
            </div>
            <div className="flex justify-center mt-8">
              <Button size="lg" onClick={nextStep} className="bg-primary hover:bg-primary/90">
                Continue
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Origin & Destination */}
        {currentStep === 2 && (
          <BookingOriginDestination
            formData={formData}
            updateFormData={updateFormData}
            onNext={nextStep}
            onBack={prevStep}
          />
        )}

        {/* Step 3: Cargo Details */}
        {currentStep === 3 && (
          <BookingCargoDetails
            formData={formData}
            updateFormData={updateFormData}
            onNext={nextStep}
            onBack={prevStep}
          />
        )}

        {/* Step 4: Rate Results */}
        {currentStep === 4 && (
          <BookingRateResults
            formData={formData}
            updateFormData={updateFormData}
            onNext={nextStep}
            onBack={prevStep}
          />
        )}

        {/* Step 5: Confirmation */}
        {currentStep === 5 && (
          <BookingConfirmation
            formData={formData}
            onBack={prevStep}
          />
        )}
      </div>
    </div>
  );
}
