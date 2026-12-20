
import React from 'react';

const Settings: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Tenant Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg">Manage global configurations for your organization.</p>
      </div>

      <div className="space-y-8">
        {/* Section 1 */}
        <section className="space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="material-symbols-outlined text-primary">business</span>
            <h2 className="text-xl font-bold">Company Information</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Company Legal Name</label>
              <input className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" value="Global Logistics Solutions Inc." />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Tax ID / EIN</label>
              <input className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" value="XX-XXXXXXX" />
            </div>
          </div>
        </section>

        {/* Section 2 */}
        <section className="space-y-4">
          <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="material-symbols-outlined text-primary">notifications_active</span>
            <h2 className="text-xl font-bold">Notification Settings</h2>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
             <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900 text-xs font-bold text-slate-500 uppercase tracking-widest">
                  <tr>
                    <th className="px-6 py-3">Event Type</th>
                    <th className="px-6 py-3 text-center">Email</th>
                    <th className="px-6 py-3 text-center">SMS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {['Shipment Created', 'Out for Delivery', 'Exception / Delay'].map((event) => (
                    <tr key={event} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 font-medium">{event}</td>
                      <td className="px-6 py-4 text-center"><input type="checkbox" checked className="rounded text-primary" /></td>
                      <td className="px-6 py-4 text-center"><input type="checkbox" className="rounded text-primary" /></td>
                    </tr>
                  ))}
                </tbody>
             </table>
          </div>
        </section>

        {/* Branding Section */}
        <section className="space-y-4">
           <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-2">
            <span className="material-symbols-outlined text-primary">palette</span>
            <h2 className="text-xl font-bold">Branding & Customization</h2>
          </div>
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-8 flex flex-col md:flex-row gap-10 items-center">
            <div className="size-32 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-slate-400 group cursor-pointer hover:border-primary transition-colors">
              <span className="material-symbols-outlined text-4xl mb-2">cloud_upload</span>
              <span className="text-[10px] font-bold uppercase">Upload Logo</span>
            </div>
            <div className="flex-1 space-y-4">
               <div>
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300 block mb-2">Primary Brand Color</label>
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded bg-primary shadow-sm border border-white"></div>
                    <input className="rounded border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 font-mono text-sm" value="#2463EB" />
                  </div>
               </div>
            </div>
          </div>
        </section>
      </div>

      <div className="pt-10 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
        <button className="px-6 py-3 rounded-lg font-bold text-slate-600 hover:bg-slate-100 transition-colors">Discard</button>
        <button className="px-8 py-3 rounded-lg font-bold text-white bg-primary hover:bg-blue-600 shadow-lg shadow-blue-500/30 transition-all">Save Changes</button>
      </div>
    </div>
  );
};

export default Settings;
