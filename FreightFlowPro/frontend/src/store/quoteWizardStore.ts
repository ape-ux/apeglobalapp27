import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QuoteWizardData } from '../schemas/quoteSchema';

interface QuoteWizardState {
    currentStep: number;
    data: Partial<QuoteWizardData>;
    setData: (data: Partial<QuoteWizardData>) => void;
    nextStep: () => void;
    prevStep: () => void;
    reset: () => void;
    goToStep: (step: number) => void;
}

const initialData: Partial<QuoteWizardData> = {
    serviceType: 'port_drayage',
    containerSize: '40',
    containerType: 'dry',
    isHazmat: false,
    baseRate: 0,
    fuelSurcharge: 0,
    chassisFee: 0,
    portCongestionFee: 0,
    tolls: 0,
    marginPercent: 15,
    customLineItems: [],
};

export const useQuoteWizardStore = create<QuoteWizardState>()(
    persist(
        (set) => ({
            currentStep: 1,
            data: initialData,
            setData: (newData) =>
                set((state) => ({ data: { ...state.data, ...newData } })),
            nextStep: () =>
                set((state) => ({ currentStep: Math.min(state.currentStep + 1, 5) })),
            prevStep: () =>
                set((state) => ({ currentStep: Math.max(state.currentStep - 1, 1) })),
            goToStep: (step) => set({ currentStep: step }),
            reset: () => set({ currentStep: 1, data: initialData }),
        }),
        {
            name: 'quote-wizard-storage',
        }
    )
);
