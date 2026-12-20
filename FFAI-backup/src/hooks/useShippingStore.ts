import { useState, useEffect, useCallback } from 'react';
import type { QuoteApiResponse, QuoteResult, Shipment } from '@/types/shipping';
import { xano } from '@/lib/xano';

// Storage keys
const QUOTES_STORAGE_KEY = 'ape_global_quotes';
const ACTIVITIES_STORAGE_KEY = 'ape_global_activities';

// Activity types
export type ActivityType = 'quote_requested' | 'quote_saved' | 'shipment_booked' | 'shipment_dispatched' | 'shipment_delivered' | 'check_call' | 'document_uploaded';

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: number;
  metadata?: {
    quoteId?: number;
    shipmentId?: number;
    taiShipmentId?: string | number;
    carrierName?: string;
    origin?: string;
    destination?: string;
    amount?: number;
    bolUrl?: string;
    proNumber?: string;
    previousStatus?: string;
    newStatus?: string;
    location?: string;
    notes?: string;
  };
}

// Saved Quote with metadata
export interface SavedQuote {
  id: string;
  quoteResponse: QuoteApiResponse;
  selectedRates: QuoteResult[];
  formData: {
    originZip: string;
    destinationZip: string;
    weight: string;
    pieces: string;
    description: string;
  };
  createdAt: number;
  status: 'active' | 'booked' | 'expired';
}

// Helper functions for localStorage
const getStoredData = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const setStoredData = <T>(key: string, data: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Failed to store ${key}:`, error);
  }
};

// Quotes Hook
export function useQuotesStore() {
  const [quotes, setQuotes] = useState<SavedQuote[]>(() =>
    getStoredData<SavedQuote[]>(QUOTES_STORAGE_KEY, [])
  );

  useEffect(() => {
    setStoredData(QUOTES_STORAGE_KEY, quotes);
  }, [quotes]);

  const addQuote = useCallback((
    quoteResponse: QuoteApiResponse,
    formData: SavedQuote['formData'],
    selectedRates: QuoteResult[] = []
  ): SavedQuote => {
    const newQuote: SavedQuote = {
      id: `quote_${quoteResponse.quote_id}_${Date.now()}`,
      quoteResponse,
      selectedRates,
      formData,
      createdAt: Date.now(),
      status: 'active',
    };
    setQuotes(prev => [newQuote, ...prev]);
    return newQuote;
  }, []);

  const updateQuoteStatus = useCallback((quoteId: string, status: SavedQuote['status']) => {
    setQuotes(prev =>
      prev.map(q => q.id === quoteId ? { ...q, status } : q)
    );
  }, []);

  const saveRateToQuote = useCallback((quoteId: string, rate: QuoteResult) => {
    setQuotes(prev =>
      prev.map(q => {
        if (q.id === quoteId) {
          const exists = q.selectedRates.some(r => r.quote_result_id === rate.quote_result_id);
          if (exists) {
            return {
              ...q,
              selectedRates: q.selectedRates.filter(r => r.quote_result_id !== rate.quote_result_id)
            };
          }
          return { ...q, selectedRates: [...q.selectedRates, rate] };
        }
        return q;
      })
    );
  }, []);

  const deleteQuote = useCallback((quoteId: string) => {
    setQuotes(prev => prev.filter(q => q.id !== quoteId));
  }, []);

  const getQuoteById = useCallback((quoteId: string) => {
    return quotes.find(q => q.id === quoteId);
  }, [quotes]);

  return {
    quotes,
    addQuote,
    updateQuoteStatus,
    saveRateToQuote,
    deleteQuote,
    getQuoteById,
  };
}

// Shipments Hook
export function useShipmentsStore() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchShipments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await xano.getShipments();
      setShipments(response.shipments);
    } catch (err) {
      console.error('Failed to fetch shipments:', err);
      setError('Failed to fetch shipments');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShipments();
  }, [fetchShipments]);

  const addShipment = useCallback((shipment: Shipment) => {
    setShipments(prev => [shipment, ...prev]);
  }, []);

  const updateShipment = useCallback((shipmentId: number, updates: Partial<Shipment>) => {
    setShipments(prev =>
      prev.map(s => s.id === shipmentId ? { ...s, ...updates } : s)
    );
  }, []);

  const deleteShipment = useCallback((shipmentId: number) => {
    setShipments(prev => prev.filter(s => s.id !== shipmentId));
  }, []);

  const getShipmentById = useCallback((shipmentId: number) => {
    return shipments.find(s => s.id === shipmentId);
  }, [shipments]);

  return {
    shipments,
    isLoading,
    error,
    fetchShipments,
    addShipment,
    updateShipment,
    deleteShipment,
    getShipmentById,
  };
}

// Activities Hook - persists to both localStorage and Xano
export function useActivitiesStore() {
  const [activities, setActivities] = useState<Activity[]>(() =>
    getStoredData<Activity[]>(ACTIVITIES_STORAGE_KEY, [])
  );
  const [isLoading, setIsLoading] = useState(false);

  // Load activities from Xano on mount
  useEffect(() => {
    const loadActivities = async () => {
      setIsLoading(true);
      try {
        const response = await xano.getActivities(1, 50);
        if (response.activities && response.activities.length > 0) {
          // Convert Xano activities to local format
          const xanoActivities: Activity[] = response.activities.map((a: any) => ({
            id: a.id?.toString() || `activity_${Date.now()}`,
            type: a.type as ActivityType,
            title: a.title,
            description: a.description,
            timestamp: a.created_at || Date.now(),
            metadata: a.metadata,
          }));
          setActivities(xanoActivities);
          setStoredData(ACTIVITIES_STORAGE_KEY, xanoActivities);
        }
      } catch (error) {
        console.log('Using local activities (Xano not available):', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadActivities();
  }, []);

  // Sync to localStorage when activities change
  useEffect(() => {
    setStoredData(ACTIVITIES_STORAGE_KEY, activities);
  }, [activities]);

  const addActivity = useCallback(async (
    type: ActivityType,
    title: string,
    description: string,
    metadata?: Activity['metadata']
  ) => {
    const newActivity: Activity = {
      id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      title,
      description,
      timestamp: Date.now(),
      metadata,
    };

    // Update local state immediately
    setActivities(prev => [newActivity, ...prev.slice(0, 49)]); // Keep last 50

    // Persist to Xano in the background
    try {
      await xano.logActivity({
        type,
        title,
        description,
        metadata,
      });
    } catch (error) {
      console.error('Failed to log activity to Xano:', error);
      // Activity is still saved locally, so no need to show error to user
    }
  }, []);

  const clearActivities = useCallback(() => {
    setActivities([]);
  }, []);

  const getRecentActivities = useCallback((count: number = 10) => {
    return activities.slice(0, count);
  }, [activities]);

  return {
    activities,
    isLoading,
    addActivity,
    clearActivities,
    getRecentActivities,
  };
}

// Combined hook for shipping data
export function useShippingStore() {
  const quotesStore = useQuotesStore();
  const shipmentsStore = useShipmentsStore();
  const activitiesStore = useActivitiesStore();

  return {
    ...quotesStore,
    ...shipmentsStore,
    ...activitiesStore,
  };
}
