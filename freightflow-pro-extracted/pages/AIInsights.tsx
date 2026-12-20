
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import GroundingLinks from '../components/GroundingLinks';

const AIInsights: React.FC = () => {
  const [marketTrends, setMarketTrends] = useState<{ text: string; chunks: any[] } | null>(null);
  const [loadingTrends, setLoadingTrends] = useState(false);

  const recentLogs = [
    { time: '12:44 PM', event: 'Quote Bot processed CN-SH to US-LAX (FCL)', status: 'Success' },
    { time: '11:30 AM', event: 'Support L1 handled refund query for BKG-982', status: 'Success' },
    { time: '10:15 AM', event: 'DocuScanner flagged missing signature on BL-002', status: 'Warning' },
  ];

  const fetchMarketIntelligence = async () => {
    setLoadingTrends(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: "What are the latest freight rate trends and port congestion updates for Shanghai to Los Angeles trade lanes as of today? Provide a brief summary of current market conditions.",
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      setMarketTrends({
        text: response.text || "Market data fetched.",
        chunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
      });
    } catch (error) {
      console.error("Search Grounding Error:", error);
    } finally {
      setLoadingTrends(false);
    }
  };

  useEffect(() => {
    fetchMarketIntelligence();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">AI Agent Management</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage, monitor, and configure your fleet of AI assistants.</p>
        </div>
        <button className="flex items-center gap-2 bg-primary hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-bold shadow-lg shadow-blue-500/20 transition-all">
          <span className="material-symbols-outlined">add</span>
          Deploy New Agent
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { name: 'Quote Bot', type: 'Pricing Engine', desc: 'Automatically handles LTL/FCL quote requests using real-time market data.', success: '99.4%', last: 'Just now', icon: 'currency_exchange', active: true },
          { name: 'Support L1', type: 'Chat Assistant', desc: 'First line of defense for customer queries, handling status updates and FAQs.', success: '4.8/5', last: '15m ago', icon: 'support_agent', active: true },
          { name: 'DocuScanner', type: 'Document Processor', desc: 'Extracts key data from Bills of Lading and Invoices for automated entry.', success: '94.5%', last: '1h ago', icon: 'document_scanner', active: false }
        ].map((agent) => (
          <div key={agent.name} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 flex flex-col shadow-sm hover:shadow-md transition-all group">
            <div className="flex items-start justify-between mb-6">
              <div className="flex gap-4">
                <div className="size-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-3xl">{agent.icon}</span>
                </div>
                <div>
                  <h4 className="font-bold text-lg">{agent.name}</h4>
                  <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{agent.type}</p>
                </div>
              </div>
              <span className={`size-2.5 rounded-full ${agent.active ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6 h-10 overflow-hidden">{agent.desc}</p>
            <div className="mt-auto pt-6 border-t border-slate-50 dark:border-slate-700 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Success Rate</p>
                <p className="text-lg font-bold">{agent.success}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Last Activity</p>
                <p className="text-lg font-bold">{agent.last}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <h3 className="font-bold text-lg">Live Market Intelligence</h3>
            <button 
              onClick={fetchMarketIntelligence}
              disabled={loadingTrends}
              className="text-primary hover:underline text-xs font-black uppercase flex items-center gap-1 disabled:opacity-50"
            >
              <span className={`material-symbols-outlined text-[16px] ${loadingTrends ? 'animate-spin' : ''}`}>sync</span>
              Refresh Trends
            </button>
          </div>
          <div className="p-6">
            {loadingTrends ? (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <div className="size-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest animate-pulse">Scanning Global Trade Feeds...</p>
              </div>
            ) : marketTrends ? (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-4">
                  {marketTrends.text}
                </p>
                <GroundingLinks chunks={marketTrends.chunks} />
              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 italic text-sm">
                No market data available. Click refresh to scan.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-lg">Real-time Agent Activity</h3>
              <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Live Sync</span>
            </div>
            <div className="p-4 space-y-4">
              {recentLogs.map((log, idx) => (
                <div key={idx} className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-mono text-slate-400 whitespace-nowrap">{log.time}</span>
                  <span className="text-sm font-medium flex-1">{log.event}</span>
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${log.status === 'Success' ? 'text-green-600' : 'text-orange-500'}`}>
                    {log.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary/5 to-transparent dark:from-primary/10 rounded-2xl border border-primary/20 p-8 flex flex-col justify-center gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white dark:bg-slate-800 rounded-full border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
                <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                Agent Insight
              </div>
              <h3 className="text-2xl font-bold">Scaling Opportunity</h3>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Your <span className="font-bold">Quote Bot</span> has saved <span className="text-primary font-bold">142 hours</span> of manual entry this month. 
                Increase its "Creativity" parameter in settings to better handle multi-modal complex shipments.
              </p>
            </div>
            <div className="flex gap-4">
              <button className="px-6 py-2.5 bg-primary hover:bg-blue-600 text-white font-bold rounded-lg shadow-lg transition-all transform active:scale-95">
                Adjust Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIInsights;
