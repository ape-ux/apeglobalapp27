import * as XLSX from 'xlsx';

export interface ParsedLCLRate {
  id: string;
  type: 'import' | 'export';
  region: string;
  country: string;
  pol: string;
  pod: string;
  rate: number;
  perCbm?: number;
  perTon?: number;
  frequency: string;
  service?: string;
  cbmRange?: string;
}

export interface ParseResult {
  success: boolean;
  rates: ParsedLCLRate[];
  type: 'import' | 'export';
  validFrom?: string;
  validTo?: string;
  error?: string;
}

// Parse Amass Import Rate File format
function parseImportRates(worksheet: XLSX.WorkSheet): ParsedLCLRate[] {
  const rates: ParsedLCLRate[] = [];
  const data = XLSX.utils.sheet_to_json<string[]>(worksheet, { header: 1 }) as unknown[][];
  
  // Find the header row with rate data
  let headerRowIndex = -1;
  let polCol = -1;
  let podCol = -1;
  let countryCol = -1;
  let regionCol = -1;
  let serviceCol = -1;
  let freqCol = -1;
  const cbmRangeCols: number[] = [];
  
  for (let i = 0; i < Math.min(data.length, 20); i++) {
    const row = data[i];
    if (!row || !Array.isArray(row)) continue;
    
    const rowStr = row.map(c => String(c || '').toLowerCase()).join(' ');
    
    // Look for POL/POD headers
    if (rowStr.includes('pol') || rowStr.includes('port of loading') || rowStr.includes('origin')) {
      headerRowIndex = i;
      
      row.forEach((cell, colIndex) => {
        const cellStr = String(cell || '').toLowerCase();
        if (cellStr.includes('pol') || cellStr.includes('origin') || cellStr.includes('port of loading')) {
          polCol = colIndex;
        }
        if (cellStr.includes('pod') || cellStr.includes('destination') || cellStr.includes('port of discharge')) {
          podCol = colIndex;
        }
        if (cellStr.includes('country')) {
          countryCol = colIndex;
        }
        if (cellStr.includes('region')) {
          regionCol = colIndex;
        }
        if (cellStr.includes('service')) {
          serviceCol = colIndex;
        }
        if (cellStr.includes('frequency') || cellStr.includes('freq')) {
          freqCol = colIndex;
        }
        // Look for CBM range columns like "0-20", "20-30", "30+"
        if (cellStr.match(/\d+-\d+/) || cellStr.includes('30+') || cellStr.includes('cbm') || cellStr.includes('w/m')) {
          cbmRangeCols.push(colIndex);
        }
      });
      break;
    }
  }
  
  if (headerRowIndex === -1) {
    // Try alternative parsing for simpler format
    return parseSimpleFormat(data);
  }
  
  // Parse data rows
  for (let i = headerRowIndex + 1; i < data.length; i++) {
    const row = data[i];
    if (!row || !Array.isArray(row) || row.length === 0) continue;
    
    const pol = String(row[polCol] || '').trim();
    const pod = podCol >= 0 ? String(row[podCol] || '').trim() : '';
    const country = countryCol >= 0 ? String(row[countryCol] || '').trim() : '';
    const region = regionCol >= 0 ? String(row[regionCol] || '').trim() : 'Asia';
    const service = serviceCol >= 0 ? String(row[serviceCol] || '').trim() : 'Standard';
    const frequency = freqCol >= 0 ? String(row[freqCol] || '').trim() : 'Weekly';
    
    if (!pol || !pod) continue;
    
    // Get rate values from CBM range columns
    cbmRangeCols.forEach((colIdx, idx) => {
      const rateValue = parseFloat(String(row[colIdx] || '0'));
      if (rateValue > 0) {
        const cbmRange = idx === 0 ? '0-20' : idx === 1 ? '20-30' : '30+';
        rates.push({
          id: `${pol}-${pod}-${cbmRange}-${rates.length}`,
          type: 'import',
          region,
          country,
          pol,
          pod,
          rate: rateValue,
          perCbm: rateValue,
          perTon: rateValue + 20, // Estimate ton rate
          frequency,
          service,
          cbmRange,
        });
      }
    });
    
    // If no CBM range columns, look for single rate column
    if (cbmRangeCols.length === 0) {
      // Find first numeric value after POD
      for (let colIdx = Math.max(polCol, podCol) + 1; colIdx < row.length; colIdx++) {
        const rateValue = parseFloat(String(row[colIdx] || '0'));
        if (rateValue > 0) {
          rates.push({
            id: `${pol}-${pod}-${rates.length}`,
            type: 'import',
            region,
            country,
            pol,
            pod,
            rate: rateValue,
            perCbm: rateValue,
            perTon: rateValue + 20,
            frequency,
            service: 'Standard',
            cbmRange: '0-20',
          });
          break;
        }
      }
    }
  }
  
  return rates;
}

// Parse Amass Export Rate File format (US origins to international destinations)
function parseExportRates(worksheet: XLSX.WorkSheet): ParsedLCLRate[] {
  const rates: ParsedLCLRate[] = [];
  const data = XLSX.utils.sheet_to_json<string[]>(worksheet, { header: 1 }) as unknown[][];
  
  // Find header row
  let headerRowIndex = -1;
  let originCol = -1;
  let regionCol = -1;
  let countryCol = -1;
  let destCol = -1;
  let rateCol = -1;
  let freqCol = -1;
  
  for (let i = 0; i < Math.min(data.length, 30); i++) {
    const row = data[i];
    if (!row || !Array.isArray(row)) continue;
    
    const rowStr = row.map(c => String(c || '').toLowerCase()).join(' ');
    
    // Look for Origin Gateway or similar headers
    if (rowStr.includes('origin gateway') || rowStr.includes('origin') || 
        (rowStr.includes('select pol') && rowStr.includes('select pod'))) {
      headerRowIndex = i;
      
      row.forEach((cell, colIndex) => {
        const cellStr = String(cell || '').toLowerCase();
        if (cellStr.includes('origin gateway') || cellStr.includes('select pol') || cellStr === 'origin') {
          originCol = colIndex;
        }
        if (cellStr.includes('destination region') || cellStr.includes('select region')) {
          regionCol = colIndex;
        }
        if (cellStr.includes('destination country') || cellStr.includes('select country')) {
          countryCol = colIndex;
        }
        if (cellStr.includes('destination cfs') || cellStr.includes('select pod') || cellStr.includes('destination')) {
          destCol = colIndex;
        }
        if (cellStr.includes('ocean freight') || cellStr.includes('w/m') || cellStr.includes('rate')) {
          rateCol = colIndex;
        }
        if (cellStr.includes('frequency')) {
          freqCol = colIndex;
        }
      });
      break;
    }
  }
  
  if (headerRowIndex === -1) {
    return parseSimpleFormat(data, 'export');
  }
  
  // Parse data rows
  for (let i = headerRowIndex + 1; i < data.length; i++) {
    const row = data[i];
    if (!row || !Array.isArray(row) || row.length === 0) continue;
    
    const origin = originCol >= 0 ? String(row[originCol] || '').trim() : '';
    const region = regionCol >= 0 ? String(row[regionCol] || '').trim() : 'Asia';
    const country = countryCol >= 0 ? String(row[countryCol] || '').trim() : '';
    const destination = destCol >= 0 ? String(row[destCol] || '').trim() : '';
    const frequency = freqCol >= 0 ? String(row[freqCol] || '').trim() : 'Weekly';
    
    // Find rate value
    let rateValue = 0;
    if (rateCol >= 0) {
      rateValue = parseFloat(String(row[rateCol] || '0'));
    } else {
      // Find first numeric value
      for (let colIdx = 0; colIdx < row.length; colIdx++) {
        const val = parseFloat(String(row[colIdx] || ''));
        if (!isNaN(val) && val > 10 && val < 1000) {
          rateValue = val;
          break;
        }
      }
    }
    
    if (!origin || !destination || rateValue <= 0) continue;
    
    rates.push({
      id: `${origin}-${destination}-${rates.length}`,
      type: 'export',
      region,
      country,
      pol: origin,
      pod: destination,
      rate: rateValue,
      perCbm: rateValue,
      perTon: rateValue,
      frequency,
      service: 'Standard',
    });
  }
  
  return rates;
}

// Fallback simple format parser
function parseSimpleFormat(data: unknown[][], type: 'import' | 'export' = 'import'): ParsedLCLRate[] {
  const rates: ParsedLCLRate[] = [];
  
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length < 3) continue;
    
    // Skip header-like rows
    const firstCell = String(row[0] || '').toLowerCase();
    if (firstCell.includes('origin') || firstCell.includes('pol') || firstCell.includes('select')) {
      continue;
    }
    
    // Look for rows with port names and numeric rates
    let pol = '';
    let pod = '';
    let country = '';
    let region = '';
    let rate = 0;
    
    for (let j = 0; j < row.length; j++) {
      const cell = row[j];
      const cellStr = String(cell || '').trim();
      const numVal = parseFloat(cellStr);
      
      if (cellStr && isNaN(numVal)) {
        // Text cell - could be port or country
        if (!pol) {
          pol = cellStr;
        } else if (!region && ['Asia', 'Europe', 'Americas', 'Africa', 'Oceania'].some(r => cellStr.includes(r))) {
          region = cellStr;
        } else if (!country && cellStr.length > 2) {
          country = cellStr;
        } else if (!pod) {
          pod = cellStr;
        }
      } else if (!isNaN(numVal) && numVal > 10 && numVal < 1000) {
        rate = numVal;
      }
    }
    
    if (pol && pod && rate > 0) {
      rates.push({
        id: `${pol}-${pod}-${rates.length}`,
        type,
        region: region || 'Unknown',
        country: country || 'Unknown',
        pol,
        pod,
        rate,
        perCbm: rate,
        perTon: rate,
        frequency: 'Weekly',
        service: 'Standard',
      });
    }
  }
  
  return rates;
}

// Extract validity dates from filename or content
function extractValidityDates(filename: string, worksheet: XLSX.WorkSheet): { validFrom?: string; validTo?: string } {
  // Try to extract from filename
  const filenameMatch = filename.match(/(\d{4,6}).*?to.*?(\d{4,6})/i);
  if (filenameMatch) {
    const from = formatValidityDate(filenameMatch[1]);
    const to = formatValidityDate(filenameMatch[2]);
    return { validFrom: from, validTo: to };
  }
  
  // Try to extract from worksheet
  const data = XLSX.utils.sheet_to_json<string[]>(worksheet, { header: 1 }) as unknown[][];
  for (let i = 0; i < Math.min(data.length, 10); i++) {
    const row = data[i];
    if (!row || !Array.isArray(row)) continue;
    
    const rowStr = row.map(c => String(c || '')).join(' ');
    const dateMatch = rowStr.match(/(\d{1,2}\/\d{1,2}\/\d{2,4}).*?[-–].*?(\d{1,2}\/\d{1,2}\/\d{2,4})/);
    if (dateMatch) {
      return { validFrom: dateMatch[1], validTo: dateMatch[2] };
    }
  }
  
  return {};
}

function formatValidityDate(dateStr: string): string {
  // Convert MMDDYY or MMDDYYYY to MM/DD/YYYY
  if (dateStr.length === 6) {
    return `${dateStr.slice(0, 2)}/${dateStr.slice(2, 4)}/20${dateStr.slice(4, 6)}`;
  }
  if (dateStr.length === 8) {
    return `${dateStr.slice(0, 2)}/${dateStr.slice(2, 4)}/${dateStr.slice(4, 8)}`;
  }
  return dateStr;
}

// Detect if file is import or export rates
function detectRateType(filename: string, worksheet: XLSX.WorkSheet): 'import' | 'export' {
  // Check filename first
  if (filename.toLowerCase().includes('export')) {
    return 'export';
  }
  if (filename.toLowerCase().includes('import')) {
    return 'import';
  }
  
  // Check worksheet content
  const data = XLSX.utils.sheet_to_json<string[]>(worksheet, { header: 1 }) as unknown[][];
  for (let i = 0; i < Math.min(data.length, 30); i++) {
    const row = data[i];
    if (!row || !Array.isArray(row)) continue;
    
    const rowStr = row.map(c => String(c || '').toLowerCase()).join(' ');
    
    // Export files typically have US cities as origins
    if (rowStr.includes('origin gateway') || 
        (rowStr.includes('atlanta') && rowStr.includes('asia'))) {
      return 'export';
    }
    
    // Import files typically have international ports as origins
    if (rowStr.includes('port of loading') || 
        rowStr.includes('shanghai') || 
        rowStr.includes('ningbo')) {
      return 'import';
    }
  }
  
  return 'import'; // Default to import
}

// Main parse function
export async function parseExcelRateFile(file: File): Promise<ParseResult> {
  try {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });
    
    // Get the first sheet with data (skip NRA intro sheets)
    let worksheet: XLSX.WorkSheet | null = null;
    let sheetName = '';
    
    for (const name of workbook.SheetNames) {
      const sheet = workbook.Sheets[name];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 });
      
      // Skip sheets that look like NRA agreement text
      const firstRows = (data.slice(0, 5) as unknown[][]).map(row => 
        (row || []).map(c => String(c || '')).join(' ')
      ).join(' ').toLowerCase();
      
      if (firstRows.includes('negotiated rate') && !firstRows.includes('origin')) {
        continue;
      }
      
      if (data.length > 5) {
        worksheet = sheet;
        sheetName = name;
        break;
      }
    }
    
    if (!worksheet) {
      // Fallback to first sheet
      worksheet = workbook.Sheets[workbook.SheetNames[0]];
    }
    
    // Detect rate type
    const type = detectRateType(file.name, worksheet);
    
    // Parse rates based on type
    const rates = type === 'export' 
      ? parseExportRates(worksheet)
      : parseImportRates(worksheet);
    
    // Extract validity dates
    const { validFrom, validTo } = extractValidityDates(file.name, worksheet);
    
    if (rates.length === 0) {
      return {
        success: false,
        rates: [],
        type,
        error: 'No valid rate data found in the file. Please check the file format.',
      };
    }
    
    return {
      success: true,
      rates,
      type,
      validFrom,
      validTo,
    };
  } catch (error) {
    console.error('Error parsing Excel file:', error);
    return {
      success: false,
      rates: [],
      type: 'import',
      error: error instanceof Error ? error.message : 'Failed to parse Excel file',
    };
  }
}

// Parse CSV file
export async function parseCSVRateFile(file: File): Promise<ParseResult> {
  try {
    const text = await file.text();
    const workbook = XLSX.read(text, { type: 'string' });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    
    const type = detectRateType(file.name, worksheet);
    const rates = type === 'export' 
      ? parseExportRates(worksheet)
      : parseImportRates(worksheet);
    
    const { validFrom, validTo } = extractValidityDates(file.name, worksheet);
    
    return {
      success: rates.length > 0,
      rates,
      type,
      validFrom,
      validTo,
      error: rates.length === 0 ? 'No valid rate data found' : undefined,
    };
  } catch (error) {
    return {
      success: false,
      rates: [],
      type: 'import',
      error: error instanceof Error ? error.message : 'Failed to parse CSV file',
    };
  }
}