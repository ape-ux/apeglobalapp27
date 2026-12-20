import { useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Workflow, Play, Pause, MoreHorizontal, Edit } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const mockWorkflows = [
  {
    id: '1',
    name: 'Auto-Quote Request',
    description: 'Automatically request quotes when new shipment is created',
    status: 'active',
    lastRun: '2 hours ago',
    runs: 156,
  },
  {
    id: '2',
    name: 'Delivery Notification',
    description: 'Send email when shipment status changes to delivered',
    status: 'active',
    lastRun: '30 minutes ago',
    runs: 892,
  },
  {
    id: '3',
    name: 'Exception Alert',
    description: 'Alert team when shipment has exception status',
    status: 'paused',
    lastRun: '1 day ago',
    runs: 45,
  },
];

export default function Workflows() {
  const navigate = useNavigate();

  return (
    <AppLayout title="Workflows" subtitle="Automate your logistics operations">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Workflow Automation</h1>
            <p className="text-muted-foreground">Create and manage automated workflows</p>
          </div>
          <Button className="gap-2" onClick={() => navigate('/workflows/new')}>
            <Plus className="h-4 w-4" />
            New Workflow
          </Button>
        </div>

        {/* Workflow Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mockWorkflows.map((workflow) => (
            <Card key={workflow.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Workflow className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{workflow.name}</CardTitle>
                    <Badge 
                      variant={workflow.status === 'active' ? 'default' : 'secondary'}
                      className="mt-1"
                    >
                      {workflow.status}
                    </Badge>
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => navigate('/workflows/new')}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem>Duplicate</DropdownMenuItem>
                    <DropdownMenuItem>View Logs</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardHeader>
              <CardContent>
                <CardDescription className="mb-4">{workflow.description}</CardDescription>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Last run: {workflow.lastRun}</span>
                  <span className="font-medium">{workflow.runs} runs</span>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" className="flex-1 gap-1">
                    {workflow.status === 'active' ? (
                      <>
                        <Pause className="h-3 w-3" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" /> Resume
                      </>
                    )}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => navigate('/workflows/new')}
                  >
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Create New Card */}
          <Card 
            className="border-dashed hover:border-primary/50 hover:bg-muted/50 transition-colors cursor-pointer"
            onClick={() => navigate('/workflows/new')}
          >
            <CardContent className="flex flex-col items-center justify-center h-full min-h-[200px] gap-3">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                <Plus className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground font-medium">Create New Workflow</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
