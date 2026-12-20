import { Node } from '@xyflow/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, Settings } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface NodePropertiesPanelProps {
  selectedNode: Node | null;
  onUpdateNode: (nodeId: string, data: Record<string, any>) => void;
  onDeleteNode: (nodeId: string) => void;
}

export function NodePropertiesPanel({ selectedNode, onUpdateNode, onDeleteNode }: NodePropertiesPanelProps) {
  if (!selectedNode) {
    return (
      <div className="w-72 bg-card border-l border-border flex flex-col items-center justify-center text-center p-6">
        <div className="p-3 rounded-full bg-muted mb-3">
          <Settings className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="font-medium text-foreground">No Node Selected</h3>
        <p className="text-sm text-muted-foreground mt-1">
          Click on a node to view and edit its properties
        </p>
      </div>
    );
  }

  const nodeType = selectedNode.type;
  const data = selectedNode.data;

  return (
    <div className="w-72 bg-card border-l border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground">Properties</h3>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => onDeleteNode(selectedNode.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-1 capitalize">{nodeType} Node</p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          {/* Common Properties */}
          <div className="space-y-2">
            <Label htmlFor="label">Label</Label>
            <Input
              id="label"
              value={(data.label as string) || ''}
              onChange={(e) => onUpdateNode(selectedNode.id, { label: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={(data.description as string) || ''}
              onChange={(e) => onUpdateNode(selectedNode.id, { description: e.target.value })}
              rows={2}
            />
          </div>

          {/* Trigger-specific Properties */}
          {nodeType === 'trigger' && (
            <>
              <div className="space-y-2">
                <Label>Trigger Type</Label>
                <Select
                  value={(data.triggerType as string) || 'shipment_created'}
                  onValueChange={(value) => onUpdateNode(selectedNode.id, { triggerType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="shipment_created">Shipment Created</SelectItem>
                    <SelectItem value="status_changed">Status Changed</SelectItem>
                    <SelectItem value="schedule">Schedule</SelectItem>
                    <SelectItem value="webhook">Webhook</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(data.triggerType as string) === 'schedule' && (
                <div className="space-y-2">
                  <Label htmlFor="cron">Schedule (Cron)</Label>
                  <Input
                    id="cron"
                    placeholder="0 9 * * *"
                    value={(data.cron as string) || ''}
                    onChange={(e) => onUpdateNode(selectedNode.id, { cron: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground">e.g., "0 9 * * *" for daily at 9am</p>
                </div>
              )}

              {(data.triggerType as string) === 'webhook' && (
                <div className="space-y-2">
                  <Label htmlFor="webhookUrl">Webhook URL</Label>
                  <Input
                    id="webhookUrl"
                    value={(data.webhookUrl as string) || ''}
                    onChange={(e) => onUpdateNode(selectedNode.id, { webhookUrl: e.target.value })}
                    readOnly
                    placeholder="Generated on save"
                  />
                </div>
              )}
            </>
          )}

          {/* Action-specific Properties */}
          {nodeType === 'action' && (
            <>
              <div className="space-y-2">
                <Label>Action Type</Label>
                <Select
                  value={(data.actionType as string) || 'send_email'}
                  onValueChange={(value) => onUpdateNode(selectedNode.id, { actionType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="send_email">Send Email</SelectItem>
                    <SelectItem value="send_notification">Send Notification</SelectItem>
                    <SelectItem value="send_sms">Send SMS</SelectItem>
                    <SelectItem value="create_document">Create Document</SelectItem>
                    <SelectItem value="api_call">API Call</SelectItem>
                    <SelectItem value="update_database">Update Database</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(data.actionType as string) === 'send_email' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="emailTo">To</Label>
                    <Input
                      id="emailTo"
                      placeholder="recipient@example.com"
                      value={(data.emailTo as string) || ''}
                      onChange={(e) => onUpdateNode(selectedNode.id, { emailTo: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emailSubject">Subject</Label>
                    <Input
                      id="emailSubject"
                      placeholder="Email subject"
                      value={(data.emailSubject as string) || ''}
                      onChange={(e) => onUpdateNode(selectedNode.id, { emailSubject: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emailBody">Body</Label>
                    <Textarea
                      id="emailBody"
                      placeholder="Email content..."
                      value={(data.emailBody as string) || ''}
                      onChange={(e) => onUpdateNode(selectedNode.id, { emailBody: e.target.value })}
                      rows={4}
                    />
                  </div>
                </>
              )}

              {(data.actionType as string) === 'api_call' && (
                <>
                  <div className="space-y-2">
                    <Label>Method</Label>
                    <Select
                      value={(data.apiMethod as string) || 'GET'}
                      onValueChange={(value) => onUpdateNode(selectedNode.id, { apiMethod: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GET">GET</SelectItem>
                        <SelectItem value="POST">POST</SelectItem>
                        <SelectItem value="PUT">PUT</SelectItem>
                        <SelectItem value="DELETE">DELETE</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="apiUrl">URL</Label>
                    <Input
                      id="apiUrl"
                      placeholder="https://api.example.com/endpoint"
                      value={(data.apiUrl as string) || ''}
                      onChange={(e) => onUpdateNode(selectedNode.id, { apiUrl: e.target.value })}
                    />
                  </div>
                </>
              )}
            </>
          )}

          {/* Condition-specific Properties */}
          {nodeType === 'condition' && (
            <>
              <div className="space-y-2">
                <Label>Condition Type</Label>
                <Select
                  value={(data.conditionType as string) || 'if_else'}
                  onValueChange={(value) => onUpdateNode(selectedNode.id, { conditionType: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="if_else">If/Else</SelectItem>
                    <SelectItem value="filter">Filter</SelectItem>
                    <SelectItem value="delay">Delay</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {(data.conditionType as string) === 'if_else' && (
                <div className="space-y-2">
                  <Label htmlFor="condition">Condition</Label>
                  <Textarea
                    id="condition"
                    placeholder="e.g., shipment.status === 'delivered'"
                    value={(data.condition as string) || ''}
                    onChange={(e) => onUpdateNode(selectedNode.id, { condition: e.target.value })}
                    rows={3}
                  />
                </div>
              )}

              {(data.conditionType as string) === 'delay' && (
                <div className="space-y-2">
                  <Label htmlFor="delayMinutes">Delay (minutes)</Label>
                  <Input
                    id="delayMinutes"
                    type="number"
                    placeholder="5"
                    value={(data.delayMinutes as string) || ''}
                    onChange={(e) => onUpdateNode(selectedNode.id, { delayMinutes: e.target.value })}
                  />
                </div>
              )}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
