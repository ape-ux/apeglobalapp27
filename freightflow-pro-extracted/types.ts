
export type Status = 'In Transit' | 'Delivered' | 'Pending' | 'Customs Hold' | 'Completed' | 'Ready' | 'Building' | 'Departed' | 'Arrived' | 'At Terminal';

export interface CFSInfo {
  terminalName: string;
  availableDate: string;
  lastFreeDay: string;
  pickupStatus: 'Pending' | 'Scheduled' | 'In Progress' | 'Picked Up';
  containerNumber?: string;
  vgmWeight?: string;
}

export interface CustomsInfo {
  status: 'Pending' | 'Cleared' | 'Hold';
  reason?: string;
  expectedResolution?: string;
  entryNumber?: string;
  lastUpdate?: string;
}

export interface Shipment {
  id: string;
  ref: string;
  customer: string;
  origin: string;
  originCode: string;
  destination: string;
  destinationCode: string;
  status: Status;
  mode: 'Air' | 'Ocean' | 'Road';
  weight: string;
  volume: string;
  eta: string;
  etd: string;
  carrier?: string;
  predictedEta?: string;
  predictionConfidence?: number;
  predictionReasoning?: string;
  cfsInfo?: CFSInfo;
  customsInfo?: CustomsInfo;
}

export interface Quote {
  id: string;
  customer: string;
  origin: string;
  destination: string;
  value: number;
  status: 'Sent' | 'Draft' | 'Accepted' | 'Expired' | 'AI Generated';
  date: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export enum Type {
  TYPE_UNSPECIFIED = 'TYPE_UNSPECIFIED',
  STRING = 'STRING',
  NUMBER = 'NUMBER',
  INTEGER = 'INTEGER',
  BOOLEAN = 'BOOLEAN',
  ARRAY = 'ARRAY',
  OBJECT = 'OBJECT',
  NULL = 'NULL',
}
