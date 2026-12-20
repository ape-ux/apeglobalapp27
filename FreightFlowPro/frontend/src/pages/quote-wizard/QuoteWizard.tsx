import { useNavigate } from 'react-router-dom';
import { useQuoteWizardStore } from '../../store/quoteWizardStore';
import { Button } from '../../components/ui/button';
import { X, Sparkles } from 'lucide-react';
import Step1_CustomerService from './steps/Step1_CustomerService';
import Step2_Locations from './steps/Step2_Locations';
import Step3_Cargo from './steps/Step3_Cargo';
import Step4_Pricing from './steps/Step4_Pricing';
import Step5_ReviewSubmit from './steps/Step5_ReviewSubmit';

export default function QuoteWizard() {
    const navigate = useNavigate();
    const { currentStep } = useQuoteWizardStore();

    // Reset wizard on unmount (optional, depending on if we want to persist across navigation)
    // useEffect(() => {
    //   return () => reset();
    // }, [reset]);

    const steps = [
        { number: 1, title: 'Customer & Service' },
        { number: 2, title: 'Locations' },
        { number: 3, title: 'Cargo' },
        { number: 4, title: 'Pricing' },
        { number: 5, title: 'Review' },
    ];

    const renderStep = () => {
        switch (currentStep) {
            case 1: return <Step1_CustomerService />;
            case 2: return <Step2_Locations />;
            case 3: return <Step3_Cargo />;
            case 4: return <Step4_Pricing />;
            case 5: return <Step5_ReviewSubmit />;
            default: return <Step1_CustomerService />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Wizard Header */}
            <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" size="icon" onClick={() => navigate('/quotes')}>
                            <X className="h-5 w-5 text-gray-500" />
                        </Button>
                        <h1 className="text-lg font-semibold text-gray-900">New Quote</h1>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">Step {currentStep} of 5</span>
                        <div className="w-32 h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-primary transition-all duration-300 ease-in-out"
                                style={{ width: `${(currentStep / 5) * 100}%` }}
                            />
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8">
                {/* Stepper (Desktop) */}
                <div className="hidden md:flex justify-between mb-8 px-4">
                    {steps.map((step) => (
                        <div
                            key={step.number}
                            className={`flex flex-col items-center gap-2 ${step.number <= currentStep ? 'text-primary' : 'text-gray-400'
                                }`}
                        >
                            <div className={`
                w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium border-2
                ${step.number < currentStep
                                    ? 'bg-primary text-white border-primary'
                                    : step.number === currentStep
                                        ? 'bg-white text-primary border-primary'
                                        : 'bg-white text-gray-400 border-gray-200'
                                }
              `}>
                                {step.number}
                            </div>
                            <span className="text-xs font-medium">{step.title}</span>
                        </div>
                    ))}
                </div>

                {/* Step Content */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 md:p-8">
                    {renderStep()}
                </div>
            </main>

            {/* AI Assist Button (Floating) */}
            <button className="fixed bottom-8 right-8 bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 group z-50">
                <Sparkles className="h-6 w-6" />
                <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    Ask AI Assistant
                </span>
            </button>
        </div>
    );
}
