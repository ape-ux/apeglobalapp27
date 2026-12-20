import { CheckSquare } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const assignments = [
  {
    id: 1,
    title: 'Finalize booking #BK-1024',
    dueDate: 'Tomorrow',
    priority: 'high',
  },
  {
    id: 2,
    title: 'Confirm CFS drop-off for WR-23205',
    dueDate: 'July 3, 2025',
    priority: 'normal',
  },
  {
    id: 3,
    title: 'Upload Bill of Lading for #MAEU12345',
    dueDate: 'July 4, 2025',
    priority: 'normal',
  },
];

export function MyAssignments() {
  return (
    <div className="bg-card rounded-xl border border-border p-5 shadow-sm animate-slide-up" style={{ animationDelay: '150ms' }}>
      <div className="flex items-center gap-2 mb-4">
        <CheckSquare className="h-5 w-5 text-primary" />
        <h3 className="text-base font-semibold text-foreground">My Assignments</h3>
      </div>

      <div className="space-y-3">
        {assignments.map((assignment) => (
          <div
            key={assignment.id}
            className="border border-border rounded-lg p-4 hover:bg-muted/30 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium text-sm text-foreground">{assignment.title}</p>
                <p className="text-xs text-muted-foreground mt-1">Due: {assignment.dueDate}</p>
              </div>
              <button className="text-xs text-primary font-medium hover:underline">
                View Details
              </button>
            </div>
            <Badge
              variant={assignment.priority === 'high' ? 'destructive' : 'secondary'}
              className="mt-2 text-xs"
            >
              {assignment.priority === 'high' ? 'High Priority' : 'Normal Priority'}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
