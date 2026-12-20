import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, MapPin, Check } from 'lucide-react';
import { useGoogleMaps, type ZipCodeResult } from '@/hooks/useGoogleMaps';
import { cn } from '@/lib/utils';

interface ZipCodeInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onLocationResolved?: (location: ZipCodeResult) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

export function ZipCodeInput({
  id,
  label,
  value,
  onChange,
  onLocationResolved,
  placeholder = 'e.g., 90001',
  required = false,
  className,
}: ZipCodeInputProps) {
  const { isLoaded, lookupZipCode } = useGoogleMaps();
  const [isLooking, setIsLooking] = useState(false);
  const [locationInfo, setLocationInfo] = useState<ZipCodeResult | null>(null);
  const [hasLookedUp, setHasLookedUp] = useState(false);

  // Debounced ZIP code lookup
  useEffect(() => {
    if (!isLoaded || !value || value.length < 5) {
      setLocationInfo(null);
      setHasLookedUp(false);
      return;
    }

    const timeoutId = setTimeout(async () => {
      setIsLooking(true);
      try {
        const result = await lookupZipCode(value);
        setLocationInfo(result);
        setHasLookedUp(true);
        if (result && onLocationResolved) {
          onLocationResolved(result);
        }
      } finally {
        setIsLooking(false);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [value, isLoaded, lookupZipCode, onLocationResolved]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value.replace(/\D/g, '').slice(0, 5);
      onChange(newValue);
    },
    [onChange]
  );

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor={id}>
        {label} {required && '*'}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type="text"
          inputMode="numeric"
          placeholder={placeholder}
          value={value}
          onChange={handleChange}
          className={cn(
            'pr-8',
            locationInfo && 'border-green-500/50 focus:border-green-500'
          )}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2">
          {isLooking ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : locationInfo ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : value.length >= 5 && hasLookedUp ? (
            <MapPin className="h-4 w-4 text-yellow-500" />
          ) : (
            <MapPin className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </div>
      {locationInfo && (
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <MapPin className="h-3 w-3 text-green-500" />
          {locationInfo.city}, {locationInfo.state}
        </p>
      )}
    </div>
  );
}
