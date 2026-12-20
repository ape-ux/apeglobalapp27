
import React, { useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { Shipment } from '../types';
import ShipmentDetailsModal from '../components/ShipmentDetailsModal';
import ShipmentHistory from './ShipmentHistory';

const ShipmentList: React.FC = () => {
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);

  const shipments: Shipment[] = [
    { 
      id: 'BKG-98210', ref: 'HBL-223', customer: 'Acme Global Logistics', origin: 'Shanghai', originCode: 'CNSHA', destination: 'Los Angeles', destinationCode: 'USLAX', 
      status: 'At Terminal', mode: 'Ocean', weight: '345 kg', volume: '2.5 cbm', eta: 'Oct 24, 2023', etd: 'Oct 20, 2023', carrier: 'ONE', 
      predictedEta: 'Oct 23, 2023',
      cfsInfo: { terminalName: 'Yusen Terminals (YTI)', availableDate: 'Oct 21, 2023', lastFreeDay: 'Oct 25, 2023', pickupStatus: 'Pending', containerNumber: 'ONEY128821' },
      customsInfo: { status: 'Cleared', entryNumber: 'ENT-882109', lastUpdate: 'Oct 22, 2023' }
    },
    { 
      id: 'BKG-98442', ref: 'HBL-881', customer: 'FastElectronics Inc.', origin: 'Rotterdam', originCode: 'NLRTM', destination: 'New York', destinationCode: 'USNYC', 
      status: 'Arrived', mode: 'Ocean', weight: '12,500 kg', volume: '32 cbm', eta: 'Oct 20, 2023', etd: 'Oct 05, 2023', carrier: 'Maersk', 
      predictedEta: 'Oct 20, 2023',
      cfsInfo: { terminalName: 'Maersk APM Terminals', availableDate: 'Oct 20, 2023', lastFreeDay: 'Oct 24, 2023', pickupStatus: 'Scheduled', containerNumber: 'MAEU881921' },
      customsInfo: { status: 'Cleared', entryNumber: 'ENT-442101', lastUpdate: 'Oct 19, 2023' }
    },
    { 
      id: 'BKG-99102', ref: 'HBL-109', customer: 'Global Sources Ltd.', origin: 'Tokyo', originCode: 'JPTYO', destination: 'Singapore', destinationCode: 'SGSIN', 
      status: 'At Terminal', mode: 'Ocean', weight: '8,200 kg', volume: '18 cbm', eta: 'Oct 28, 2023', etd: 'Oct 22, 2023', carrier: 'MSC', 
      predictedEta: 'Oct 30, 2023',
      cfsInfo: { terminalName: 'PSA Singapore (Terminal 3)', availableDate: 'Oct 28, 2023', lastFreeDay: 'Oct 29, 2023', pickupStatus: 'In Progress', containerNumber: 'MSCU109283' },
      customsInfo: { status: 'Hold', reason: 'Missing Commercial Invoice Signature', expectedResolution: '24-48 Hours', entryNumber: 'ENT-991022', lastUpdate: 'Oct 27, 2023' }
    },
    { 
      id: 'BKG-98821', ref: 'HBL-554', customer: 'TechMotors Co.', origin: 'Hamburg', originCode: 'DEHAM', destination: 'Dubai', destinationCode: 'DXB', 
      status: 'Departed', mode: 'Air', weight: '1,100 kg', volume: '6 cbm', eta: 'Nov 02, 2023', etd: 'Oct 30, 2023', carrier: 'DHL', 
      predictedEta: 'Nov 01, 2023',
      customsInfo: { status: 'Pending', lastUpdate: 'Oct 30, 2023' }
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Transit': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'Arrived': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400';
      case 'At Terminal': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      case 'Building': return 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-300';
      case 'Departed': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTrackingUrl = (shipment: Shipment) => {
    const { id, carrier, mode } = shipment;
    const cleanId = id.replace(/[^a-zA-Z0-9]/g, '');
    
    if (!carrier) return `https://www.track-trace.com/${mode === 'Air' ? 'aircargo' : 'container'}/${cleanId}`;

    const c = carrier.toLowerCase();
    if (c.includes('maersk')) return `https://www.maersk.com/tracking?containerNumber=${cleanId}`;
    if (c.includes('msc')) return `https://www.msc.com/en/track-a-shipment?number=${cleanId}`;
    if (c.includes('one')) return `https://ecomm.one-line.com/ecom/CUP_HOM_3301.do?sessLocale=en`;
    if (c.includes('fedex')) return `https://www.fedex.com/fedextrack/?trknbr=${cleanId}`;
    if (c.includes('dhl')) return `https://www.dhl.com/en/express/tracking.html?AWB=${cleanId}`;
    
    return `https://www.track-trace.com/${mode === 'Air' ? 'aircargo' : 'container'}/${cleanId}`;
  };

  const getStorageMetrics = (s: Shipment) => {
    if (!s.cfsInfo) return null;
    const isCritical = s.id === 'BKG-99102';
    const isModerate = s.id === 'BKG-98210';
    
    return {
      percent: isCritical ? 95 : isModerate ? 60 : 25,
      daysLeft: isCritical ? 1 : isModerate ? 2 : 4,
      color: isCritical ? 'bg-red-500' : isModerate ? 'bg-orange-500' : 'bg-emerald-500',
      textColor: isCritical ? 'text-red-600' : isModerate ? 'text-orange-600' : 'text-emerald-600'
    };
  };

  const renderPickupProgress = (status?: 'Pending' | 'Scheduled' | 'In Progress' | 'Picked Up') => {
    if (!status) return null;

    const steps = ['Pending', 'Scheduled', 'In Progress', 'Picked Up'];
    const currentIdx = steps.indexOf(status);
    
    return (
      <div className="flex flex-col gap-1.5 w-full mt-1">
        <div className="flex gap-1">
          {steps.map((step, idx) => {
            const isActive = idx <= currentIdx;
            const isCurrent = idx === currentIdx;
            
            let colorClass = 'bg-slate-200 dark:bg-slate-700';
            if (isActive) {
              if (status === 'Picked Up') colorClass = 'bg-emerald-500';
              else if (status === 'In Progress') colorClass = 'bg-blue-500';
              else if (status === 'Scheduled') colorClass = 'bg-primary';
              else colorClass = 'bg-slate-400';
            }

            return (
              <div 
                key={step} 
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${colorClass} ${isCurrent ? 'opacity-100 shadow-[0_0_8px_rgba(36,99,235,0.4)]' : 'opacity-60'}`}
                title={step}
              />
            );
          })}
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`text-[9px] font-black uppercase tracking-wider ${
            status === 'Picked Up' ? 'text-emerald-600' : 
            status === 'In Progress' ? 'text-blue-600' : 
            status === 'Scheduled' ? 'text-primary' : 'text-slate-500'
          }`}>
            Pickup: {status}
          </span>
          {status === 'In Progress' && <span className="flex h-1.5 w-1.5 rounded-full bg-blue-500 animate-ping"></span>}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Operations Monitor</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Terminal logistics and real-time shipment intelligence dashboard.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center justify-center gap-2 px-4 py-2 bg-surface-light dark:bg-surface-dark border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 text-sm font-bold shadow-sm transition-colors">
            <span className="material-symbols-outlined text-[20px]">file_download</span>
            Export
          </button>
          <button className="flex items-center gap-2 px-5 py-2 bg-primary hover:bg-blue-600 text-white rounded-lg text-sm font-bold transition-colors