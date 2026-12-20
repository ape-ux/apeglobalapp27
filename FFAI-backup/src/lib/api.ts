import { supabase } from '@/integrations/supabase/client';
import { ContainerDetails, AirCFSJobDetails, SearchFilters } from '@/types/cfs';
import { subMonths, parse, isAfter, isValid } from 'date-fns';

// Default customer code provided by user
const DEFAULT_CUSTOMER_CODE = '5858L';

// Filter to show only last 3 months of data
const MONTHS_TO_SHOW = 3;

// Parse date strings in various formats (MM/DD/YY, YYYY-MM-DD, etc.)
function parseDate(dateStr: string): Date | null {
  if (!dateStr || dateStr.trim() === '' || dateStr.trim() === ' ') {
    return null;
  }
  
  const trimmed = dateStr.trim();
  
  // Try MM/DD/YY format (e.g., "12/27/11", "02/11/19", "12/05/25")
  const mmddyyMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})$/);
  if (mmddyyMatch) {
    const [, month, day, year] = mmddyyMatch;
    // For years 00-30, assume 2000s. For years 31-99, assume 1900s
    // This handles current dates (2025 = "25") correctly
    const yearNum = parseInt(year);
    const fullYear = yearNum <= 30 ? 2000 + yearNum : 1900 + yearNum;
    const date = new Date(fullYear, parseInt(month) - 1, parseInt(day));
    if (isValid(date)) return date;
  }
  
  // Try MM/DD/YYYY format
  const mmddyyyyMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (mmddyyyyMatch) {
    const [, month, day, year] = mmddyyyyMatch;
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    if (isValid(date)) return date;
  }
  
  // Try YYYY-MM-DD format
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    if (isValid(date)) return date;
  }
  
  // Fallback: try native Date parsing
  const fallbackDate = new Date(trimmed);
  if (isValid(fallbackDate)) return fallbackDate;
  
  return null;
}

// Check if container is within the last N months
function isWithinDateRange(apiData: any, monthsBack: number = MONTHS_TO_SHOW): boolean {
  const cutoffDate = subMonths(new Date(), monthsBack);
  
  // Check multiple date fields - use the most recent one
  const dateFields = [
    apiData.availableAtSTG,
    apiData.availableAtPier,
    apiData.vesselETA,
    apiData.dateIn,
    apiData.stripDate,
    apiData.goDate,
  ];
  
  for (const dateStr of dateFields) {
    const parsedDate = parseDate(dateStr);
    if (parsedDate && isAfter(parsedDate, cutoffDate)) {
      return true;
    }
  }
  
  return false;
}

// Transform API response to our ContainerDetails type
function transformContainerData(apiData: any): ContainerDetails {
  // Handle nested pickUpRequirements
  const pickUp = apiData.pickUpRequirements || {};
  // Handle nested shippingInformation
  const shipping = apiData.shippingInformation || {};
  // Handle nested warehouseInformation
  const warehouse = apiData.warehouseInformation || {};
  
  // Calculate total pieces/weight/volume from cfsLotDetails if available
  const lots = apiData.cfsLotDetails || [];
  const totalPieces = lots.length > 0 
    ? lots.reduce((sum: number, lot: any) => sum + (parseInt(lot.piecesReceived) || 0), 0)
    : parseInt(apiData.piecesReceived) || parseInt(apiData.piecesManifested) || apiData.pieces || 0;
  const totalWeight = lots.length > 0
    ? lots.reduce((sum: number, lot: any) => sum + (parseFloat(lot.pounds) || 0), 0)
    : parseFloat(apiData.weightInLBS) || apiData.weight || 0;
  const totalVolume = lots.length > 0
    ? lots.reduce((sum: number, lot: any) => sum + (parseFloat(lot.cbm) || 0), 0)
    : parseFloat(apiData.volumeInCBM) || apiData.volume || 0;

  return {
    containerNumber: apiData.containerNumber || apiData.container || '',
    containerSize: apiData.containerSize || '40',
    containerType: apiData.containerType || 'GP',
    sealNumber: apiData.sealNumber || '',
    vesselName: apiData.vesselName || '',
    voyageNumber: apiData.voyageNumber || '',
    portOfLoading: apiData.portOfLoading || apiData.originCity || '',
    portOfDischarge: apiData.location || apiData.cfsStation || '',
    eta: apiData.vesselETA || '',
    ata: (apiData.ata || '').trim(),
    availabilityDate: apiData.availableAtSTG || apiData.availableAtCFSDate || '',
    lastFreeDay: apiData.lclfreeTimeExpires || apiData.freeTimeExpiresDate || '',
    status: mapStatus(apiData.status || pickUp.status || 'PENDING'),
    pieces: totalPieces,
    weight: totalWeight,
    weightUnit: 'LBS',
    volume: totalVolume,
    volumeUnit: 'CBM',
    consigneeName: apiData.customerReference || '',
    houseBillNumber: apiData.houseBillNumber || '',
    masterBillNumber: apiData.masterBillNumber || '',
    cfsLocation: formatCfsLocation(apiData.location || apiData.cfsStation || '', warehouse),
    customsStatus: pickUp.customsRelease || apiData.customsRelease || 'PENDING',
    freightStatus: pickUp.freightRelease || apiData.freightRelease || 'PENDING',
    deliveryOrderStatus: pickUp.deliveryOrder || apiData.deliveryOrder || 'PENDING',
    // Extended fields for detailed view
    stgReferenceNumber: apiData.stgReferenceNumber || apiData.jobNumber || '',
    customerReference: apiData.customerReference || '',
    sailed: apiData.sailed || '',
    dischargeDate: apiData.dischargDate || apiData.dischargeDate || '',
    pierLfd: apiData.pierLFD || '',
    availableAtPier: apiData.availableAtPier || '',
    appointmentDateTime: apiData.appointmentDate || '',
    dispatched: apiData.dispatchedDate || apiData.dispatched || '',
    outgated: apiData.outgatedDate || apiData.outgated || '',
    dateIn: apiData.dateIn || '',
    goStartDate: apiData.goDate || '',
    returnEmptyDate: apiData.returnEmptyDate || '',
    shipDate: shipping.shipDate || apiData.shipDate || '',
    destination: shipping.destination || apiData.destination || '',
    itNumber: shipping.itNumber || '',
    loadNumber: shipping.loadNumber || '',
    trailerNumber: shipping.trailerNumber || '',
    pickUpAgent: shipping.pickUpAgent || '',
    proNumber: shipping.proNumber || '',
    deliveryProNumber: apiData.deliveryProNumber || '',
    pickUpNumber: pickUp.pickUpNumber || `${apiData.jobNumber}-${apiData.lotNumber || '00'}`,
    cargoOnHold: pickUp.cargoOnHold === 'Yes' || pickUp.cargoOnHold === true,
    marksHold: pickUp.marksHold === 'Yes' || pickUp.marksHold === true,
    exchangePallets: parseInt(pickUp.exchangePallet) || 0,
    headload: apiData.headload === 'Yes' || apiData.headload === true,
    trackingNumber: apiData.trackingNumber || '',
    packageType: apiData.palletsReceived ? 'PLT' : 'PKG',
    piecesManifested: parseInt(apiData.piecesManifested) || 0,
    piecesReceived: parseInt(apiData.piecesReceived) || 0,
    palletsReceived: parseInt(apiData.palletsReceived) || 0,
    cargoDescription: apiData.cargoDescription || '',
    stripDate: apiData.stripDate || '',
    shippingStatus: pickUp.shippingStatus || '',
    warehouseName: warehouse.cfsName || '',
    warehouseAddress: warehouse.cfsAddress || '',
    warehouseCity: warehouse.cfsCity || '',
    warehouseState: warehouse.cfsState || '',
    warehouseZipcode: warehouse.cfsZipcode || '',
    warehousePhone: warehouse.cfsPhone || '',
    warehouseEmail: warehouse.cfsEmail || '',
    attachments: apiData.attachments || apiData.containerAttachments || [],
    milestones: apiData.milestones || [],
    hblDetails: transformHblDetails(apiData.cfsLotDetails || []),
  };
}

function formatCfsLocation(locationCode: string, warehouse: any): string {
  if (warehouse.cfsName) {
    return `${warehouse.cfsCity || ''} - ${warehouse.cfsName?.replace('STG LOGISTICS - ', '') || locationCode}`.trim();
  }
  
  const locationNames: Record<string, string> = {
    'STGV': 'New Jersey - North Bergen',
    'LAX': 'Los Angeles',
    'NYC': 'New York',
  };
  return locationNames[locationCode] || locationCode;
}

function transformHblDetails(lotData: any[]): ContainerDetails['hblDetails'] {
  if (!Array.isArray(lotData) || lotData.length === 0) return undefined;
  
  return lotData.map(lot => ({
    amsHblNumber: lot.amsBlNumber || lot.amsHblNumber || '',
    hblNumber: lot.houseBillNumber || lot.hblNumber || '',
    pieces: parseInt(lot.piecesReceived) || parseInt(lot.piecesManifested) || 0,
    packageType: lot.piecesType || lot.packageType || 'PLT',
    weight: parseFloat(lot.pounds) || 0,
    volume: parseFloat(lot.cbm) || 0,
    description: lot.description || '',
    itd: lot.destination || '',
    hl: lot.headload === 'Y' || lot.headload === true,
    hold: lot.hold === 'Y' || lot.hold === true,
    marksHold: lot.marksHold === 'Y' || lot.marksHold === true,
    hazmat: lot.hazmat === 'Y' || lot.hazmat === true,
    shipDate: lot.shipDate || '',
    stgDelivery: lot.deliveredDate || '',
    jobNumber: lot.jobNumber || '',
    lotNumber: lot.lotNumber || '',
  }));
}

function mapStatus(status: string): ContainerDetails['status'] {
  const statusMap: Record<string, ContainerDetails['status']> = {
    'IN_TRANSIT': 'IN_TRANSIT',
    'INTRANSIT': 'IN_TRANSIT',
    'IN TRANSIT': 'IN_TRANSIT',
    'ON VESSEL': 'IN_TRANSIT',
    'AT_PORT': 'AT_PORT',
    'AT PORT': 'AT_PORT',
    'IN_CFS': 'IN_CFS',
    'IN CFS': 'IN_CFS',
    'AVAILABLE': 'AVAILABLE',
    'READY': 'AVAILABLE',
    'ON_HOLD': 'ON_HOLD',
    'ON HOLD': 'ON_HOLD',
    'HOLD': 'ON_HOLD',
    'DELIVERED': 'DELIVERED',
    'PENDING_CUSTOMS': 'PENDING_CUSTOMS',
    'PENDING CUSTOMS': 'PENDING_CUSTOMS',
    'CUSTOMS': 'PENDING_CUSTOMS',
  };
  return statusMap[status.toUpperCase()] || 'IN_TRANSIT';
}

// Available CFS locations
export const CFS_LOCATIONS = ['LAX', 'NYC'] as const;
export type CFSLocation = typeof CFS_LOCATIONS[number];

export async function fetchAllContainers(
  customerCode: string = DEFAULT_CUSTOMER_CODE,
  locations: CFSLocation[] = ['LAX', 'NYC']
): Promise<ContainerDetails[]> {
  try {
    console.log('Fetching containers for customer:', customerCode, 'from locations:', locations);
    
    const { data, error } = await supabase.functions.invoke('stg-api', {
      body: { 
        action: 'getAllContainers',
        customerCode,
        locations
      },
    });

    if (error) {
      console.error('Edge function error:', error);
      throw error;
    }

    if (!data.success) {
      console.error('API returned error:', data.error);
      throw new Error(data.error || 'Failed to fetch containers');
    }

    console.log('API returned data count:', Array.isArray(data.data) ? data.data.length : 1);
    
    // Filter to last 3 months and transform
    const rawData = Array.isArray(data.data) ? data.data : [data.data];
    const recentData = rawData.filter((item: any) => isWithinDateRange(item, MONTHS_TO_SHOW));
    
    console.log(`Filtered from ${rawData.length} to ${recentData.length} containers (last ${MONTHS_TO_SHOW} months)`);
    
    const containers = recentData.map(transformContainerData);
    
    return containers;
  } catch (error) {
    console.error('Error fetching containers:', error);
    throw error;
  }
}

export async function searchContainers(filters: SearchFilters): Promise<ContainerDetails[]> {
  try {
    const customerCode = filters.customerCode || DEFAULT_CUSTOMER_CODE;
    
    let action = 'getAllContainers';
    let params: any = { customerCode };

    if (filters.searchValue) {
      switch (filters.searchType) {
        case 'container':
          action = 'getContainerDetails';
          params.containerNumber = filters.searchValue;
          break;
        case 'mbl':
          action = 'getContainerByMBL';
          params.mblNumber = filters.searchValue;
          break;
        case 'hbl':
          action = 'getContainerByHBL';
          params.hblNumber = filters.searchValue;
          break;
      }
    }

    console.log('Searching containers with:', { action, ...params });

    const { data, error } = await supabase.functions.invoke('stg-api', {
      body: { action, ...params },
    });

    if (error) {
      console.error('Edge function error:', error);
      throw error;
    }

    if (!data.success) {
      console.error('API returned error:', data.error);
      // Return empty array for not found cases
      if (data.error?.includes('404') || data.error?.includes('not found')) {
        return [];
      }
      throw new Error(data.error || 'Failed to search containers');
    }

    // For specific searches, don't filter by date (user wants that specific container)
    const rawData = Array.isArray(data.data) ? data.data : data.data ? [data.data] : [];
    
    // Only filter by date for "getAllContainers" action
    const filteredData = action === 'getAllContainers' 
      ? rawData.filter((item: any) => isWithinDateRange(item, MONTHS_TO_SHOW))
      : rawData;
    
    const containers = filteredData.map(transformContainerData);
    
    return containers;
  } catch (error) {
    console.error('Error searching containers:', error);
    throw error;
  }
}

export async function getAirShipmentByMAWB(mawb: string): Promise<AirCFSJobDetails | null> {
  try {
    console.log('Fetching air shipment for MAWB:', mawb);

    const { data, error } = await supabase.functions.invoke('stg-air-api', {
      body: { masterAirWayBillNumber: mawb },
    });

    if (error) {
      console.error('Edge function error:', error);
      throw error;
    }

    if (!data.success) {
      console.error('API returned error:', data.error);
      return null;
    }

    if (!data.data) {
      return null;
    }

    // Transform API response
    const apiData = data.data;
    return {
      masterAirWayBillNumber: apiData.masterAirWayBillNumber || apiData.mawb || mawb,
      houseAirWayBillNumber: apiData.houseAirWayBillNumber || apiData.hawb || '',
      flightNumber: apiData.flightNumber || apiData.flight_number || '',
      origin: apiData.origin || apiData.originAirport || '',
      destination: apiData.destination || apiData.destinationAirport || '',
      eta: apiData.eta || '',
      ata: apiData.ata || '',
      pieces: apiData.pieces || 0,
      weight: apiData.weight || 0,
      weightUnit: apiData.weightUnit || 'KG',
      status: apiData.status || 'IN_TRANSIT',
      consigneeName: apiData.consigneeName || apiData.consignee || '',
      cfsLocation: apiData.cfsLocation || apiData.cfs || '',
      customsStatus: apiData.customsStatus || 'PENDING',
      availabilityDate: apiData.availabilityDate || '',
    };
  } catch (error) {
    console.error('Error fetching air shipment:', error);
    throw error;
  }
}

export async function getAllContainers(
  customerCode: string = DEFAULT_CUSTOMER_CODE,
  locations: CFSLocation[] = ['LAX', 'NYC']
): Promise<ContainerDetails[]> {
  return fetchAllContainers(customerCode, locations);
}

// =============================================
// ARRIVAL TRACKING & DISPATCH MANAGEMENT API
// =============================================

export interface ContainerArrival {
  id: string;
  shipment_id?: string;
  user_id?: string;
  hbl?: string;
  mbl?: string;
  container_number?: string;
  company_name?: string;
  inland_location?: string;
  terminal?: string;
  vessel_name?: string;
  vessel_eta?: string;
  inland_eta?: string;
  lfd: string;
  pick_up_date?: string;
  arrival_status: 'in_transit' | 'vessel_arrived' | 'customs_hold' | 'available_for_pickup' | 'dispatched' | 'picked_up' | 'delivered' | 'empty_returned';
  days_until_lfd?: number;
  dispatch_urgency?: 'normal' | 'warning' | 'urgent' | 'overdue';
  cargo_description?: string;
  pieces?: number;
  weight_lbs?: number;
  cbm?: number;
  stg_last_sync?: string;
  stg_raw_data?: any;
  created_at: string;
  updated_at: string;
}

export interface DispatchAlert {
  id: string;
  container_arrival_id: string;
  shipment_id?: string;
  user_id?: string;
  alert_type: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dispatch_status: 'not_required' | 'pending' | 'scheduled' | 'dispatched' | 'picked_up' | 'completed' | 'cancelled' | 'overdue';
  recommended_dispatch_date?: string;
  scheduled_dispatch_date?: string;
  actual_dispatch_date?: string;
  assigned_to?: string;
  assigned_at?: string;
  notification_sent: boolean;
  notification_sent_at?: string;
  title: string;
  message?: string;
  resolved: boolean;
  resolved_at?: string;
  resolved_by?: string;
  resolution_notes?: string;
  created_at: string;
  updated_at: string;
  container_arrival?: ContainerArrival;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message?: string;
  notification_type: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'sent' | 'read' | 'dismissed';
  container_arrival_id?: string;
  dispatch_alert_id?: string;
  shipment_id?: string;
  action_url?: string;
  action_label?: string;
  read_at?: string;
  dismissed_at?: string;
  created_at: string;
}

/**
 * Sync all containers from STG API to database
 */
export async function syncAllContainersFromSTG(
  customerCode: string = DEFAULT_CUSTOMER_CODE,
  userId?: string
): Promise<{ success: boolean; data?: any; syncResults?: any; message?: string; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('arrival-tracking-api', {
      body: {
        action: 'syncAllContainers',
        customerCode,
        userId,
        syncToDatabase: true,
      },
    });

    if (error) {
      console.error('Error syncing containers:', error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error in syncAllContainersFromSTG:', error);
    throw error;
  }
}

/**
 * Sync containers by CFS location
 */
export async function syncContainersByCFS(
  customerCode: string = DEFAULT_CUSTOMER_CODE,
  cfsCode: string,
  userId?: string
): Promise<{ success: boolean; data?: any; syncResults?: any; message?: string; error?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('arrival-tracking-api', {
      body: {
        action: 'syncContainersByCFS',
        customerCode,
        cfsCode,
        userId,
        syncToDatabase: true,
      },
    });

    if (error) {
      console.error('Error syncing containers by CFS:', error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Error in syncContainersByCFS:', error);
    throw error;
  }
}

/**
 * Get urgent containers requiring dispatch
 */
export async function getUrgentContainers(): Promise<ContainerArrival[]> {
  try {
    const { data, error } = await supabase.functions.invoke('arrival-tracking-api', {
      body: {
        action: 'getUrgentContainers',
      },
    });

    if (error) {
      console.error('Error fetching urgent containers:', error);
      throw error;
    }

    return data.data || [];
  } catch (error) {
    console.error('Error in getUrgentContainers:', error);
    throw error;
  }
}

/**
 * Get active dispatch alerts
 */
export async function getDispatchAlerts(): Promise<DispatchAlert[]> {
  try {
    const { data, error } = await supabase.functions.invoke('arrival-tracking-api', {
      body: {
        action: 'getDispatchAlerts',
      },
    });

    if (error) {
      console.error('Error fetching dispatch alerts:', error);
      throw error;
    }

    return data.data || [];
  } catch (error) {
    console.error('Error in getDispatchAlerts:', error);
    throw error;
  }
}

/**
 * Get notifications for user
 */
export async function getNotifications(userId: string): Promise<Notification[]> {
  try {
    const { data, error } = await supabase.functions.invoke('arrival-tracking-api', {
      body: {
        action: 'getNotifications',
        userId,
      },
    });

    if (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }

    return data.data || [];
  } catch (error) {
    console.error('Error in getNotifications:', error);
    throw error;
  }
}

/**
 * Mark notification as read
 */
export async function markNotificationRead(notificationId: string): Promise<void> {
  try {
    const { data, error } = await supabase.functions.invoke('arrival-tracking-api', {
      body: {
        action: 'markNotificationRead',
        notificationId,
      },
    });

    if (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in markNotificationRead:', error);
    throw error;
  }
}

/**
 * Get container arrivals from database
 */
export async function getContainerArrivals(filters?: {
  status?: string;
  urgency?: string;
  limit?: number;
}): Promise<ContainerArrival[]> {
  try {
    let query = supabase
      .from('container_arrivals')
      .select('*')
      .order('lfd', { ascending: true });

    if (filters?.status) {
      query = query.eq('arrival_status', filters.status);
    }

    if (filters?.urgency) {
      query = query.eq('dispatch_urgency', filters.urgency);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching container arrivals:', error);
      throw error;
    }

    return data || [];
  } catch (error) {
    console.error('Error in getContainerArrivals:', error);
    throw error;
  }
}

/**
 * Update dispatch alert
 */
export async function updateDispatchAlert(
  alertId: string,
  updates: Partial<DispatchAlert>
): Promise<void> {
  try {
    const { error } = await supabase
      .from('dispatch_alerts')
      .update(updates)
      .eq('id', alertId);

    if (error) {
      console.error('Error updating dispatch alert:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in updateDispatchAlert:', error);
    throw error;
  }
}

/**
 * Schedule dispatch for container
 */
export async function scheduleDispatch(data: {
  container_arrival_id: string;
  scheduled_date: string;
  scheduled_time_from?: string;
  scheduled_time_to?: string;
  pickup_location: string;
  pickup_address?: string;
  pickup_terminal?: string;
  delivery_location?: string;
  delivery_address?: string;
  special_instructions?: string;
  created_by?: string;
}): Promise<void> {
  try {
    const { error } = await supabase
      .from('dispatch_schedule')
      .insert({
        ...data,
        status: 'scheduled',
      });

    if (error) {
      console.error('Error scheduling dispatch:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in scheduleDispatch:', error);
    throw error;
  }
}
