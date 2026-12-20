import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { pricingSchema } from '../../../schemas/quoteSchema';
import { useQuoteWizardStore } from '../../../store/quoteWizardStore';
import { Button } from '../../../components/ui/button';
import { Label } from '../../../components/ui/label';
import { Input } from '../../../components/ui/input';
import { RefreshCw } from 'lucide-react';

export default function Step4_Pricing() {
    const { data, setData, nextStep, prevStep } = useQuoteWizardStore();

    const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
        resolver: zodResolver(pricingSchema),
        defaultValues: {
            baseRate: data.baseRate || 0,
            fuelSurcharge: data.fuelSurcharge || 0,
            chassisFee: data.chassisFee || 0,
            portCongestionFee: data.portCongestionFee || 0,
            tolls: data.tolls || 0,
            marginPercent: data.marginPercent || 15,
            customLineItems: data.customLineItems || [],
        },
    });

    const values = watch();

    const subtotal =
        (values.baseRate || 0) +
        (values.fuelSurcharge || 0) +
        (values.chassisFee || 0) +
        (values.portCongestionFee || 0) +
        (values.tolls || 0);

    const marginAmount = subtotal * ((values.marginPercent || 0) / 100);
    const totalRate = subtotal + marginAmount;

    const onSubmit = (formData: any) => {
        setData(formData);
        nextStep();
    };

    const handleAutoCalc = () => {
        // Simulate AI pricing suggestion
        setValue('baseRate', 1250);
        setValue('fuelSurcharge', 180);
        setValue('chassisFee', 45);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-900">Pricing & Rates</h2>
                    <Button type="button" variant="outline" size="sm" onClick={handleAutoCalc}>
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Auto-Calculate
                    </Button>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Base Rate ($)</Label>
                            <Input type="number" {...register('baseRate', { valueAsNumber: true })} />
                            {errors.baseRate && <p className="text-sm text-red-500">{errors.baseRate.message as string}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label>Fuel Surcharge ($)</Label>
                            <Input type="number" {...register('fuelSurcharge', { valueAsNumber: true })} />
                        </div>

                        <div className="space-y-2">
                            <Label>Chassis Fee ($)</Label>
                            <Input type="number" {...register('chassisFee', { valueAsNumber: true })} />
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label>Port Congestion Fee ($)</Label>
                            <Input type="number" {...register('portCongestionFee', { valueAsNumber: true })} />
                        </div>

                        <div className="space-y-2">
                            <Label>Tolls ($)</Label>
                            <Input type="number" {...register('tolls', { valueAsNumber: true })} />
                        </div>

                        <div className="p-4 bg-primary/5 rounded-lg border border-primary/10">
                            <Label className="text-primary font-semibold">Margin (%)</Label>
                            <div className="flex items-center gap-4 mt-2">
                                <input
                                    type="range"
                                    min="0"
                                    max="50"
                                    step="1"
                                    className="w-full accent-primary"
                                    {...register('marginPercent', { valueAsNumber: true })}
                                />
                                <span className="font-bold text-lg w-12 text-right">{values.marginPercent}%</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-200">
                    <div className="flex justify-end items-center gap-4">
                        <div className="text-right">
                            <p className="text-sm text-gray-500">Subtotal Cost</p>
                            <p className="font-medium">${subtotal.toFixed(2)}</p>
                        </div>
                        <div className="text-right px-4 border-l border-gray-200">
                            <p className="text-sm text-gray-500">Margin</p>
                            <p className="font-medium text-green-600">+${marginAmount.toFixed(2)}</p>
                        </div>
                        <div className="text-right pl-4 border-l border-gray-200">
                            <p className="text-sm text-gray-500">Total Rate</p>
                            <p className="text-3xl font-bold text-primary">${totalRate.toFixed(2)}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={prevStep}>Back</Button>
                <Button type="submit">Review Quote</Button>
            </div>
        </form>
    );
}
