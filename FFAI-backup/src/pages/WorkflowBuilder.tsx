import { AppLayout } from '@/components/layout/AppLayout';
import { WorkflowCanvas } from '@/components/workflow-builder/WorkflowCanvas';

export default function WorkflowBuilder() {
  return (
    <AppLayout>
      <div className="h-[calc(100vh-3.5rem)]">
        <WorkflowCanvas />
      </div>
    </AppLayout>
  );
}
