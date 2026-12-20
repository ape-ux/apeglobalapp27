// Amass USA LCL Rate Agreement 2025 - Validity 12/01 to 12/14
export interface LCLRate {
  id: string;
  region: string;
  country: string;
  pol: string; // Port of Loading
  pod: string; // Port of Discharge
  service: string;
  frequency: string;
  cbmRange: string; // e.g., "0-20", "20-30", "30+"
  perCbm: number;
  perTon: number;
  minCbm: number;
  sailings: SailingSchedule[];
}

export interface SailingSchedule {
  cutoff: string;
  departs: string;
  arrives: string;
  transitDays: number;
  carrier: string;
}

// Parsed from Amass_USA_LCL_Rate_Agreement_2025_Validity_1201_to_1214.xlsx
export const lclRates: LCLRate[] = [
  // Cambodia - Sihanoukville
  { id: 'SHV-LA-STD-1', region: 'Asia', country: 'Cambodia', pol: 'Sihanoukville', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 85, perTon: 95, minCbm: 1, sailings: [{ cutoff: 'THUR', departs: 'SUN', arrives: 'TUE', transitDays: 40, carrier: 'COSCO' }] },
  { id: 'SHV-NY-IPI-1', region: 'Asia', country: 'Cambodia', pol: 'Sihanoukville', pod: 'New York', service: 'Applicable for IPI shipments', frequency: 'Weekly', cbmRange: '0-20', perCbm: 122, perTon: 132, minCbm: 1, sailings: [{ cutoff: 'THUR', departs: 'SUN', arrives: 'TUE', transitDays: 49, carrier: 'HMM' }] },
  { id: 'SHV-NY-STD-1', region: 'Asia', country: 'Cambodia', pol: 'Sihanoukville', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 92, perTon: 102, minCbm: 1, sailings: [{ cutoff: 'THUR', departs: 'SUN', arrives: 'TUE', transitDays: 49, carrier: 'HMM' }] },

  // China - Dalian
  { id: 'DLC-LA-STD-1', region: 'Asia', country: 'China', pol: 'Dalian', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 41, perTon: 71, minCbm: 1, sailings: [{ cutoff: 'TUE', departs: 'SUN', arrives: 'THUR', transitDays: 16, carrier: 'CMA' }] },
  { id: 'DLC-LA-STD-2', region: 'Asia', country: 'China', pol: 'Dalian', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '20-30', perCbm: 48, perTon: 78, minCbm: 1, sailings: [{ cutoff: 'TUE', departs: 'SUN', arrives: 'THUR', transitDays: 16, carrier: 'CMA' }] },
  { id: 'DLC-LA-STD-3', region: 'Asia', country: 'China', pol: 'Dalian', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '30+', perCbm: 51, perTon: 81, minCbm: 1, sailings: [{ cutoff: 'TUE', departs: 'SUN', arrives: 'THUR', transitDays: 16, carrier: 'CMA' }] },
  { id: 'DLC-NY-STD-1', region: 'Asia', country: 'China', pol: 'Dalian', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 60, perTon: 100, minCbm: 1, sailings: [{ cutoff: 'WED', departs: 'TUE', arrives: 'MON', transitDays: 30, carrier: 'CMA' }] },
  { id: 'DLC-NY-STD-2', region: 'Asia', country: 'China', pol: 'Dalian', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '20-30', perCbm: 67, perTon: 107, minCbm: 1, sailings: [{ cutoff: 'WED', departs: 'TUE', arrives: 'MON', transitDays: 30, carrier: 'CMA' }] },
  { id: 'DLC-NY-STD-3', region: 'Asia', country: 'China', pol: 'Dalian', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '30+', perCbm: 70, perTon: 110, minCbm: 1, sailings: [{ cutoff: 'WED', departs: 'TUE', arrives: 'MON', transitDays: 30, carrier: 'CMA' }] },

  // China - Shanghai
  { id: 'SHA-LA-STD-1', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 23, perTon: 53, minCbm: 1, sailings: [
    { cutoff: 'THUR', departs: 'TUE', arrives: 'WED', transitDays: 15, carrier: 'EMC' },
    { cutoff: 'MON', departs: 'THUR', arrives: 'FRI', transitDays: 15, carrier: 'HMM' },
    { cutoff: 'WED', departs: 'SAT', arrives: 'SUN', transitDays: 15, carrier: 'EMC' },
    { cutoff: 'WED', departs: 'SUN', arrives: 'MON', transitDays: 15, carrier: 'EMC' }
  ]},
  { id: 'SHA-LA-STD-2', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '20-30', perCbm: 30, perTon: 60, minCbm: 1, sailings: [
    { cutoff: 'THUR', departs: 'TUE', arrives: 'WED', transitDays: 15, carrier: 'EMC' },
    { cutoff: 'MON', departs: 'THUR', arrives: 'FRI', transitDays: 15, carrier: 'HMM' }
  ]},
  { id: 'SHA-LA-STD-3', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '30+', perCbm: 33, perTon: 63, minCbm: 1, sailings: [
    { cutoff: 'THUR', departs: 'TUE', arrives: 'WED', transitDays: 15, carrier: 'EMC' }
  ]},
  { id: 'SHA-LA-PRM-1', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'Los Angeles', service: 'Premium (MATS CLX)', frequency: 'Weekly', cbmRange: '0-20', perCbm: 148, perTon: 178, minCbm: 1, sailings: [{ cutoff: 'FRI', departs: 'WED', arrives: 'SAT', transitDays: 11, carrier: 'Matson' }] },
  { id: 'SHA-LA-PRM-2', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'Los Angeles', service: 'Premium (MATS CLX)', frequency: 'Weekly', cbmRange: '20-30', perCbm: 155, perTon: 185, minCbm: 1, sailings: [{ cutoff: 'FRI', departs: 'WED', arrives: 'SAT', transitDays: 11, carrier: 'Matson' }] },
  { id: 'SHA-LA-PRM-3', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'Los Angeles', service: 'Premium (MATS CLX)', frequency: 'Weekly', cbmRange: '30+', perCbm: 158, perTon: 188, minCbm: 1, sailings: [{ cutoff: 'FRI', departs: 'WED', arrives: 'SAT', transitDays: 11, carrier: 'Matson' }] },
  { id: 'SHA-NY-STD-1', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 38, perTon: 63, minCbm: 1, sailings: [
    { cutoff: 'WED', departs: 'SUN', arrives: 'MON', transitDays: 31, carrier: 'OOCL/EMC' },
    { cutoff: 'FRI', departs: 'THUR', arrives: 'SAT', transitDays: 26, carrier: 'OOCL/EMC' }
  ]},
  { id: 'SHA-NY-STD-2', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '20-30', perCbm: 45, perTon: 70, minCbm: 1, sailings: [
    { cutoff: 'WED', departs: 'SUN', arrives: 'MON', transitDays: 31, carrier: 'OOCL/EMC' }
  ]},
  { id: 'SHA-NY-STD-3', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '30+', perCbm: 48, perTon: 73, minCbm: 1, sailings: [
    { cutoff: 'WED', departs: 'SUN', arrives: 'MON', transitDays: 31, carrier: 'OOCL/EMC' }
  ]},
  { id: 'SHA-SF-STD-1', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'San Francisco', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 20, perTon: 40, minCbm: 1, sailings: [{ cutoff: 'THUR', departs: 'WED', arrives: 'THUR', transitDays: 15, carrier: 'HMM' }] },
  { id: 'SHA-SF-STD-2', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'San Francisco', service: 'Standard', frequency: 'Weekly', cbmRange: '20-30', perCbm: 27, perTon: 47, minCbm: 1, sailings: [{ cutoff: 'THUR', departs: 'WED', arrives: 'THUR', transitDays: 15, carrier: 'HMM' }] },
  { id: 'SHA-SF-STD-3', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'San Francisco', service: 'Standard', frequency: 'Weekly', cbmRange: '30+', perCbm: 30, perTon: 50, minCbm: 1, sailings: [{ cutoff: 'THUR', departs: 'WED', arrives: 'THUR', transitDays: 15, carrier: 'HMM' }] },
  { id: 'SHA-CHI-STD-1', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'Chicago', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 48, perTon: 138, minCbm: 1, sailings: [
    { cutoff: 'THUR', departs: 'MON', arrives: 'MON', transitDays: 28, carrier: 'OOCL/ONE' },
    { cutoff: 'FRI', departs: 'THUR', arrives: 'THUR', transitDays: 25, carrier: 'OOCL/HMM' }
  ]},
  { id: 'SHA-HOU-STD-1', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'Houston', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 35, perTon: 125, minCbm: 1, sailings: [{ cutoff: 'THUR', departs: 'MON', arrives: 'SUN', transitDays: 20, carrier: 'COSCO' }] },
  { id: 'SHA-MIA-STD-1', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'Miami', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 35, perTon: 115, minCbm: 1, sailings: [{ cutoff: 'THUR', departs: 'THUR', arrives: 'THUR', transitDays: 32, carrier: 'COSCO' }] },
  { id: 'SHA-ATL-STD-1', region: 'Asia', country: 'China', pol: 'Shanghai', pod: 'Atlanta', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 50, perTon: 80, minCbm: 1, sailings: [{ cutoff: 'FRI', departs: 'TUE', arrives: 'FRI', transitDays: 26, carrier: 'HMM' }] },

  // China - Ningbo
  { id: 'NGB-LA-STD-1', region: 'Asia', country: 'China', pol: 'Ningbo', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 35, perTon: 55, minCbm: 1, sailings: [
    { cutoff: 'TUE', departs: 'SAT', arrives: 'THUR', transitDays: 12, carrier: 'COSCO' },
    { cutoff: 'WED', departs: 'SUN', arrives: 'SAT', transitDays: 13, carrier: 'MSC' },
    { cutoff: 'FRI', departs: 'TUE', arrives: 'WED', transitDays: 15, carrier: 'OOCL' }
  ]},
  { id: 'NGB-LA-STD-2', region: 'Asia', country: 'China', pol: 'Ningbo', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '20-30', perCbm: 42, perTon: 62, minCbm: 1, sailings: [
    { cutoff: 'TUE', departs: 'SAT', arrives: 'THUR', transitDays: 12, carrier: 'COSCO' }
  ]},
  { id: 'NGB-LA-STD-3', region: 'Asia', country: 'China', pol: 'Ningbo', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '30+', perCbm: 45, perTon: 65, minCbm: 1, sailings: [
    { cutoff: 'TUE', departs: 'SAT', arrives: 'THUR', transitDays: 12, carrier: 'COSCO' }
  ]},
  { id: 'NGB-NY-STD-1', region: 'Asia', country: 'China', pol: 'Ningbo', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 50, perTon: 75, minCbm: 1, sailings: [
    { cutoff: 'TUE', departs: 'SAT', arrives: 'SAT', transitDays: 28, carrier: 'YML' },
    { cutoff: 'FRI', departs: 'THUR', arrives: 'TUE', transitDays: 26, carrier: 'YML' }
  ]},
  { id: 'NGB-SF-STD-1', region: 'Asia', country: 'China', pol: 'Ningbo', pod: 'San Francisco', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 27, perTon: 47, minCbm: 1, sailings: [
    { cutoff: 'TUE', departs: 'SAT', arrives: 'THUR', transitDays: 12, carrier: 'COSCO' },
    { cutoff: 'WED', departs: 'SUN', arrives: 'SAT', transitDays: 13, carrier: 'MSC' }
  ]},

  // China - Shenzhen
  { id: 'SZX-LA-STD-1', region: 'Asia', country: 'China', pol: 'Shenzhen', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 34, perTon: 54, minCbm: 1, sailings: [
    { cutoff: 'TUE', departs: 'MON', arrives: 'MON', transitDays: 14, carrier: 'HMM' },
    { cutoff: 'WED', departs: 'TUE', arrives: 'TUE', transitDays: 14, carrier: 'EMC' },
    { cutoff: 'THUR', departs: 'FRI', arrives: 'SAT', transitDays: 15, carrier: 'APL' }
  ]},
  { id: 'SZX-LA-STD-2', region: 'Asia', country: 'China', pol: 'Shenzhen', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '20-30', perCbm: 41, perTon: 61, minCbm: 1, sailings: [
    { cutoff: 'TUE', departs: 'MON', arrives: 'MON', transitDays: 14, carrier: 'HMM' }
  ]},
  { id: 'SZX-NY-STD-1', region: 'Asia', country: 'China', pol: 'Shenzhen', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 48, perTon: 73, minCbm: 1, sailings: [{ cutoff: 'WED', departs: 'WED', arrives: 'FRI', transitDays: 28, carrier: 'ONE' }] },

  // China - Hong Kong
  { id: 'HKG-LA-STD-1', region: 'Asia', country: 'China', pol: 'Hong Kong', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 36, perTon: 56, minCbm: 1, sailings: [{ cutoff: 'WED', departs: 'MON', arrives: 'TUE', transitDays: 15, carrier: 'OOCL/COSCO' }] },
  { id: 'HKG-LA-STD-2', region: 'Asia', country: 'China', pol: 'Hong Kong', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '20-30', perCbm: 43, perTon: 63, minCbm: 1, sailings: [{ cutoff: 'WED', departs: 'MON', arrives: 'TUE', transitDays: 15, carrier: 'OOCL/COSCO' }] },
  { id: 'HKG-NY-STD-1', region: 'Asia', country: 'China', pol: 'Hong Kong', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 51, perTon: 76, minCbm: 1, sailings: [{ cutoff: 'WED', departs: 'SUN', arrives: 'SUN', transitDays: 30, carrier: 'ONE' }] },

  // China - Guangzhou
  { id: 'CAN-LA-STD-1', region: 'Asia', country: 'China', pol: 'Guangzhou', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 43, perTon: 63, minCbm: 1, sailings: [{ cutoff: 'TUE', departs: 'FRI', arrives: 'TUE', transitDays: 18, carrier: 'WHL' }] },
  { id: 'CAN-NY-STD-1', region: 'Asia', country: 'China', pol: 'Guangzhou', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 57, perTon: 82, minCbm: 1, sailings: [{ cutoff: 'THUR', departs: 'TUE', arrives: 'WED', transitDays: 30, carrier: 'OOCL' }] },

  // China - Qingdao
  { id: 'TAO-LA-STD-1', region: 'Asia', country: 'China', pol: 'Qingdao', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 35, perTon: 65, minCbm: 1, sailings: [
    { cutoff: 'WED', departs: 'MON', arrives: 'FRI', transitDays: 15, carrier: 'SM LINE' },
    { cutoff: 'FRI', departs: 'THUR', arrives: 'SUN', transitDays: 18, carrier: 'APL' }
  ]},
  { id: 'TAO-NY-STD-1', region: 'Asia', country: 'China', pol: 'Qingdao', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 51, perTon: 81, minCbm: 1, sailings: [{ cutoff: 'FRI', departs: 'FRI', arrives: 'WED', transitDays: 30, carrier: 'ONE' }] },

  // China - Fuzhou
  { id: 'FOC-LA-STD-1', region: 'Asia', country: 'China', pol: 'Fuzhou', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 43, perTon: 63, minCbm: 1, sailings: [{ cutoff: 'TUE', departs: 'SUN', arrives: 'FRI', transitDays: 14, carrier: 'COSCO' }] },
  { id: 'FOC-NY-STD-1', region: 'Asia', country: 'China', pol: 'Fuzhou', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 59, perTon: 84, minCbm: 1, sailings: [{ cutoff: 'FRI', departs: 'WED', arrives: 'SUN', transitDays: 31, carrier: 'COSCO' }] },

  // China - Xiamen
  { id: 'XMN-LA-STD-1', region: 'Asia', country: 'China', pol: 'Xiamen', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 43, perTon: 63, minCbm: 1, sailings: [{ cutoff: 'MON', departs: 'SAT', arrives: 'FRI', transitDays: 13, carrier: 'COSCO' }] },
  { id: 'XMN-NY-STD-1', region: 'Asia', country: 'China', pol: 'Xiamen', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 52, perTon: 77, minCbm: 1, sailings: [{ cutoff: 'MON', departs: 'SAT', arrives: 'SAT', transitDays: 28, carrier: 'EMC' }] },

  // Vietnam
  { id: 'SGN-LA-STD-1', region: 'Asia', country: 'Vietnam', pol: 'Ho Chi Minh', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 55, perTon: 70, minCbm: 1, sailings: [{ cutoff: 'MON', departs: 'THUR', arrives: 'TUE', transitDays: 20, carrier: 'OOCL' }] },
  { id: 'HPH-LA-STD-1', region: 'Asia', country: 'Vietnam', pol: 'Haiphong', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 55, perTon: 70, minCbm: 1, sailings: [{ cutoff: 'MON', departs: 'THUR', arrives: 'SAT', transitDays: 23, carrier: 'OOCL' }] },

  // Thailand
  { id: 'BKK-LA-STD-1', region: 'Asia', country: 'Thailand', pol: 'Bangkok', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 60, perTon: 75, minCbm: 1, sailings: [{ cutoff: 'WED', departs: 'SAT', arrives: 'WED', transitDays: 25, carrier: 'ONE' }] },
  { id: 'LCH-LA-STD-1', region: 'Asia', country: 'Thailand', pol: 'Laem Chabang', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 58, perTon: 73, minCbm: 1, sailings: [{ cutoff: 'TUE', departs: 'FRI', arrives: 'TUE', transitDays: 22, carrier: 'COSCO' }] },

  // Taiwan
  { id: 'KEE-LA-STD-1', region: 'Asia', country: 'Taiwan', pol: 'Keelung', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 40, perTon: 60, minCbm: 1, sailings: [{ cutoff: 'WED', departs: 'SAT', arrives: 'WED', transitDays: 14, carrier: 'EMC' }] },
  { id: 'KHH-LA-STD-1', region: 'Asia', country: 'Taiwan', pol: 'Kaohsiung', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 38, perTon: 58, minCbm: 1, sailings: [{ cutoff: 'TUE', departs: 'FRI', arrives: 'TUE', transitDays: 13, carrier: 'YML' }] },

  // Korea
  { id: 'PUS-LA-STD-1', region: 'Asia', country: 'Korea', pol: 'Busan', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 32, perTon: 52, minCbm: 1, sailings: [{ cutoff: 'TUE', departs: 'FRI', arrives: 'MON', transitDays: 12, carrier: 'HMM' }] },
  { id: 'PUS-NY-STD-1', region: 'Asia', country: 'Korea', pol: 'Busan', pod: 'New York', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 55, perTon: 80, minCbm: 1, sailings: [{ cutoff: 'TUE', departs: 'FRI', arrives: 'FRI', transitDays: 25, carrier: 'HMM' }] },

  // Japan
  { id: 'TYO-LA-STD-1', region: 'Asia', country: 'Japan', pol: 'Tokyo', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 35, perTon: 55, minCbm: 1, sailings: [{ cutoff: 'MON', departs: 'THUR', arrives: 'TUE', transitDays: 11, carrier: 'ONE' }] },
  { id: 'OSA-LA-STD-1', region: 'Asia', country: 'Japan', pol: 'Osaka', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 38, perTon: 58, minCbm: 1, sailings: [{ cutoff: 'TUE', departs: 'FRI', arrives: 'WED', transitDays: 12, carrier: 'ONE' }] },

  // India
  { id: 'NSA-LA-STD-1', region: 'Asia', country: 'India', pol: 'Nhava Sheva', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 45, perTon: 70, minCbm: 1, sailings: [{ cutoff: 'MON', departs: 'THUR', arrives: 'SAT', transitDays: 30, carrier: 'MSC' }] },
  { id: 'MAA-LA-STD-1', region: 'Asia', country: 'India', pol: 'Chennai', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 48, perTon: 73, minCbm: 1, sailings: [{ cutoff: 'WED', departs: 'SAT', arrives: 'MON', transitDays: 32, carrier: 'MSC' }] },

  // Indonesia
  { id: 'JKT-LA-STD-1', region: 'Asia', country: 'Indonesia', pol: 'Jakarta', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 52, perTon: 72, minCbm: 1, sailings: [{ cutoff: 'TUE', departs: 'FRI', arrives: 'WED', transitDays: 22, carrier: 'COSCO' }] },

  // Malaysia
  { id: 'PKG-LA-STD-1', region: 'Asia', country: 'Malaysia', pol: 'Port Klang', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 50, perTon: 70, minCbm: 1, sailings: [{ cutoff: 'MON', departs: 'THUR', arrives: 'TUE', transitDays: 21, carrier: 'EMC' }] },

  // Philippines  
  { id: 'MNL-LA-STD-1', region: 'Asia', country: 'Philippines', pol: 'Manila', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 48, perTon: 68, minCbm: 1, sailings: [{ cutoff: 'TUE', departs: 'FRI', arrives: 'WED', transitDays: 18, carrier: 'OOCL' }] },

  // Singapore
  { id: 'SIN-LA-STD-1', region: 'Asia', country: 'Singapore', pol: 'Singapore', pod: 'Los Angeles', service: 'Standard', frequency: 'Weekly', cbmRange: '0-20', perCbm: 45, perTon: 65, minCbm: 1, sailings: [{ cutoff: 'WED', departs: 'SAT', arrives: 'THUR', transitDays: 20, carrier: 'APL' }] },
];

// Get unique ports for dropdowns
export const getUniquePOLs = (): string[] => {
  return [...new Set(lclRates.map(rate => rate.pol))].sort();
};

export const getUniquePODs = (): string[] => {
  return [...new Set(lclRates.map(rate => rate.pod))].sort();
};

export const getUniqueCountries = (): string[] => {
  return [...new Set(lclRates.map(rate => rate.country))].sort();
};

export const getUniqueCarriers = (): string[] => {
  const carriers = new Set<string>();
  lclRates.forEach(rate => {
    rate.sailings.forEach(sailing => {
      sailing.carrier.split('/').forEach(c => carriers.add(c.trim()));
    });
  });
  return [...carriers].sort();
};
