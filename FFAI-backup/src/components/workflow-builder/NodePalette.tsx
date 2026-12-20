import { 
  Zap, 
  Ship, 
  Clock, 
  Webhook,
  Mail, 
  Bell, 
  MessageSquare, 
  FileText, 
  Send, 
  Database,
  GitBranch,
  Filter,
  Timer
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface NodeTemplate {
  type: 'trigger' | 'action' | 'condition';
  label: string;
  icon: React.ReactNode;
  data: Record<string, any>;
}

const triggers: NodeTemplate[] = [
  { 
    type: 'trigger', 
    label: 'Shipment Created', 
    icon: <Ship className="h-4 w-4" />,
    data: { triggerType: 'shipment_created', description: 'When a new shipment is created' }
  },
  { 
    type: 'trigger', 
    label: 'Status Changed', 
    icon: <Zap className="h-4 w-4" />,
    data: { triggerType: 'status_changed', description: 'When shipment status changes' }
  },
  { 
    type: 'trigger', 
    label: 'Schedule', 
    icon: <Clock className="h-4 w-4" />,
    data: { triggerType: 'schedule', description: 'Run on a schedule' }
  },
  { 
    type: 'trigger', 
    label: 'Webhook', 
    icon: <Webhook className="h-4 w-4" />,
    data: { triggerType: 'webhook', description: 'Triggered by external webhook' }
  },
];

const actions: NodeTemplate[] = [
  { 
    type: 'action', 
    label: 'Send Email', 
    icon: <Mail className="h-4 w-4" />,
    data: { actionType: 'send_email', description: 'Send an email notification' }
  },
  { 
    type: 'action', 
    label: 'Send Notification', 
    icon: <Bell className="h-4 w-4" />,
    data: { actionType: 'send_notification', description: 'Push notification to user' }
  },
  { 
    type: 'action', 
    label: 'Send SMS', 
    icon: <MessageSquare className="h-4 w-4" />,
    data: { actionType: 'send_sms', description: 'Send SMS message' }
  },
  { 
    type: 'action', 
    label: 'Create Document', 
    icon: <FileText className="h-4 w-4" />,
    data: { actionType: 'create_document', description: 'Generate a document' }
  },
  { 
    type: 'action', 
    label: 'API Call', 
    icon: <Send className="h-4 w-4" />,
    data: { actionType: 'api_call', description: 'Make an HTTP request' }
  },
  { 
    type: 'action', 
    label: 'Update Database', 
    icon: <Database className="h-4 w-4" />,
    data: { actionType: 'update_database', description: 'Update a database record' }
  },
];

const conditions: NodeTemplate[] = [
  { 
    type: 'condition', 
    label: 'If/Else', 
    icon: <GitBranch className="h-4 w-4" />,
    data: { conditionType: 'if_else', description: 'Branch based on condition' }
  },
  { 
    type: 'condition', 
    label: 'Filter', 
    icon: <Filter className="h-4 w-4" />,
    data: { conditionType: 'filter', description: 'Filter data based on criteria' }
  },
  { 
    type: 'condition', 
    label: 'Delay', 
    icon: <Timer className="h-4 w-4" />,
    data: { conditionType: 'delay', description: 'Wait for specified time' }
  },
];

function DraggableNode({ template }: { template: NodeTemplate }) {
  const onDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData('application/reactflow/type', template.type);
    event.dataTransfer.setData('application/reactflow/data', JSON.stringify({
      label: template.label,
      ...template.data,
    }));
    event.dataTransfer.effectAllowed = 'move';
  };

  const colorClasses = {
    trigger: 'border-success/30 hover:border-success/60 hover:bg-success/5',
    action: 'border-primary/30 hover:border-primary/60 hover:bg-primary/5',
    condition: 'border-warning/30 hover:border-warning/60 hover:bg-warning/5',
  };

  const iconColorClasses = {
    trigger: 'bg-success/20 text-success',
    action: 'bg-primary/20 text-primary',
    condition: 'bg-warning/20 text-warning',
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className={`
        flex items-center gap-2 p-2.5 rounded-lg border bg-card cursor-grab 
        active:cursor-grabbing transition-all duration-200
        ${colorClasses[template.type]}
      `}
    >
      <div className={`p-1.5 rounded-md ${iconColorClasses[template.type]}`}>
        {template.icon}
      </div>
      <span className="text-sm font-medium text-foreground">{template.label}</span>
    </div>
  );
}

export function NodePalette() {
  return (
    <div className="w-64 bg-card border-r border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-foreground">Components</h3>
        <p className="text-xs text-muted-foreground mt-1">Drag nodes to the canvas</p>
      </div>
      
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          {/* Triggers */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-success mb-3">
              Triggers
            </h4>
            <div className="space-y-2">
              {triggers.map((template) => (
                <DraggableNode key={template.label} template={template} />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-primary mb-3">
              Actions
            </h4>
            <div className="space-y-2">
              {actions.map((template) => (
                <DraggableNode key={template.label} template={template} />
              ))}
            </div>
          </div>

          {/* Conditions */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-warning mb-3">
              Logic
            </h4>
            <div className="space-y-2">
              {conditions.map((template) => (
                <DraggableNode key={template.label} template={template} />
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
