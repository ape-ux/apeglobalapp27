
import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";

interface AIQuoteFormProps {
  onClose: () => void;
  onSuccess: (quote: any) => void;
  initialData?: {
    origin?: string;
    destination?: string;
    cargoType?: string;
    weight?: string;
    volume?: string;
    commodity?: string;
  };
}

const AIQuoteForm: React.FC<AIQuoteFormProps> = ({ onClose, onSuccess, initialData }) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    origin: initialData?.origin || '',
    destination: initialData?.destination || '',
    cargoType: initialData?.cargoType || 'FCL',
    weight: initialData?.weight || '',
    volume: initialData?.volume || '',
    commodity: initialData?.commodity || ''
  });
  const [aiResult, setAiResult] = useState<any>(null);
  const [steps, setSteps] = useState<string[]>([]);

  const generateQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAiResult(null);
    setSteps(["Initializing Quote Bot...", "Analyzing trade lane congestion...", "Fetching carrier base rates..."]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Act as an expert logistics pricing agent. Provide a detailed freight quote for:
        Origin: ${formData.origin}
        Destination: ${formData.destination}
        Cargo: ${formData.cargoType} (${formData.commodity})
        Weight: ${formData.weight} kg
        Volume: ${formData.volume} cbm
        
        Provide a realistic breakdown including base rate, fuel surcharge, and port fees.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              baseRate: { type: Type.NUMBER },
              fuelSurcharge: { type: Type.NUMBER },
              handlingFees: { type: Type.NUMBER },
              total: { type: Type.NUMBER },
              transitTime: { type: Type.STRING },
              remarks: { type: Type.STRING },
              confidence: { type: Type.NUMBER }
            },
            required: ["total", "transitTime", "remarks"]
          }
        }
      });

      setSteps(prev => [...prev, "Optimizing route for cost...", "Finalizing quote structure..."]);
      
      const result = JSON.parse(response.text || '{}');
      setAiResult(result);
    } catch (error) {
      console.error("AI Quote Error:", error);
      alert("Failed to generate quote. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    onSuccess({
      id: `#Q-AI-${Math.floor(Math.random() * 9000) + 1000}`,
      customer: 'Draft Customer',
      origin: formData.origin,
      dest: formData.destination,
      cargo: `${formData.cargoType} - ${formData.commodity}`,
      mode: formData.cargoType === 'Air' ? 'Air Freight' : 'FCL • Ocean',
      price: `$${aiResult.total.toLocaleString()}`,
      validity: '7 Days',
      status: 'AI Generated'
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-end bg-black/40 backdrop-blur-sm transition-opacity animate-in fade-in duration-300">
      <div className="w-full max-w-xl h-full bg-white dark:bg-slate-900 shadow-2xl flex flex-col animate-in slide-in-from-right duration-500 ease-out">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="size-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined">smart_toy</span>
            </div>
            <div>
              <h2 className="text-xl font-black">AI Quote Engine</h2>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Powered by Gemini 3 Flash</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {!aiResult && !loading && (
            <form onSubmit={generateQuote} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Origin</label>
                  <input required value={formData.origin} onChange={e => setFormData({...formData, origin: e.target.value})} className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-primary" placeholder="e.g. Shanghai" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Destination</label>
                  <input required value={formData.destination} onChange={e => setFormData({...formData, destination: e.target.value})} className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:ring-primary" placeholder="e.g. Los Angeles" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Cargo Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {['FCL', 'LCL', 'Air'].map(type => (
                    <button 
                      key={type}
                      type="button"
                      onClick={() => setFormData({...formData, cargoType: type})}
                      className={`py-2 px-4 rounded-lg text-sm font-bold border transition-all ${formData.cargoType === type ? 'bg-primary text-white border-primary' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'}`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Weight (kg)</label>
                  <input type="number" required value={formData.weight} onChange={e => setFormData({...formData, weight: e.target.value})} className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" placeholder="0" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Volume (cbm)</label>
                  <input type="number" required value={formData.volume} onChange={e => setFormData({...formData, volume: e.target.value})} className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" placeholder="0" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 dark:text-slate-300">Commodity Description</label>
                <textarea rows={3} value={formData.commodity} onChange={e => setFormData({...formData, commodity: e.target.value})} className="w-full rounded-lg border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800" placeholder="e.g. Lithium Batteries in protective packaging..."></textarea>
              </div>

              <button type="submit" className="w-full py-4 bg-primary hover:bg-blue-600 text-white font-black rounded-xl shadow-lg shadow-blue-500/30 transition-all active:scale-[0.98]">
                Generate AI Quote
              </button>
            </form>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-20 space-y-8">
              <div className="relative">
                <div className="size-24 border-4 border-slate-100 dark:border-slate-800 rounded-full"></div>
                <div className="size-24 border-t-4 border-primary rounded-full absolute top-0 left-0 animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="material-symbols-outlined text-4xl text-primary animate-pulse">psychology</span>
                </div>
              </div>
              <div className="space-y-4 w-full max-w-xs">
                {steps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300" style={{ animationDelay: `${idx * 150}ms` }}>
                    <span className="material-symbols-outlined text-green-500 text-sm">check_circle</span>
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {aiResult && (
            <div className="space-y-6 animate-in zoom-in-95 duration-500">
              <div className="p-6 rounded-2xl bg-primary/5 dark:bg-primary/10 border border-primary/20">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-sm font-bold text-primary uppercase tracking-widest">Recommended Total</h3>
                    <p className="text-4xl font-black text-slate-900 dark:text-white mt-1">${aiResult.total.toLocaleString()}</p>
                  </div>
                  <div className="bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-primary/20 text-[10px] font-bold text-primary uppercase">
                    AI Conf: {(aiResult.confidence * 100).toFixed(0)}%
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Base Freight Rate</span>
                    <span className="font-bold">${aiResult.baseRate?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Fuel Surcharge (BAF)</span>
                    <span className="font-bold">${aiResult.fuelSurcharge?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Terminal Handling</span>
                    <span className="font-bold">${aiResult.handlingFees?.toLocaleString()}</span>
                  </div>
                  <div className="pt-3 border-t border-primary/10 flex justify-between font-black text-lg">
                    <span>Grand Total</span>
                    <span>${aiResult.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">schedule</span>
                  <span className="font-bold">Est. Transit: {aiResult.transitTime}</span>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl text-sm italic text-slate-600 dark:text-slate-400 leading-relaxed border border-slate-100 dark:border-slate-800">
                  "{aiResult.remarks}"
                </div>
              </div>

              <div className="pt-6 grid grid-cols-2 gap-3">
                <button onClick={() => setAiResult(null)} className="py-3 px-4 bg-slate-100 dark:bg-slate-800 font-bold rounded-xl transition-colors hover:bg-slate-200">
                  Recalculate
                </button>
                <button onClick={handleConfirm} className="py-3 px-4 bg-primary text-white font-black rounded-xl shadow-lg shadow-blue-500/20 transition-all hover:bg-blue-600">
                  Accept & Save
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIQuoteForm;
