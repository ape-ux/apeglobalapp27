import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Zap, Ship, Plane, Clock, Mail } from 'lucide-react';

const triggerIcons: Record<string, React.ReactNode> = {
  shipment_created: <Ship className="h-4 w-4" />,
  shipment_delivered: <Plane className="h-4 w-4" />,
  schedule: <Clock className="h-4 w-4" />,
  webhook: <Zap className="h-4 w-4" />,
  email_received: <Mail className="h-4 w-4" />,
};

export const TriggerNode = memo(({ data, selected }: NodeProps) => {
  const icon = triggerIcons[data.triggerType as string] || <Zap className="h-4 w-4" />;

  return (
    <div className={`
      px-4 py-3 rounded-lg border-2 bg-card shadow-md min-w-[180px]
      ${selected ? 'border-success ring-2 ring-success/20' : 'border-success/50'}
      transition-all duration-200
    `}>
      <div className="flex items-center gap-2 mb-1">
        <div className="p-1.5 rounded-md bg-success/20 text-success">
          {icon}
        </div>
        <span className="text-xs font-semibold uppercase tracking-wide text-success">
          Trigger
        </span>
      </div>
      <div className="font-medium text-sm text-foreground">{data.label as string}</div>
      {data.description && (
        <div className="text-xs text-muted-foreground mt-1">{data.description as string}</div>
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-success !border-2 !border-card"
      />
    </div>
  );
});

TriggerNode.displayName = 'TriggerNode';
