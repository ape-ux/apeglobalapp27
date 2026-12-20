import { AirCFSJobDetails } from '@/types/cfs';
import { StatusBadge } from './StatusBadge';
import { 
  Plane, 
  Calendar, 
  MapPin, 
  Package, 
  Scale, 
  Building2,
  CheckCircle2,
  Clock
} from 'lucide-react';

interface AirShipmentCardProps {
  shipment: AirCFSJobDetails;
}

export function AirShipmentCard({ shipment }: AirShipmentCardProps) {
  const getCustomsIcon = () => {
    switch (shipment.customsStatus) {
      case 'CLEARED':
        return <CheckCircle2 className="h-4 w-4 text-success" />;
      default:
        return <Clock className="h-4 w-4 text-warning" />;
    }
  };

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-all duration-300 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-lg font-bold text-foreground">
              {shipment.masterAirWayBillNumber}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{shipment.consigneeName}</p>
          <p className="text-xs text-muted-foreground mt-1">HAWB: {shipment.houseAirWayBillNumber}</p>
        </div>
        <StatusBadge status={shipment.status} />
      </div>

      {/* Flight Info */}
      <div className="flex items-center gap-2 mb-4 p-3 rounded-lg bg-muted/50">
        <Plane className="h-5 w-5 text-primary" />
        <div>
          <p className="text-sm font-medium text-foreground">Flight {shipment.flightNumber}</p>
        </div>
      </div>

      {/* Route */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1">
          <p className="text-xs text-muted-foreground mb-1">Origin</p>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-sm font-medium">{shipment.origin}</span>
          </div>
        </div>
        <div className="flex-shrink-0">
          <Plane className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="flex-1 text-right">
          <p className="text-xs text-muted-foreground mb-1">Destination</p>
          <div className="flex items-center justify-end gap-1.5">
            <span className="text-sm font-medium">{shipment.destination}</span>
            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Dates Grid */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="p-2.5 rounded-lg bg-muted/30">
          <div className="flex items-center gap-1.5 mb-1">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">ETA</span>
          </div>
          <p className="text-sm font-medium">{shipment.eta || '-'}</p>
        </div>
        <div className="p-2.5 rounded-lg bg-muted/30">
          <div className="flex items-center gap-1.5 mb-1">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">ATA</span>
          </div>
          <p className="text-sm font-medium">{shipment.ata || '-'}</p>
        </div>
        <div className="p-2.5 rounded-lg bg-success/10">
          <div className="flex items-center gap-1.5 mb-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-success" />
            <span className="text-xs text-muted-foreground">Available</span>
          </div>
          <p className="text-sm font-medium text-success">{shipment.availabilityDate || '-'}</p>
        </div>
      </div>

      {/* Cargo Info */}
      <div className="flex items-center gap-4 mb-4 text-sm">
        <div className="flex items-center gap-1.5">
          <Package className="h-4 w-4 text-muted-foreground" />
          <span>{shipment.pieces} pcs</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Scale className="h-4 w-4 text-muted-foreground" />
          <span>{shipment.weight.toLocaleString()} {shipment.weightUnit}</span>
        </div>
      </div>

      {/* Document Status */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center gap-1.5 text-xs">
          {getCustomsIcon()}
          <span className="text-muted-foreground">Customs: {shipment.customsStatus}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">{shipment.cfsLocation}</span>
        </div>
      </div>
    </div>
  );
}
