import { lclRates, LCLRate, SailingSchedule } from '@/data/lcl-rates';

export interface LCLQuoteRequest {
  pol: string;
  pod: string;
  cbm: number;
  weight: number; // in kg
  service?: string;
  carrier?: string;
}

export interface LCLQuoteResult {
  rate: LCLRate;
  sailing: SailingSchedule;
  calculatedRate: number;
  chargeType: 'W' | 'M'; // Weight or Measurement
  cbm: number;
  weight: number;
  revenueWeight: number;
  nextCutoff: Date;
  nextDeparture: Date;
  estimatedArrival: Date;
}

// Convert weight to revenue tons (1 RT = 1000 kg)
const weightToRevenueTons = (weightKg: number): number => {
  return weightKg / 1000;
};

// Calculate revenue weight (max of CBM or Weight/1000)
const calculateRevenueWeight = (cbm: number, weightKg: number): { revenueWeight: number; chargeType: 'W' | 'M' } => {
  const revenueTons = weightToRevenueTons(weightKg);
  if (revenueTons > cbm) {
    return { revenueWeight: revenueTons, chargeType: 'W' };
  }
  return { revenueWeight: cbm, chargeType: 'M' };
};

// Get CBM range from value
const getCbmRange = (cbm: number): string => {
  if (cbm < 20) return '0-20';
  if (cbm < 30) return '20-30';
  return '30+';
};

// Get next occurrence of a weekday
const getNextWeekday = (dayName: string, afterDate: Date = new Date()): Date => {
  const days: Record<string, number> = {
    'SUN': 0, 'MON': 1, 'TUE': 2, 'TUES': 2, 'WED': 3, 
    'THUR': 4, 'THURS': 4, 'FRI': 5, 'SAT': 6
  };
  
  const targetDay = days[dayName.toUpperCase()];
  if (targetDay === undefined) return afterDate;
  
  const result = new Date(afterDate);
  result.setDate(result.getDate() + ((targetDay - result.getDay() + 7) % 7 || 7));
  return result;
};

// Calculate dates based on sailing schedule
const calculateDates = (sailing: SailingSchedule): { cutoff: Date; departure: Date; arrival: Date } => {
  const today = new Date();
  const cutoff = getNextWeekday(sailing.cutoff, today);
  
  // If cutoff is in the past or today, get next week's cutoff
  if (cutoff <= today) {
    cutoff.setDate(cutoff.getDate() + 7);
  }
  
  const departure = getNextWeekday(sailing.departs, cutoff);
  const arrival = new Date(departure);
  arrival.setDate(arrival.getDate() + sailing.transitDays);
  
  return { cutoff, departure, arrival };
};

// Search for matching rates
export const searchLCLRates = (request: LCLQuoteRequest): LCLQuoteResult[] => {
  const { pol, pod, cbm, weight, service, carrier } = request;
  const cbmRange = getCbmRange(cbm);
  const { revenueWeight, chargeType } = calculateRevenueWeight(cbm, weight);
  
  // Find matching rates
  let matchingRates = lclRates.filter(rate => {
    const polMatch = rate.pol.toLowerCase().includes(pol.toLowerCase()) || 
                     pol.toLowerCase().includes(rate.pol.toLowerCase());
    const podMatch = rate.pod.toLowerCase().includes(pod.toLowerCase()) ||
                     pod.toLowerCase().includes(rate.pod.toLowerCase());
    const rangeMatch = rate.cbmRange === cbmRange || 
                       (cbmRange === '0-20' && rate.cbmRange === '0-20') ||
                       rate.cbmRange === '0-20'; // Fallback to base range
    const serviceMatch = !service || rate.service.toLowerCase().includes(service.toLowerCase());
    
    return polMatch && podMatch && rangeMatch && serviceMatch;
  });
  
  // Filter by carrier if specified
  if (carrier) {
    matchingRates = matchingRates.filter(rate => 
      rate.sailings.some(s => s.carrier.toLowerCase().includes(carrier.toLowerCase()))
    );
  }
  
  // Calculate quotes for each rate and sailing combination
  const results: LCLQuoteResult[] = [];
  
  matchingRates.forEach(rate => {
    let sailingsToUse = rate.sailings;
    
    // Filter sailings by carrier if specified
    if (carrier) {
      sailingsToUse = sailingsToUse.filter(s => 
        s.carrier.toLowerCase().includes(carrier.toLowerCase())
      );
    }
    
    sailingsToUse.forEach(sailing => {
      const calculatedRate = chargeType === 'W' 
        ? rate.perTon * revenueWeight
        : rate.perCbm * revenueWeight;
      
      const dates = calculateDates(sailing);
      
      results.push({
        rate,
        sailing,
        calculatedRate: Math.max(calculatedRate, rate.perCbm * rate.minCbm), // Apply minimum
        chargeType,
        cbm,
        weight,
        revenueWeight,
        nextCutoff: dates.cutoff,
        nextDeparture: dates.departure,
        estimatedArrival: dates.arrival,
      });
    });
  });
  
  // Sort by price
  return results.sort((a, b) => a.calculatedRate - b.calculatedRate);
};

// Get all available sailing schedules for a route
export const getSailingSchedules = (pol: string, pod: string): Array<{
  rate: LCLRate;
  sailing: SailingSchedule;
  dates: { cutoff: Date; departure: Date; arrival: Date };
}> => {
  const matchingRates = lclRates.filter(rate => {
    const polMatch = rate.pol.toLowerCase().includes(pol.toLowerCase()) || 
                     pol.toLowerCase().includes(rate.pol.toLowerCase());
    const podMatch = rate.pod.toLowerCase().includes(pod.toLowerCase()) ||
                     pod.toLowerCase().includes(rate.pod.toLowerCase());
    return polMatch && podMatch && rate.frequency === 'Weekly';
  });
  
  const schedules: Array<{
    rate: LCLRate;
    sailing: SailingSchedule;
    dates: { cutoff: Date; departure: Date; arrival: Date };
  }> = [];
  
  // Get unique combinations
  const seen = new Set<string>();
  
  matchingRates.forEach(rate => {
    rate.sailings.forEach(sailing => {
      const key = `${rate.pol}-${rate.pod}-${sailing.carrier}-${sailing.cutoff}`;
      if (!seen.has(key)) {
        seen.add(key);
        schedules.push({
          rate,
          sailing,
          dates: calculateDates(sailing),
        });
      }
    });
  });
  
  // Sort by departure date
  return schedules.sort((a, b) => a.dates.departure.getTime() - b.dates.departure.getTime());
};

// Format currency
export const formatCurrency = (amount: number, currency: string = 'USD'): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount);
};

// Format date
export const formatDate = (date: Date): string => {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};
