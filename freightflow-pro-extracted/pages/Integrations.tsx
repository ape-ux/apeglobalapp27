
import React from 'react';

const Integrations: React.FC = () => {
  const connected = [
    { name: 'STG Network', category: 'Logistics & Transportation', status: 'Connected', time: '2 mins ago', icon: 'hub' },
    { name: 'Gmail', category: 'Communication', status: 'Connected', time: '1 hour ago', icon: 'mail' },
    { name: 'Maersk API', category: 'Ocean Freight Carrier', status: 'Error', time: 'Failed', icon: 'directions_boat' },
  ];

  const available = [
    { name: 'Microsoft 365', desc: 'Sync emails and calendars directly with your shipments.' },
    { name: 'TAI TMS', desc: 'Complete transport management synchronization.' },
    { name: 'QuickBooks', desc: 'Automate invoicing and billing workflows.' },
    { name: 'Slack', desc: 'Receive real-time notifications for critical updates.' },
  ];

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">Integrations Hub</h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg">Manage your third-party logistics and communication tools.</p>
      </div>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold flex items-center gap-3">
             <span className="material-symbols-outlined text-primary">link</span>
             Connected Apps
          </h2>
          <button className="text-sm font-bold text-primary hover:underline">View Logs</button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {connected.map((app) => (
            <div key={app.name} className={`bg-white dark:bg-slate-800 rounded-2xl p-6 border shadow-sm transition-all hover:shadow-md ${app.status === 'Error' ? 'border-red-200 dark:border-red-900/30' : 'border-slate-200 dark:border-slate-700'}`}>
              <div className="flex justify-between items-start mb-6">
                <div className="size-12 rounded-xl bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-3xl">{app.icon}</span>
                </div>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                  app.status === 'Error' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-green-50 text-green-700 border-green-100'
                }`}>
                  {app.status}
                </span>
              </div>
              <h3 className="text-lg font-bold">{app.name}</h3>
              <p className="text-xs text-slate-500 mt-1">{app.category}</p>
              <div className="mt-6 pt-6 border-t border-slate-50 dark:border-slate-700 flex justify-between items-center">
                <span className="text-xs text-slate-400">Last Sync: <span className="font-semibold text-slate-600 dark:text-slate-300">{app.time}</span></span>
                <button className="text-xs font-bold text-primary hover:underline">Configure</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-bold flex items-center gap-3">
           <span className="material-symbols-outlined text-primary">add_circle</span>
           Logistics Marketplace
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {available.map(app => (
            <div key={app.name} className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-primary transition-all group flex flex-col h-full shadow-sm">
              <h4 className="font-bold text-lg">{app.name}</h4>
              <p className="text-sm text-slate-500 mt-2 flex-1 leading-relaxed">{app.desc}</p>
              <button className="mt-6 w-full py-2 bg-slate-100 dark:bg-slate-900 group-hover:bg-primary group-hover:text-white transition-all rounded-lg text-sm font-bold">Connect</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Integrations;
