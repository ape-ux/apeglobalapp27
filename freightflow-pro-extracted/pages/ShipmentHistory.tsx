
import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

interface HistoryEvent {
  date: string;
  time: string;
  status: string;
  location: string;
  description: string;
  icon: string;
  type: 'milestone' | 'update' | 'alert';
}

const TimelineItem: React.FC<{ event: HistoryEvent; index: number }> = ({ event, index }) => {
  const [isVisible, setIsVisible] = useState(false);
  const itemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px', // Trigger slightly before it fully enters
      }
    );

    if (itemRef.current) {
      observer.observe(itemRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div 
      ref={itemRef}
      className={`relative flex gap-8 group transition-all duration-700 ease-out ${
        isVisible 
          ? 'opacity-100 translate-y-0' 
          : 'opacity-0 translate-y-12'
      }`}
      style={{ transitionDelay: `${index % 3 * 100}ms` }}
    >
      {/* Timeline Node */}
      <div className={`relative z-10 size-12 rounded-full border-4 border-background-light dark:border-background-dark flex items-center justify-center shadow-sm transition-transform group-hover:scale-110 shrink-0 ${
        event.type === 'milestone' ? 'bg-primary text-white' : 
        event.type === 'alert' ? 'bg-red-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
      }`}>
        <span className="material-symbols-outlined text-[20px]">{event.icon}</span>
      </div>

      {/* Content Card */}
      <div className="flex-1 bg-surface-light dark:bg-surface-dark p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-all hover:shadow-md hover:border-primary/30">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
          <div className="flex items-center gap-3">
            <span className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">{event.status}</span>
            <span className="size-1 rounded-full bg-slate-300"></span>
            <span className="text-xs font-bold text-slate-400">{event.date} at {event.time}</span>
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">location_on</span>
            {event.location}
          </span>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {event.description}
        </p>
      </div>
    </div>
  );
};

const ShipmentHistory: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Mock data for the timeline
  const historyEvents: HistoryEvent[] = [
    { 
      date: 'Oct 23, 2023', time: '14:22 PM', status: 'At Terminal', location: 'Yusen Terminals (YTI), Los Angeles', 
      description: 'Container discharged from vessel ONE EAGLE. Moved to stacking area B-4.', 
      icon: 'warehouse', type: 'milestone' 
    },
    { 
      date: 'Oct 22, 2023', time: '09:45 AM', status: 'In Transit', location: 'Pacific Ocean', 
      description: 'Vessel arrived at Port of Los Angeles outer harbor. Awaiting berthing instructions.', 
      icon: 'directions_boat', type: 'milestone' 
    },
    { 
      date: 'Oct 21, 2023', time: '18:10 PM', status: 'In Transit', location: 'Pacific Ocean', 
      description: 'Automated position update via satellite. Course stable.', 
      icon: 'sync', type: 'update' 
    },
    { 
      date: 'Oct 20, 2023', time: '11:00 AM', status: 'Departed', location: 'Shanghai, China', 
      description: 'Vessel departed from Shanghai terminal CNSHA. Estimated transit: 12 days.', 
      icon: 'sailing', type: 'milestone' 
    },
    { 
      date: 'Oct 19, 2023', time: '16:30 PM', status: 'Building', location: 'Shanghai CFS', 
      description: 'VGM weight verification completed. Docs submitted to customs.', 
      icon: 'assignment_turned_in', type: 'update' 
    },
    { 
      date: 'Oct 18, 2023', time: '10:00 AM', status: 'Pending', location: 'Acme Global Logistics', 
      description: 'Booking request confirmed. Container allocation secured.', 
      icon: 'check_circle', type: 'milestone' 
    },
    { 
      date: 'Oct 17, 2023', time: '15:20 PM', status: 'Building', location: 'Shanghai CFS', 
      description: 'Pre-shipment inspection completed by local agent. Cargo cleared for terminal delivery.', 
      icon: 'fact_check', type: 'update' 
    },
    { 
      date: 'Oct 16, 2023', time: '09:00 AM', status: 'Building', location: 'Shanghai CFS', 
      description: 'Cargo received at CFS warehouse. Consolidation phase initiated.', 
      icon: 'inventory_2', type: 'update' 
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate('/shipments')}
          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Shipment Audit Log</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Detailed chronological history for <span className="text-primary font-bold">{id}</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Timeline */}
        <div className="lg:col-span-2 space-y-8">
          <div className="relative">
            {/* Vertical Line */}
            <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-slate-200 dark:bg-slate-800"></div>

            <div className="space-y-10 pb-20">
              {historyEvents.map((event, idx) => (
                <TimelineItem key={idx} event={event} index={idx} />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Quick Stats / Meta */}
        <div className="space-y-6 lg:sticky lg:top-8 h-fit">
          <div className="bg-surface-light dark:bg-surface-dark p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">analytics</span>
              Transit Summary
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-background-light dark:bg-background-dark/50 rounded-xl border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 font-bold uppercase">Total Lead Time</span>
                <span className="text-sm font-black">15.4 Days</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-background-light dark:bg-background-dark/50 rounded-xl border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 font-bold uppercase">Milestones Met</span>
                <span className="text-sm font-black text-emerald-600">4 / 4</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-background-light dark:bg-background-dark/50 rounded-xl border border-slate-100 dark:border-slate-800">
                <span className="text-xs text-slate-500 font-bold uppercase">Delayed Events</span>
                <span className="text-sm font-black">0</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary to-blue-700 p-6 rounded-2xl shadow-xl text-white relative overflow-hidden">
            <div className="relative z-10">
              <h3 className="font-black text-xl mb-2">Automated Report</h3>
              <p className="text-sm text-white/80 leading-relaxed mb-6">
                Need this audit log for a client meeting? Export the full chronological history as a PDF or Excel document.
              </p>
              <button className="w-full py-3 bg-white text-primary font-black rounded-xl text-xs uppercase tracking-widest shadow-lg hover:bg-slate-50 transition-colors">
                Generate Report
              </button>
            </div>
            <span className="material-symbols-outlined absolute -bottom-8 -right-8 text-[120px] text-white/10 rotate-12">
              description
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShipmentHistory;
