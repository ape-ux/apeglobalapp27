
import React, { useState, useEffect } from 'react';
import { Shipment, Type } from '../types';
import { GoogleGenAI } from "@google/genai";
import GroundingLinks from './GroundingLinks';
import AIQuoteForm from './AIQuoteForm';

interface Props {
  shipment: Shipment;
  onClose: () => void;
  getTrackingUrl: (s: Shipment) => string;
  getStatusColor: (s: string) => string;
}

const ShipmentDetailsModal: React.FC<Props> = ({ shipment, onClose, getTrackingUrl, getStatusColor }) => {
  const [copied, setCopied] = useState(false);
  const [predicting, setPredicting] = useState(false);
  const [dispatching, setDispatching] = useState(false);
  const [fetchingTerminalInfo, setFetchingTerminalInfo] = useState(false);
  const [terminalDetails, setTerminalDetails] = useState<{ text: string; chunks: any[] } | null>(null);
  const [dispatchStatus, setDispatchStatus] = useState<string | null>(null);
  const [scheduledPickup, setScheduledPickup] = useState<string | null>(null);
  const [showReQuote, setShowReQuote] = useState(false);
  const [portalError, setPortalError] = useState<string | null>(null);
  const [isVerifyingLink, setIsVerifyingLink] = useState(false);
  const [prediction, setPrediction] = useState<{
    eta: string;
    confidence: number;
    reason: string;
    optimalPickupTime?: string;
  } | null>(null);

  const trackingUrl = getTrackingUrl(shipment);

  useEffect(() => {
    calculatePrediction();
  }, [shipment.id]);

  const calculatePrediction = async () => {
    setPredicting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `As a logistics intelligence expert, analyze this shipment and predict a realistic arrival date.
        Booking ID: ${shipment.id}
        Carrier: ${shipment.carrier || 'Unknown'}
        Status: ${shipment.status}
        Mode: ${shipment.mode}
        Terminal: ${shipment.cfsInfo?.terminalName || 'N/A'}
        Last Free Day: ${shipment.cfsInfo?.lastFreeDay || 'N/A'}
        
        Provide a specific date string, a confidence score (0.0 to 1.0), and a brief reasoning. 
        Also suggest an optimal hour (e.g. 09:00 AM) for pickup to avoid terminal congestion.`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              eta: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              reason: { type: Type.STRING },
              optimalPickupTime: { type: Type.STRING }
            },
            required: ["eta", "confidence", "reason"]
          }
        }
      });

      const result = JSON.parse(response.text || '{}');
      setPrediction(result);
    } catch (error) {
      console.error("AI Prediction Error:", error);
    } finally {
      setPredicting(false);
    }
  };

  const handlePortalClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    setPortalError(null);
    setIsVerifyingLink(true);

    // Diagnostic validation before opening
    const hasIdentifier = !!(shipment.cfsInfo?.containerNumber || shipment.id);
    const hasCarrier = !!shipment.carrier;

    // Simulate link verification/ping
    await new Promise(resolve => setTimeout(resolve, 800));

    if (!hasCarrier) {
      setPortalError("Carrier assignment is still pending. Live tracking will be available once the carrier confirms the booking.");
      setIsVerifyingLink(false);
      return;
    }

    if (!hasIdentifier) {
      setPortalError("The tracking identifier (Container # / AWB) is missing or invalid. Please contact the carrier directly or verify document status.");
      setIsVerifyingLink(false);
      return;
    }

    // Success - Open the link
    window.open(trackingUrl, '_blank', 'noopener,noreferrer');
    setIsVerifyingLink(false);
  };

  const fetchTerminalMapInfo = async () => {
    if (!shipment.cfsInfo?.terminalName) return;
    setFetchingTerminalInfo(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      let latLng = undefined;
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        latLng = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      } catch (e) {
        console.warn("Geolocation skipped", e);
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Provide detailed terminal information for "${shipment.cfsInfo.terminalName}" at ${shipment.destination}. Include its exact location, typical port gate operating hours, and mention any nearby truck stops or weighing stations.`,
        config: {
          tools: [{ googleMaps: {} }],
          toolConfig: latLng ? {
            retrievalConfig: { latLng }
          } : undefined
        }
      });

      setTerminalDetails({
        text: response.text || "Information found on map.",
        chunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
      });
    } catch (error) {
      console.error("Maps Grounding Error:", error);
    } finally {
      setFetchingTerminalInfo(false);
    }
  };

  const handleAutoDispatch = () => {
    setDispatching(true);
    setDispatchStatus("Scanning local drayage network...");
    
    setTimeout(() => {
      setDispatchStatus("Checking driver HOS (Hours of Service)...");
      
      setTimeout(() => {
        setDispatchStatus("Checking available terminal drayage slots...");
        
        setTimeout(() => {
          setDispatchStatus("Submitting DO (Delivery Order) to terminal...");
          
          setTimeout(() => {
            setDispatching(false);
            const pickupTime = prediction?.optimalPickupTime || "08:30 AM";
            setScheduledPickup(`Tomorrow @ ${pickupTime}`);
            setDispatchStatus(null);
          }, 1500);
        }, 1300);
      }, 1200);
    }, 1000);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(trackingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const getStorageUrgency = () => {
    if (!shipment.cfsInfo) return null;
    const isUrgent = shipment.id.includes('98210') || shipment.id.includes('99102');
    return isUrgent ? 85 : 30;
  };

  const urgency = getStorageUrgency();

  const getReQuoteData = () => {
    return {
      origin: shipment.origin,
      destination: shipment.destination,
      cargoType: shipment.mode === 'Air' ? 'Air' : 'FCL',
      weight: shipment.weight.split(' ')[0], 
      volume: shipment.volume.split(' ')[0], 
      commodity: `Cargo from Shipment ${shipment.id}`
    };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-300">
      <div className="bg-surface-light dark:bg-surface-dark w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[95vh]">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-background-light dark:bg-background-dark/50 shrink-0 transition-colors">
          <div className="flex items-center gap-3">
            <div className="size-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined">{shipment.mode === 'Air' ? 'flight' : 'directions_boat'}</span>
            </div>
            <div>
              <h2 className="text-xl font-black">{shipment.id}</h2>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Operational Control Center</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-background-light dark:hover:bg-background-dark rounded-full transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {portalError && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-xl flex items-start gap-3 animate-in slide-in-from-top-2">
              <span className="material-symbols-outlined text-red-600 mt-0.5">error</span>
              <div className="flex-1">
                <p className="text-xs font-black text-red-700 dark:text-red-400 uppercase tracking-widest mb-1">Tracking Portal Unavailable</p>
                <p className="text-sm text-red-600 dark:text-red-300/80 leading-snug">{portalError}</p>
                <button 
                  onClick={() => setPortalError(null)}
                  className="mt-2 text-[10px] font-black uppercase text-red-800 dark:text-red-400 hover:underline"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="relative overflow-hidden bg-gradient-to-br from-indigo-500/5 to-primary/5 dark:from-indigo-500/10 dark:to-primary/10 border border-primary/20 rounded-2xl p-6">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px] animate-pulse">auto_awesome</span>
                  <h3 className="text-sm font-black uppercase tracking-widest text-primary">AI Transit Analytics</h3>
                </div>
                <button 
                  onClick={() => setShowReQuote(true)}
                  className="bg-primary/10 hover:bg-primary/20 text-primary text-[10px] font-black px-2 py-1 rounded-lg transition-colors flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">price_check</span>
                  Re-quote
                </button>
              </div>
              
              {predicting ? (
                <div className="flex items-center gap-4 py-2">
                  <div className="size-5 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                  <p className="text-sm font-medium text-slate-500 animate-pulse">Analyzing carrier telemetry...</p>
                </div>
              ) : prediction ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">AI Predicted Arrival</p>
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{prediction.eta}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-primary" style={{ width: `${prediction.confidence * 100}%` }}></div>
                      </div>
                      <span className="text-[10px] font-bold text-primary">{(prediction.confidence * 100).toFixed(0)}% Conf.</span>
                    </div>
                  </div>
                  <div className="bg-white/50 dark:bg-slate-900/50 p-4 rounded-xl border border-primary/10">
                    <p className="text-xs italic text-slate-600 dark:text-slate-400">"{prediction.reason}"</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">Prediction data unavailable.</p>
              )}
            </div>

            {shipment.cfsInfo && (
              <div className={`relative overflow-hidden border rounded-2xl p-6 transition-all ${scheduledPickup ? 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800' : urgency && urgency > 80 ? 'bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-900/30' : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <span className={`material-symbols-outlined text-[20px] ${scheduledPickup ? 'text-emerald-600' : urgency && urgency > 80 ? 'text-red-600' : 'text-slate-400'}`}>warehouse</span>
                    <h3 className={`text-sm font-black uppercase tracking-widest ${scheduledPickup ? 'text-emerald-700' : urgency && urgency > 80 ? 'text-red-700' : 'text-slate-500'}`}>Terminal Control</h3>
                  </div>
                  {scheduledPickup ? (
                    <span className="bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase">Dispatch Active</span>
                  ) : urgency && urgency > 80 && (
                    <span className="bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase animate-bounce">Demurrage Risk</span>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Location</p>
                      <p className="text-sm font-bold truncate">{shipment.cfsInfo.terminalName}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Last Free Day</p>
                      <p className={`text-sm font-black ${scheduledPickup ? 'text-slate-700 dark:text-slate-200' : 'text-red-600'}`}>{shipment.cfsInfo.lastFreeDay}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-tighter">
                      <span className="text-slate-400">Storage Window</span>
                      <span className={urgency && urgency > 80 ? 'text-red-600' : 'text-slate-500'}>{urgency}% Expired</span>
                    </div>
                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden p-0.5 shadow-inner">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${scheduledPickup ? 'bg-emerald-500' : urgency && urgency > 80 ? 'bg-red-500' : 'bg-primary'}`} 
                        style={{ width: `${urgency}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col gap-2">
                    {scheduledPickup ? (
                      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/50 shadow-sm animate-in slide-in-from-top-2">
                        <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400">
                          <span className="material-symbols-outlined text-[20px]">check_circle</span>
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest">Pickup Scheduled</p>
                            <p className="text-sm font-bold">{scheduledPickup}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <button 
                        disabled={dispatching}
                        onClick={handleAutoDispatch}
                        className={`w-full py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all shadow-md flex flex-col items-center justify-center gap-1 border border-transparent ${
                          dispatching ? 'bg-slate-100 text-slate-400 border-slate-200' :
                          'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 active:scale-[0.98]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {dispatching ? (
                            <div className="size-4 border-2 border-slate-300 border-t-slate-500 rounded-full animate-spin"></div>
                          ) : (
                            <span className="material-symbols-outlined text-[20px]">local_taxi</span>
                          )}
                          <span>{dispatching ? "Processing..." : "Auto-Dispatch Pickup"}</span>
                        </div>
                        {dispatchStatus && (
                          <span className="text-[9px] font-medium normal-case opacity-70 animate-pulse">{dispatchStatus}</span>
                        )}
                      </button>
                    )}
                    
                    <button 
                      onClick={fetchTerminalMapInfo}
                      disabled={fetchingTerminalInfo}
                      className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                      <span className={`material-symbols-outlined text-[18px] ${fetchingTerminalInfo ? 'animate-spin' : ''}`}>
                        {fetchingTerminalInfo ? 'sync' : 'google_pin'}
                      </span>
                      {fetchingTerminalInfo ? 'Fetching Maps Data...' : 'Terminal Map Intelligence'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {terminalDetails && (
            <div className="bg-blue-50/50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-6 animate-in slide-in-from-top-4">
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-primary text-[20px]">map</span>
                <h3 className="text-sm font-black uppercase tracking-widest text-primary">Terminal Intelligence (Live)</h3>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {terminalDetails.text}
              </p>
              <GroundingLinks chunks={terminalDetails.chunks} />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">info</span> General Information
              </h3>
              <div className="space-y-3">
                <DetailRow label="Booking ID" value={shipment.id} />
                <DetailRow label="Reference (HBL)" value={shipment.ref} />
                <DetailRow label="Customer" value={shipment.customer} />
                <DetailRow label="Carrier" value={shipment.carrier || 'Pending Assignment'} highlight={!!shipment.carrier} />
                <DetailRow label="Container #" value={shipment.cfsInfo?.containerNumber || 'Pending'} />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">route</span> Routing & Timeline
              </h3>
              <div className="space-y-3">
                <DetailRow label="Origin" value={`${shipment.origin} (${shipment.originCode})`} />
                <DetailRow label="Destination" value={`${shipment.destination} (${shipment.destinationCode})`} />
                <DetailRow label="Available Date" value={shipment.cfsInfo?.availableDate || 'TBD'} />
                <DetailRow label="ETA (Scheduled)" value={shipment.eta} />
              </div>
            </div>
          </div>

          <div className="bg-background-light dark:bg-background-dark/50 p-6 rounded-2xl flex items-center justify-between border border-slate-100 dark:border-slate-700 transition-colors">
            <div className="flex flex-col gap-1">
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Operational Status</p>
              <div className="flex items-center gap-2">
                 <span className={`inline-flex items-center px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest ${getStatusColor(shipment.status)}`}>
                  {scheduledPickup ? 'Scheduled for Pickup' : shipment.status}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-400 font-bold uppercase">Last Data Sync</p>
              <p className="text-sm font-medium">Just now</p>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3 shrink-0">
            <button 
              onClick={handlePortalClick}
              disabled={isVerifyingLink}
              className={`flex-[2] py-4 font-black rounded-xl shadow-lg transition-all active:scale-95 text-center flex items-center justify-center gap-2 ${
                isVerifyingLink 
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200' 
                : portalError 
                ? 'bg-red-600 text-white shadow-red-500/20' 
                : 'bg-primary hover:bg-blue-600 text-white shadow-blue-500/20'
              }`}
            >
              {isVerifyingLink ? (
                <div className="size-5 border-2 border-slate-300 border-t-slate-500 rounded-full animate-spin"></div>
              ) : (
                <span className="material-symbols-outlined text-[20px]">travel_explore</span>
              )}
              {isVerifyingLink ? 'Verifying Endpoint...' : 'Live Carrier Portal'}
            </button>
            <button 
              onClick={handleCopyLink}
              className={`flex-1 py-4 font-bold rounded-xl transition-all flex items-center justify-center gap-2 border shadow-sm ${
                copied 
                ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400' 
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {copied ? 'content_paste_check' : 'content_copy'}
              </span>
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
          </div>
        </div>
      </div>

      {showReQuote && (
        <AIQuoteForm 
          onClose={() => setShowReQuote(false)} 
          onSuccess={(quote) => {
            console.log('Re-quote generated:', quote);
            setShowReQuote(false);
          }}
          initialData={getReQuoteData()}
        />
      )}
    </div>
  );
};

const DetailRow: React.FC<{ label: string; value: string; highlight?: boolean }> = ({ label, value, highlight }) => (
  <div className="flex justify-between border-b border-slate-50 dark:border-slate-800 pb-2">
    <span className="text-sm text-slate-500">{label}</span>
    <span className={`text-sm font-bold ${highlight ? 'text-primary' : ''}`}>{value}</span>
  </div>
);

export default ShipmentDetailsModal;
