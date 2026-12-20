import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { GitBranch } from 'lucide-react';

export const ConditionNode = memo(({ data, selected }: NodeProps) => {
  return (
    <div className={`
      px-4 py-3 rounded-lg border-2 bg-card shadow-md min-w-[180px]
      ${selected ? 'border-warning ring-2 ring-warning/20' : 'border-warning/50'}
      transition-all duration-200
    `}>
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-warning !border-2 !border-card"
      />
      <div className="flex items-center gap-2 mb-1">
        <div className="p-1.5 rounded-md bg-warning/20 text-warning">
          <GitBranch className="h-4 w-4" />
        </div>
        <span className="text-xs font-semibold uppercase tracking-wide text-warning">
          Condition
        </span>
      </div>
      <div className="font-medium text-sm text-foreground">{data.label as string}</div>
      {data.description && (
        <div className="text-xs text-muted-foreground mt-1">{data.description as string}</div>
      )}
      <div className="flex justify-between mt-3 text-xs">
        <div className="flex flex-col items-center">
          <span className="text-success font-medium mb-1">Yes</span>
          <Handle
            type="source"
            position={Position.Bottom}
            id="yes"
            className="!relative !top-0 !left-0 !transform-none !w-3 !h-3 !bg-success !border-2 !border-card"
          />
        </div>
        <div className="flex flex-col items-center">
          <span className="text-destructive font-medium mb-1">No</span>
          <Handle
            type="source"
            position={Position.Bottom}
            id="no"
            className="!relative !top-0 !left-0 !transform-none !w-3 !h-3 !bg-destructive !border-2 !border-card"
          />
        </div>
      </div>
    </div>
  );
});

ConditionNode.displayName = 'ConditionNode';
