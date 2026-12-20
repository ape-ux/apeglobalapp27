
import React from 'react';

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Operations Overview</h1>
          <p className="text-slate-500 dark:text-slate-400 text-lg">Welcome back, Alex. Here is your daily overview.</p>
        </div>
        <div className="flex gap-3">
           <button className="flex items-center justify-center gap-2 h-10 px-4 bg-surface-light dark:bg-surface-dark border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-medium">
            <span className="material-symbols-outlined">calendar_today</span>
            Last 30 Days
          </button>
          <button className="flex items-center justify-center gap-2 h-10 px-5 bg-primary hover:bg-blue-600 text-white rounded-lg font-bold shadow-lg shadow-blue-500/20 transition-all">
            <span className="material-symbols-outlined">add</span>
            New Shipment
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Shipments', value: '1,240', change: '+5%', color: 'text-primary', icon: 'local_shipping' },
          { label: 'Pending Quotes', value: '56', change: '+12%', color: 'text-orange-500', icon: 'pending_actions' },
          { label: 'Urgent Tasks', value: '12', change: '-2%', color: 'text-red-500', icon: 'warning' },
          { label: 'Total TEU (Mo)', value: '8,450', change: '+0.5%', color: 'text-purple-600', icon: 'inventory_2' }
        ].map((stat) => (
          <div key={stat.label} className="bg-surface-light dark:bg-surface-dark p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 rounded-lg bg-opacity-10 dark:bg-opacity-20 ${stat.color.replace('text', 'bg')} ${stat.color}`}>
                <span className="material-symbols-outlined">{stat.icon}</span>
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${stat.change.startsWith('+') ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                {stat.change}
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-surface-light dark:bg-surface-dark rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden flex flex-col h-[450px]">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
            <h3 className="font-bold text-lg">Live Shipment Map</h3>
            <button className="text-primary text-sm font-semibold hover:underline">View All</button>
          </div>
          <div className="flex-1 bg-background-light dark:bg-background-dark relative transition-colors duration-300">
            <img src="https://picsum.photos/1200/800" className="w-full h-full object-cover opacity-50 grayscale" alt="Map Placeholder" />
            <div className="absolute inset-0 flex items-center justify-center">
               <div className="bg-surface-light dark:bg-surface-dark p-6 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 text-center max-w-sm">
                <span className="material-symbols-outlined text-4xl text-primary mb-2">public</span>
                <h4 className="font-bold text-slate-900 dark:text-white">Global Tracking Active</h4>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Real-time GPS data for 14 active ocean vessels and 42 domestic loads.</p>
               </div>
            </div>
          </div>
        </div>

        <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 flex flex-col">
          <h3 className="font-bold text-lg mb-6">Critical Alerts</h3>
          <div className="space-y-4">
            {[
              { title: 'Customs Hold: PO-8921', desc: '3 Containers stuck at Rotterdam due to docs', time: '2m ago', color: 'red' },
              { title: 'Delayed Arrival: Vessel "Meridian"', desc: 'Estimated 48h delay due to weather', time: '1h ago', color: 'orange' },
              { title: 'Doc Cutoff Imminent', desc: 'BKG-772 requires VGM today by 17:00', time: '4h ago', color: 'blue' }
            ].map((alert) => (
              <div key={alert.title} className={`p-4 rounded-lg border flex gap-3 transition-colors ${
                alert.color === 'red' ? 'bg-red-50 border-red-100 dark:bg-red-900/10 dark:border-red-900/30' :
                alert.color === 'orange' ? 'bg-orange-50 border-orange-100 dark:bg-orange-900/10 dark:border-orange-900/30' :
                'bg-blue-50 border-blue-100 dark:bg-blue-900/10 dark:border-blue-900/30'
              }`}>
                <span className={`material-symbols-outlined mt-0.5 ${
                  alert.color === 'red' ? 'text-red-600' :
                  alert.color === 'orange' ? 'text-orange-600' :
                  'text-primary'
                }`}>
                  {alert.color === 'blue' ? 'info' : 'warning'}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-bold">{alert.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{alert.desc}</p>
                  <p className="text-[10px] text-slate-400 mt-2 uppercase font-bold tracking-wider">{alert.time}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="mt-auto w-full py-2.5 text-sm text-primary font-bold hover:underline transition-all">View All Notifications</button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
