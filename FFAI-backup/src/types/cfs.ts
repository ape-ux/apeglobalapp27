export interface ContainerDetails {
  containerNumber: string;
  containerSize: string;
  containerType: string;
  sealNumber: string;
  vesselName: string;
  voyageNumber: string;
  portOfLoading: string;
  portOfDischarge: string;
  eta: string;
  ata: string;
  availabilityDate: string;
  lastFreeDay: string;
  status: ContainerStatus;
  pieces: number;
  weight: number;
  weightUnit: string;
  volume: number;
  volumeUnit: string;
  consigneeName: string;
  houseBillNumber: string;
  masterBillNumber: string;
  cfsLocation: string;
  customsStatus: string;
  freightStatus: string;
  deliveryOrderStatus: string;
  // Extended fields for detailed view
  stgReferenceNumber?: string;
  customerReference?: string;
  sailed?: string;
  dischargeDate?: string;
  pierLfd?: string;
  availableAtPier?: string;
  appointmentDateTime?: string;
  dispatched?: string;
  outgated?: string;
  dateIn?: string;
  goStartDate?: string;
  returnEmptyDate?: string;
  shipDate?: string;
  destination?: string;
  itNumber?: string;
  loadNumber?: string;
  trailerNumber?: string;
  pickUpAgent?: string;
  proNumber?: string;
  deliveryProNumber?: string;
  pickUpNumber?: string;
  cargoOnHold?: boolean;
  marksHold?: boolean;
  exchangePallets?: number;
  headload?: boolean;
  trackingNumber?: string;
  packageType?: string;
  // Additional cargo details
  piecesManifested?: number;
  piecesReceived?: number;
  palletsReceived?: number;
  cargoDescription?: string;
  stripDate?: string;
  shippingStatus?: string;
  // Warehouse information
  warehouseName?: string;
  warehouseAddress?: string;
  warehouseCity?: string;
  warehouseState?: string;
  warehouseZipcode?: string;
  warehousePhone?: string;
  warehouseEmail?: string;
  // Attachments and milestones
  attachments?: string[];
  milestones?: Milestone[];
  hblDetails?: HBLDetail[];
}

export interface Milestone {
  code: string;
  description: string;
  statusDateTime: string;
  city: string;
  state: string;
}

export interface HBLDetail {
  amsHblNumber: string;
  hblNumber: string;
  pieces: number;
  packageType: string;
  weight: number;
  volume: number;
  description: string;
  itd?: string;
  hl?: boolean;
  hold?: boolean;
  marksHold?: boolean;
  hazmat?: boolean;
  shipDate?: string;
  stgDelivery?: string;
  jobNumber?: string;
  lotNumber?: string;
}

export type ContainerStatus = 
  | 'IN_TRANSIT'
  | 'AT_PORT'
  | 'IN_CFS'
  | 'AVAILABLE'
  | 'ON_HOLD'
  | 'DELIVERED'
  | 'PENDING_CUSTOMS';

export type ShipmentStatus = 
  | 'BOOKED'
  | 'IN_TRANSIT'
  | 'ARRIVED'
  | 'AVAILABLE'
  | 'ON_HOLD'
  | 'DELIVERED';

export interface SearchFilters {
  searchType: 'container' | 'mbl' | 'hbl' | 'mawb';
  searchValue: string;
  customerCode?: string;
  cfsCode?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface AirCFSJobDetails {
  masterAirWayBillNumber: string;
  houseAirWayBillNumber: string;
  flightNumber: string;
  origin: string;
  destination: string;
  eta: string;
  ata: string;
  pieces: number;
  weight: number;
  weightUnit: string;
  status: ShipmentStatus;
  consigneeName: string;
  cfsLocation: string;
  customsStatus: string;
  availabilityDate: string;
}

export interface CFSLocation {
  code: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
}
