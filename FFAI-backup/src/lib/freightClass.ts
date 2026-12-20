// Freight Class Calculator based on density (PCF - Pounds per Cubic Foot)
// NMFC (National Motor Freight Classification) standard density-based classes

export interface FreightClassResult {
  freightClass: number;
  density: number;
  cubicFeet: number;
  description: string;
}

// Freight class ranges based on density (lbs per cubic foot)
// Lower density = higher class = higher cost
const FREIGHT_CLASS_TABLE = [
  { minDensity: 50, maxDensity: Infinity, freightClass: 50, description: 'Very high density (50+ PCF)' },
  { minDensity: 35, maxDensity: 50, freightClass: 55, description: 'High density (35-50 PCF)' },
  { minDensity: 30, maxDensity: 35, freightClass: 60, description: 'High density (30-35 PCF)' },
  { minDensity: 22.5, maxDensity: 30, freightClass: 65, description: 'Moderate-high density (22.5-30 PCF)' },
  { minDensity: 15, maxDensity: 22.5, freightClass: 70, description: 'Moderate density (15-22.5 PCF)' },
  { minDensity: 13.5, maxDensity: 15, freightClass: 77.5, description: 'Moderate density (13.5-15 PCF)' },
  { minDensity: 12, maxDensity: 13.5, freightClass: 85, description: 'Moderate-low density (12-13.5 PCF)' },
  { minDensity: 10.5, maxDensity: 12, freightClass: 92.5, description: 'Low density (10.5-12 PCF)' },
  { minDensity: 9, maxDensity: 10.5, freightClass: 100, description: 'Low density (9-10.5 PCF)' },
  { minDensity: 8, maxDensity: 9, freightClass: 110, description: 'Low density (8-9 PCF)' },
  { minDensity: 7, maxDensity: 8, freightClass: 125, description: 'Very low density (7-8 PCF)' },
  { minDensity: 6, maxDensity: 7, freightClass: 150, description: 'Very low density (6-7 PCF)' },
  { minDensity: 5, maxDensity: 6, freightClass: 175, description: 'Very low density (5-6 PCF)' },
  { minDensity: 4, maxDensity: 5, freightClass: 200, description: 'Ultra low density (4-5 PCF)' },
  { minDensity: 3, maxDensity: 4, freightClass: 250, description: 'Ultra low density (3-4 PCF)' },
  { minDensity: 2, maxDensity: 3, freightClass: 300, description: 'Ultra low density (2-3 PCF)' },
  { minDensity: 1, maxDensity: 2, freightClass: 400, description: 'Extremely low density (1-2 PCF)' },
  { minDensity: 0, maxDensity: 1, freightClass: 500, description: 'Extremely low density (<1 PCF)' },
];

/**
 * Calculate freight class based on dimensions and weight
 * @param weight - Weight in pounds
 * @param length - Length in inches
 * @param width - Width in inches
 * @param height - Height in inches
 * @param pieces - Number of pieces (default 1)
 * @returns FreightClassResult with calculated class and density info
 */
export function calculateFreightClass(
  weight: number,
  length: number,
  width: number,
  height: number,
  pieces: number = 1
): FreightClassResult | null {
  // Validate inputs
  if (weight <= 0 || length <= 0 || width <= 0 || height <= 0) {
    return null;
  }

  // Calculate cubic inches then convert to cubic feet
  // (1 cubic foot = 1728 cubic inches)
  const cubicInchesPerPiece = length * width * height;
  const totalCubicInches = cubicInchesPerPiece * pieces;
  const cubicFeet = totalCubicInches / 1728;

  // Calculate density (pounds per cubic foot)
  const density = weight / cubicFeet;

  // Find matching freight class
  for (const range of FREIGHT_CLASS_TABLE) {
    if (density >= range.minDensity && density < range.maxDensity) {
      return {
        freightClass: range.freightClass,
        density: Math.round(density * 100) / 100,
        cubicFeet: Math.round(cubicFeet * 100) / 100,
        description: range.description,
      };
    }
  }

  // Default to class 70 if no match (shouldn't happen with proper ranges)
  return {
    freightClass: 70,
    density: Math.round(density * 100) / 100,
    cubicFeet: Math.round(cubicFeet * 100) / 100,
    description: 'Default class',
  };
}

/**
 * Get all available freight classes for dropdown
 */
export function getFreightClasses(): { value: string; label: string }[] {
  return [
    { value: '50', label: '50' },
    { value: '55', label: '55' },
    { value: '60', label: '60' },
    { value: '65', label: '65' },
    { value: '70', label: '70' },
    { value: '77.5', label: '77.5' },
    { value: '85', label: '85' },
    { value: '92.5', label: '92.5' },
    { value: '100', label: '100' },
    { value: '110', label: '110' },
    { value: '125', label: '125' },
    { value: '150', label: '150' },
    { value: '175', label: '175' },
    { value: '200', label: '200' },
    { value: '250', label: '250' },
    { value: '300', label: '300' },
    { value: '400', label: '400' },
    { value: '500', label: '500' },
  ];
}

/**
 * Format density for display
 */
export function formatDensity(density: number): string {
  return `${density.toFixed(2)} PCF`;
}

/**
 * Format cubic feet for display
 */
export function formatCubicFeet(cubicFeet: number): string {
  return `${cubicFeet.toFixed(2)} cu ft`;
}
