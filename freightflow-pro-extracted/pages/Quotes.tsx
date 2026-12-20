
import React, { useState } from 'react';
import AIQuoteForm from '../components/AIQuoteForm';

const Quotes: React.FC = () => {
  const [showAIForm, setShowAIForm] = useState(false);
  const [quotes, setQuotes] = useState([
    { id: '#Q-2023-849', customer: 'Global Tech Sourcing', origin: 'Shanghai (CN)', dest: 'Los Angeles (US)', cargo: '20ft Container', mode: 'FCL • Ocean', price: '$3,450.00', validity: 'Expires in 2 days', status: 'Pending' },
    { id: '#Q-2023-845', customer: 'Apex Furniture Ltd', origin: 'Hamburg (DE)', dest: 'New York (US)', cargo: 'LCL Cargo', mode: 'Air Freight', price: '$1,200.00', validity: 'Oct 24, 2023', status: 'Accepted' },
    { id: '#Q-2023-812', customer: 'Nordic Auto Parts', origin: 'Rotterdam (NL)', dest: 'Singapore (SG)', cargo: '40ft HC', mode: 'FCL • Ocean', price: '$4,150.00', validity: 'Expired', status: 'Expired' },
  ]);

  const handleNewQuote = (newQuote: any) => {
    setQuotes([newQuote, ...quotes]);
    setShowAIForm(false);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Accepted': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'Pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'Rejected': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'Expired': return 'bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-slate-400';
      default: return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">My Quotes</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage your pending and historical freight estimates.</p>
        </div>
        <button 
          onClick={() => setShowAIForm(true)}
          className="flex items-center justify-center gap-2 bg-primary hover:bg-blue-600 text-white font-bold py-2.5 px-6 rounded-lg transition-all shadow-lg shadow-blue-500/20 active:scale-95"
        >
          <span className="material-symbols-outlined text-[20px]">smart_toy</span>
          AI Smart Quote
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-surface-light dark:bg-surface-dark p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between h-32 transition-colors duration-300">
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Win Rate</p>
          <div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">52%</h3>
            <p className="text-green-600 text-xs font-semibold mt-1">↑ 4.1% with AI optimization</p>
          </div>
        </div>
        <div className="bg-surface-light dark:bg-surface-dark p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col justify-between h-32 transition-colors duration-300">
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Avg Quote Value</p>
          <div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">$4,120</h3>
            <p className="text-slate-400 text-xs mt-1">Real-time market average</p>
          </div>
        </div>
      </div>

      <div className="bg-surface-light dark:bg-surface-dark rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors duration-300">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex gap-4">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">search</span>
            <input className="w-full pl-10 pr-4 py-2 bg-background-light dark:bg-background-dark border-none rounded-lg text-sm transition-colors duration-300" placeholder="Search Shipment ID, Origin, Destination..." />
          </div>
          <button className="p-2 text-slate-400 hover:text-primary"><span className="material-symbols-outlined text-[20px]">filter_list</span></button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-background-light dark:bg-background-dark/50 text-slate-500 dark:text-slate-400 uppercase text-xs font-bold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="px-6 py-4">Quote ID</th>
                <th className="px-6 py-4">Route</th>
                <th className="px-6 py-4">Cargo Details</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Validity</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {quotes.map((q) => (
                <tr key={q.id} className="hover:bg-background-light dark:hover:bg-background-dark/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-primary">{q.id}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{q.customer}</div>
                  </td>
                  <td className="px-6 py-4 font-medium">
                    <div className="flex items-center gap-2">
                      <span>{q.origin.split(' (')[0]}</span>
                      <span className="material-symbols-outlined text-xs text-slate-400">arrow_forward</span>
                      <span>{q.dest.split(' (')[0]}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium">{q.cargo}</div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-wider">{q.mode}</div>
                  </td>
                  <td className="px-6 py-4 font-black text-slate-900 dark:text-white">{q.price}</td>
                  <td className="px-6 py-4 text-slate-500">{q.validity}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${getStatusStyle(q.status)}`}>
                      {q.status}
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

      {showAIForm && (
        <AIQuoteForm 
          onClose={() => setShowAIForm(false)} 
          onSuccess={handleNewQuote}
        />
      )}
    </div>
  );
};

export default Quotes;
