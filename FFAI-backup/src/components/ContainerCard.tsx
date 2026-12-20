import { ContainerDetails } from '@/types/cfs';
import { StatusBadge } from './StatusBadge';
import { 
  Ship, 
  Calendar, 
  MapPin, 
  Package, 
  Scale, 
  FileText, 
  Building2,
  CheckCircle2,
  Clock,
  AlertTriangle
} from 'lucide-react';

interface ContainerCardProps {
  container: ContainerDetails;
  onClick?: () => void;
}

export function ContainerCard({ container, onClick }: ContainerCardProps) {
  const getCustomsIcon = () => {
    switch (container.customsStatus) {
      case 'CLEARED':
        return <CheckCircle2 className="h-4 w-4 text-success" />;
      case 'PENDING':
        return <Clock className="h-4 w-4 text-warning" />;
      case 'EXAM_REQUIRED':
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <div 
      className="rounded-xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-all duration-300 animate-slide-up cursor-pointer"
      onClick={onClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-lg font-bold text-foreground">
              {container.containerNumber}
            </span>
            <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded">
              {container.containerSize}' {container.containerType}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{container.consigneeName}</p>
        </div>
        <StatusBadge status={container.status} />
      </div>

      {/* Vessel Info */}
      <div className="flex items-center gap-2 mb-4 p-3 rounded-lg bg-muted/50">
        <Ship className="h-5 w-5 text-primary" />
        <div>
          <p className="text-sm font-medium text-foreground">{container.vesselName}</p>
          <p className="text-xs text-muted-foreground">Voyage: {container.voyageNumber}</p>
        </div>
      </div>

      {/* Route */}
      <div className="flex items-center gap-2 mb-4">
        <div className="flex-1">
          <p className="text-xs text-muted-foreground mb-1">Origin</p>
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-sm font-medium">{container.portOfLoading}</span>
          </div>
        </div>
        <div className="flex-shrink-0 w-12 border-t-2 border-dashed border-border" />
        <div className="flex-1 text-right">
          <p className="text-xs text-muted-foreground mb-1">Destination</p>
          <div className="flex items-center justify-end gap-1.5">
            <span className="text-sm font-medium">{container.portOfDischarge}</span>
            <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* Dates Grid */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-2.5 rounded-lg bg-muted/30">
          <div className="flex items-center gap-1.5 mb-1">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">ETA</span>
          </div>
          <p className="text-sm font-medium">{container.eta || '-'}</p>
        </div>
        <div className="p-2.5 rounded-lg bg-muted/30">
          <div className="flex items-center gap-1.5 mb-1">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">ATA</span>
          </div>
          <p className="text-sm font-medium">{container.ata || '-'}</p>
        </div>
        <div className="p-2.5 rounded-lg bg-success/10">
          <div className="flex items-center gap-1.5 mb-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-success" />
            <span className="text-xs text-muted-foreground">Available</span>
          </div>
          <p className="text-sm font-medium text-success">{container.availabilityDate || '-'}</p>
        </div>
        <div className="p-2.5 rounded-lg bg-warning/10">
          <div className="flex items-center gap-1.5 mb-1">
            <AlertTriangle className="h-3.5 w-3.5 text-warning" />
            <span className="text-xs text-muted-foreground">Last Free Day</span>
          </div>
          <p className="text-sm font-medium text-warning">{container.lastFreeDay || '-'}</p>
        </div>
      </div>

      {/* Cargo Info */}
      <div className="flex items-center gap-4 mb-4 text-sm">
        <div className="flex items-center gap-1.5">
          <Package className="h-4 w-4 text-muted-foreground" />
          <span>{container.pieces} pcs</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Scale className="h-4 w-4 text-muted-foreground" />
          <span>{container.weight.toLocaleString()} {container.weightUnit}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-muted-foreground">Vol:</span>
          <span>{container.volume} {container.volumeUnit}</span>
        </div>
      </div>

      {/* Document Status */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            {getCustomsIcon()}
            <span className="text-muted-foreground">Customs: {container.customsStatus}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">D/O: {container.deliveryOrderStatus}</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          <Building2 className="h-4 w-4 text-muted-foreground" />
          <span className="text-muted-foreground">{container.cfsLocation}</span>
        </div>
      </div>
    </div>
  );
}
