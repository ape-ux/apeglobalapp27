
import React from 'react';

const Warehouse: React.FC = () => {
  const receipts = [
    { id: 'WR-2023-8492', customer: 'Global Trade Co.', ref: 'PO-9921-A', item: 'Electronics Parts', location: 'Zone A-12', qty: '4 PLT', weight: '1,200 kg', vol: '2.5 m³', status: 'Received' },
    { id: 'WR-2023-8493', customer: 'Acme Logistics Inc.', ref: 'AC-4402', item: 'Office Furniture', location: 'Zone B-04', qty: '12 CTN', weight: '450 kg', vol: '1.2 m³', status: 'Stored' },
    { id: 'WR-2023-8491', customer: 'FastTrack Auto', ref: 'FT-2023-X', item: 'Auto Parts', location: 'Zone C-10', qty: '2 CRATE', weight: '800 kg', vol: '4.0 m³', status: 'Received' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#0e151b] dark:text-white tracking-tight">Warehouse Receipts</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage incoming cargo, print labels, and assign to consolidations.</p>
        </div>
        <button className="flex items-center justify-center gap-2 h-11 px-5 bg-primary hover:bg-blue-600 text-white rounded-lg font-bold shadow-md transition-all active:scale-95">
          <span className="material-symbols-outlined text-[20px]">add</span>
          New Receipt
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center overflow-x-auto">
          <div className="flex gap-8 min-w-max">
            {['All', 'Received', 'Stored', 'Loaded', 'Departed'].map((tab, idx) => (
              <button key={tab} className={`pb-3 pt-2 text-sm font-bold border-b-[3px] transition-all ${idx === 1 ? 'border-primary text-primary' : 'border-transparent text-slate-400 hover:text-slate-600'}`}>
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
           <div className="relative col-span-1 md:col-span-2">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
            <input className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm" placeholder="Search by WR#, Shipper, or Commodity..." />
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4">WR Details & Shipper</th>
                <th className="px-6 py-4">Commodity & Location</th>
                <th className="px-6 py-4">Stats</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {receipts.map((r) => (
                <tr key={r.id} className="group hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="px-6 py-4">
                    <a className="font-bold text-primary hover:underline" href="#">{r.id}</a>
                    <div className="text-slate-900 dark:text-white font-medium mt-1">{r.customer}</div>
                    <div className="text-xs text-slate-500">Ref: {r.ref}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-slate-400 text-[18px]">inventory_2</span>
                      <span className="font-medium">{r.item}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">location_on</span>
                      {r.location}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-400">
                      <span className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded w-fit">{r.qty}</span>
                      <span className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded w-fit">{r.weight}</span>
                      <span className="bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded w-fit">{r.vol}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                      r.status === 'Received' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                    }`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-slate-400 hover:text-primary"><span className="material-symbols-outlined">more_vert</span></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Warehouse;
