import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { Mail, MessageSquare, FileText, Send, Database, Bell, Webhook } from 'lucide-react';

const actionIcons: Record<string, React.ReactNode> = {
  send_email: <Mail className="h-4 w-4" />,
  send_notification: <Bell className="h-4 w-4" />,
  send_sms: <MessageSquare className="h-4 w-4" />,
  create_document: <FileText className="h-4 w-4" />,
  api_call: <Send className="h-4 w-4" />,
  update_database: <Database className="h-4 w-4" />,
  webhook: <Webhook className="h-4 w-4" />,
};

export const ActionNode = memo(({ data, selected }: NodeProps) => {
  const icon = actionIcons[data.actionType as string] || <Send className="h-4 w-4" />;

  return (
    <div className={`
      px-4 py-3 rounded-lg border-2 bg-card shadow-md min-w-[180px]
      ${selected ? 'border-primary ring-2 ring-primary/20' : 'border-primary/50'}
      transition-all duration-200
    `}>
      <Handle
        type="target"
        position={Position.Top}
        className="!w-3 !h-3 !bg-primary !border-2 !border-card"
      />
      <div className="flex items-center gap-2 mb-1">
        <div className="p-1.5 rounded-md bg-primary/20 text-primary">
          {icon}
        </div>
        <span className="text-xs font-semibold uppercase tracking-wide text-primary">
          Action
        </span>
      </div>
      <div className="font-medium text-sm text-foreground">{data.label as string}</div>
      {data.description && (
        <div className="text-xs text-muted-foreground mt-1">{data.description as string}</div>
      )}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !bg-primary !border-2 !border-card"
      />
    </div>
  );
});

ActionNode.displayName = 'ActionNode';
