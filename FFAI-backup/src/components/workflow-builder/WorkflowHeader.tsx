import { useState } from 'react';
import { Node, Edge } from '@xyflow/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Save, 
  Play, 
  ArrowLeft, 
  MoreHorizontal,
  Check,
  Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface WorkflowHeaderProps {
  nodes: Node[];
  edges: Edge[];
}

export function WorkflowHeader({ nodes, edges }: WorkflowHeaderProps) {
  const navigate = useNavigate();
  const [workflowName, setWorkflowName] = useState('New Workflow');
  const [isSaving, setIsSaving] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    
    // Simulate saving
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const workflowData = {
      name: workflowName,
      nodes,
      edges,
      updatedAt: new Date().toISOString(),
    };
    
    console.log('Saving workflow:', workflowData);
    toast.success('Workflow saved successfully');
    setIsSaving(false);
  };

  const handleTest = async () => {
    if (nodes.length < 2) {
      toast.error('Add at least one action to test the workflow');
      return;
    }
    
    setIsRunning(true);
    
    // Simulate running
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    toast.success('Workflow test completed successfully');
    setIsRunning(false);
  };

  return (
    <div className="h-14 border-b border-border bg-card px-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/workflows')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        
        <div className="flex items-center gap-3">
          <Input
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            className="h-8 w-48 text-sm font-medium border-transparent hover:border-border focus:border-primary"
          />
          <Badge variant="outline" className="text-xs">
            Draft
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="text-xs text-muted-foreground mr-4">
          {nodes.length} nodes · {edges.length} connections
        </div>
        
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleTest}
          disabled={isRunning}
          className="gap-2"
        >
          {isRunning ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          Test
        </Button>
        
        <Button 
          size="sm" 
          onClick={handleSave}
          disabled={isSaving}
          className="gap-2"
        >
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Duplicate</DropdownMenuItem>
            <DropdownMenuItem>Export</DropdownMenuItem>
            <DropdownMenuItem>Version History</DropdownMenuItem>
            <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
