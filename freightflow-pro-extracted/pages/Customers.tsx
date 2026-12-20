
import React from 'react';

const Customers: React.FC = () => {
  const customers = [
    { id: 'GT', name: 'Global Tech Solutions', location: 'San Francisco, CA', cfs: 'OAK-Terminal', shipments: 154, revenue: '$2.4M', contact: 'Sarah Jenkins', tier: 'VIP' },
    { id: 'PI', name: 'Pacific Imports Ltd.', location: 'Seattle, WA', cfs: 'SEA-Port', shipments: 89, revenue: '$850k', contact: 'Jenny Chen', tier: 'Gold' },
    { id: 'MR', name: 'Midwest Retailers Inc.', location: 'Chicago, IL', cfs: 'CHI-Rail', shipments: 42, revenue: '$120k', contact: 'Mike Ross', tier: 'Standard' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Customers</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">Manage your customer accounts, view activity, and create new quotes.</p>
        </div>
        <div className="flex gap-3">
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm text-slate-700 dark:text-slate-200">
            <span className="material-symbols-outlined text-[20px]">upload_file</span>
            Import Excel
          </button>
          <button className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-blue-500/20">
            <span className="material-symbols-outlined text-[20px]">add</span>
            Add Customer
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-64 flex-shrink-0 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-500 mb-4">Filters</h3>
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Status</p>
                <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked className="rounded text-primary" /> Active</label>
                <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" className="rounded text-primary" /> On Hold</label>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Customer Tier</p>
                <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked className="rounded text-primary" /> VIP</label>
                <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked className="rounded text-primary" /> Gold</label>
                <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" className="rounded text-primary" /> Standard</label>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex-1 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">45 Active Customers</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">Sort by:</span>
              <select className="bg-transparent border-none text-sm font-bold text-primary focus:ring-0 cursor-pointer p-0 pr-6">
                <option>Last Shipment Date</option>
                <option>Revenue</option>
              </select>
            </div>
          </div>

          {customers.map((c) => (
            <div key={c.id} className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:border-primary/50 transition-all group">
              <div className="flex flex-col md:flex-row justify-between gap-6 mb-6">
                <div className="flex items-start gap-4">
                  <div className={`size-14 rounded-lg flex items-center justify-center font-bold text-xl ${
                    c.tier === 'VIP' ? 'bg-indigo-50 text-indigo-600' :
                    c.tier === 'Gold' ? 'bg-yellow-50 text-yellow-600' :
                    'bg-slate-50 text-slate-600'
                  }`}>
                    {c.id}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-primary transition-colors">{c.name}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        c.tier === 'VIP' ? 'bg-indigo-100 text-indigo-700' :
                        c.tier === 'Gold' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {c.tier}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
                      <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">location_on</span> {c.location}</span>
                      <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">warehouse</span> Pref. CFS: {c.cfs}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800 min-w-[200px]">
                  <div className="size-8 rounded-full bg-slate-200"></div>
                  <div>
                    <p class="text-[10px] text-slate-500 uppercase font-bold">Primary Contact</p>
                    <p className="text-sm font-semibold">{c.contact}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-t border-b border-slate-50 dark:border-slate-700/50">
                 <div>
                    <p className="text-xs text-slate-400 mb-0.5 font-medium uppercase tracking-wide">Total Shipments</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{c.shipments}</p>
                 </div>
                 <div>
                    <p className="text-xs text-slate-400 mb-0.5 font-medium uppercase tracking-wide">YTD Revenue</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{c.revenue}</p>
                 </div>
                 <div>
                    <p className="text-xs text-slate-400 mb-0.5 font-medium uppercase tracking-wide">Payment Terms</p>
                    <p className="text-sm font-bold text-emerald-600">Net 30</p>
                 </div>
              </div>

              <div className="mt-4 flex items-center justify-between">
                 <button className="text-sm font-bold text-slate-500 hover:text-primary transition-colors flex items-center gap-1 uppercase tracking-wider">
                    View Profile <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                 </button>
                 <div className="flex gap-2">
                    <button className="p-2 text-slate-400 hover:text-primary"><span className="material-symbols-outlined text-[20px]">edit</span></button>
                    <button className="bg-primary hover:bg-blue-600 text-white font-bold py-1.5 px-4 rounded text-xs transition-colors">Create Quote</button>
                 </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Customers;
