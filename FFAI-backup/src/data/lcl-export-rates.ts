// Amass USA LCL Export Rate Agreement 2025 - Validity 12/01/25 to 12/31/25
// US Origins to International Destinations
import { SailingSchedule } from './lcl-rates';

export interface LCLExportRate {
  id: string;
  region: string;
  country: string;
  pol: string; // Port of Loading (US gateway)
  pod: string; // Port of Discharge (destination)
  rate: number; // W/M rate
  frequency: string;
  minCbm: number;
}

// Parsed from Amass_USA_LCL_Export_Rate_Agreement_2025_Validity_120125_to_123125.xlsx
export const lclExportRates: LCLExportRate[] = [
  // Atlanta to Asia
  { id: 'ATL-MUARA-1', region: 'Asia', country: 'Brunei', pol: 'Atlanta', pod: 'Muara', rate: 116, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-PNH-1', region: 'Asia', country: 'Cambodia', pol: 'Atlanta', pod: 'Phnom Penh', rate: 128, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-SHV-1', region: 'Asia', country: 'Cambodia', pol: 'Atlanta', pod: 'Sihanoukville', rate: 92, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-CSX-1', region: 'Asia', country: 'China', pol: 'Atlanta', pod: 'Changsha', rate: 138, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-SHA-1', region: 'Asia', country: 'China', pol: 'Atlanta', pod: 'Shanghai', rate: 60, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-HKG-1', region: 'Asia', country: 'China', pol: 'Atlanta', pod: 'Hong Kong', rate: 60, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-NGB-1', region: 'Asia', country: 'China', pol: 'Atlanta', pod: 'Ningbo', rate: 70, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-SZX-1', region: 'Asia', country: 'China', pol: 'Atlanta', pod: 'Shenzhen', rate: 70, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-TAO-1', region: 'Asia', country: 'China', pol: 'Atlanta', pod: 'Qingdao', rate: 70, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-JKT-1', region: 'Asia', country: 'Indonesia', pol: 'Atlanta', pod: 'Jakarta', rate: 52, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-TYO-1', region: 'Asia', country: 'Japan', pol: 'Atlanta', pod: 'Tokyo', rate: 75, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-OSA-1', region: 'Asia', country: 'Japan', pol: 'Atlanta', pod: 'Osaka', rate: 75, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-PUS-1', region: 'Asia', country: 'Korea', pol: 'Atlanta', pod: 'Busan', rate: 60, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-PKG-1', region: 'Asia', country: 'Malaysia', pol: 'Atlanta', pod: 'Port Klang', rate: 75, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-MNL-1', region: 'Asia', country: 'Philippines', pol: 'Atlanta', pod: 'Manila North Harbour', rate: 58, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-SIN-1', region: 'Asia', country: 'Singapore', pol: 'Atlanta', pod: 'Singapore', rate: 65, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-KHH-1', region: 'Asia', country: 'Taiwan', pol: 'Atlanta', pod: 'Kaohsiung', rate: 70, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-BKK-1', region: 'Asia', country: 'Thailand', pol: 'Atlanta', pod: 'Bangkok', rate: 78, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-SGN-1', region: 'Asia', country: 'Vietnam', pol: 'Atlanta', pod: 'Ho Chi Minh City', rate: 75, frequency: 'Weekly', minCbm: 1 },

  // Los Angeles to Asia
  { id: 'LA-SHA-1', region: 'Asia', country: 'China', pol: 'Los Angeles', pod: 'Shanghai', rate: 45, frequency: 'Weekly', minCbm: 1 },
  { id: 'LA-NGB-1', region: 'Asia', country: 'China', pol: 'Los Angeles', pod: 'Ningbo', rate: 55, frequency: 'Weekly', minCbm: 1 },
  { id: 'LA-SZX-1', region: 'Asia', country: 'China', pol: 'Los Angeles', pod: 'Shenzhen', rate: 55, frequency: 'Weekly', minCbm: 1 },
  { id: 'LA-HKG-1', region: 'Asia', country: 'China', pol: 'Los Angeles', pod: 'Hong Kong', rate: 48, frequency: 'Weekly', minCbm: 1 },
  { id: 'LA-TAO-1', region: 'Asia', country: 'China', pol: 'Los Angeles', pod: 'Qingdao', rate: 55, frequency: 'Weekly', minCbm: 1 },
  { id: 'LA-TYO-1', region: 'Asia', country: 'Japan', pol: 'Los Angeles', pod: 'Tokyo', rate: 60, frequency: 'Weekly', minCbm: 1 },
  { id: 'LA-PUS-1', region: 'Asia', country: 'Korea', pol: 'Los Angeles', pod: 'Busan', rate: 45, frequency: 'Weekly', minCbm: 1 },
  { id: 'LA-SIN-1', region: 'Asia', country: 'Singapore', pol: 'Los Angeles', pod: 'Singapore', rate: 52, frequency: 'Weekly', minCbm: 1 },

  // New York to Asia
  { id: 'NY-SHA-1', region: 'Asia', country: 'China', pol: 'New York', pod: 'Shanghai', rate: 52, frequency: 'Weekly', minCbm: 1 },
  { id: 'NY-NGB-1', region: 'Asia', country: 'China', pol: 'New York', pod: 'Ningbo', rate: 62, frequency: 'Weekly', minCbm: 1 },
  { id: 'NY-HKG-1', region: 'Asia', country: 'China', pol: 'New York', pod: 'Hong Kong', rate: 55, frequency: 'Weekly', minCbm: 1 },
  { id: 'NY-TYO-1', region: 'Asia', country: 'Japan', pol: 'New York', pod: 'Tokyo', rate: 68, frequency: 'Weekly', minCbm: 1 },
  { id: 'NY-PUS-1', region: 'Asia', country: 'Korea', pol: 'New York', pod: 'Busan', rate: 52, frequency: 'Weekly', minCbm: 1 },

  // Atlanta to Europe
  { id: 'ATL-AMS-1', region: 'Europe', country: 'Netherlands', pol: 'Atlanta', pod: 'Amsterdam', rate: 95, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-ANT-1', region: 'Europe', country: 'Belgium', pol: 'Atlanta', pod: 'Antwerp', rate: 80, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-HAM-1', region: 'Europe', country: 'Germany', pol: 'Atlanta', pod: 'Hamburg', rate: 85, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-RTM-1', region: 'Europe', country: 'Netherlands', pol: 'Atlanta', pod: 'Rotterdam', rate: 80, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-SOT-1', region: 'Europe', country: 'UK', pol: 'Atlanta', pod: 'Southampton', rate: 85, frequency: 'Weekly', minCbm: 1 },
  { id: 'ATL-FXT-1', region: 'Europe', country: 'UK', pol: 'Atlanta', pod: 'Felixstowe', rate: 85, frequency: 'Weekly', minCbm: 1 },

  // Los Angeles to Europe
  { id: 'LA-HAM-1', region: 'Europe', country: 'Germany', pol: 'Los Angeles', pod: 'Hamburg', rate: 95, frequency: 'Weekly', minCbm: 1 },
  { id: 'LA-RTM-1', region: 'Europe', country: 'Netherlands', pol: 'Los Angeles', pod: 'Rotterdam', rate: 90, frequency: 'Weekly', minCbm: 1 },
  { id: 'LA-ANT-1', region: 'Europe', country: 'Belgium', pol: 'Los Angeles', pod: 'Antwerp', rate: 90, frequency: 'Weekly', minCbm: 1 },

  // New York to Europe
  { id: 'NY-HAM-1', region: 'Europe', country: 'Germany', pol: 'New York', pod: 'Hamburg', rate: 75, frequency: 'Weekly', minCbm: 1 },
  { id: 'NY-RTM-1', region: 'Europe', country: 'Netherlands', pol: 'New York', pod: 'Rotterdam', rate: 70, frequency: 'Weekly', minCbm: 1 },
  { id: 'NY-ANT-1', region: 'Europe', country: 'Belgium', pol: 'New York', pod: 'Antwerp', rate: 70, frequency: 'Weekly', minCbm: 1 },
  { id: 'NY-SOT-1', region: 'Europe', country: 'UK', pol: 'New York', pod: 'Southampton', rate: 75, frequency: 'Weekly', minCbm: 1 },
  { id: 'NY-FXT-1', region: 'Europe', country: 'UK', pol: 'New York', pod: 'Felixstowe', rate: 75, frequency: 'Weekly', minCbm: 1 },
];

// Helper functions for export rates
export const getExportUniquePOLs = (): string[] => {
  return [...new Set(lclExportRates.map(rate => rate.pol))].sort();
};

export const getExportUniquePODs = (): string[] => {
  return [...new Set(lclExportRates.map(rate => rate.pod))].sort();
};

export const getExportUniqueCountries = (): string[] => {
  return [...new Set(lclExportRates.map(rate => rate.country))].sort();
};

export const getExportUniqueRegions = (): string[] => {
  return [...new Set(lclExportRates.map(rate => rate.region))].sort();
};