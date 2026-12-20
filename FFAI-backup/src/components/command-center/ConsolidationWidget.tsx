import { ArrowRight } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';

export function ConsolidationWidget() {
  const navigate = useNavigate();
  
  const consolidation = {
    name: 'MIA-SANTOS-W25',
    currentVolume: 45,
    maxVolume: 60,
    bookings: 8,
    etd: 'July 5, 2025',
  };

  const fillPercentage = Math.round((consolidation.currentVolume / consolidation.maxVolume) * 100);

  const handleViewDetails = () => {
    navigate(`/lcl/loading-plan?consolidation=${consolidation.name}`);
  };

  return (
    <div className="bg-card rounded-xl border border-border p-4 shadow-sm animate-slide-up" style={{ animationDelay: '250ms' }}>
      <h3 className="text-sm font-semibold text-foreground mb-3">This Week's Consolidation</h3>
      
      <p className="text-sm font-medium text-foreground mb-2">{consolidation.name}</p>
      
      <Progress value={fillPercentage} className="h-2 mb-2" />
      
      <div className="flex justify-between text-xs text-muted-foreground mb-3">
        <span>Volume: {consolidation.currentVolume} / {consolidation.maxVolume} CBM</span>
        <span>{fillPercentage}% Full</span>
      </div>

      <div className="space-y-1 text-xs text-muted-foreground">
        <p><span className="font-medium text-foreground">Bookings:</span> {consolidation.bookings} LCL Shipments</p>
        <p><span className="font-medium text-foreground">ETD:</span> {consolidation.etd}</p>
      </div>

      <button 
        onClick={handleViewDetails}
        className="mt-3 text-xs text-primary font-medium hover:underline flex items-center gap-1"
      >
        View Plan Details
        <ArrowRight className="h-3 w-3" />
      </button>
    </div>
  );
}
