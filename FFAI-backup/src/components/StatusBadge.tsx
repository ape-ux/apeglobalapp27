import { Badge } from '@/components/ui/badge';
import { ContainerStatus, ShipmentStatus } from '@/types/cfs';

interface StatusBadgeProps {
  status: ContainerStatus | ShipmentStatus;
}

const statusConfig: Record<ContainerStatus | ShipmentStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info' | 'muted' }> = {
  IN_TRANSIT: { label: 'In Transit', variant: 'info' },
  AT_PORT: { label: 'At Port', variant: 'secondary' },
  IN_CFS: { label: 'In CFS', variant: 'secondary' },
  AVAILABLE: { label: 'Available', variant: 'success' },
  ON_HOLD: { label: 'On Hold', variant: 'warning' },
  DELIVERED: { label: 'Delivered', variant: 'muted' },
  PENDING_CUSTOMS: { label: 'Pending Customs', variant: 'warning' },
  BOOKED: { label: 'Booked', variant: 'outline' },
  ARRIVED: { label: 'Arrived', variant: 'secondary' },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status] || { label: status, variant: 'default' as const };
  
  return (
    <Badge variant={config.variant}>
      {config.label}
    </Badge>
  );
}
