import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { cargoSchema } from '../../../schemas/quoteSchema';
import { useQuoteWizardStore } from '../../../store/quoteWizardStore';
import { Button } from '../../../components/ui/button';
import { Label } from '../../../components/ui/label';
import { Input } from '../../../components/ui/input';
import { Checkbox } from '../../../components/ui/checkbox';

export default function Step3_Cargo() {
    const { data, setData, nextStep, prevStep } = useQuoteWizardStore();

    const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
        resolver: zodResolver(cargoSchema),
        defaultValues: {
            containerSize: data.containerSize || '40',
            containerType: data.containerType || 'dry',
            weight: data.weight || 0,
            commodity: data.commodity || '',
            isHazmat: data.isHazmat || false,
            hazmatClass: data.hazmatClass || '',
            specialRequirements: data.specialRequirements || [],
        },
    });

    const isHazmat = watch('isHazmat');

    const onSubmit = (formData: any) => {
        setData(formData);
        nextStep();
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900">Cargo Details</h2>

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label>Container Size</Label>
                        <select
                            {...register('containerSize')}
                            className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="20">20' Standard</option>
                            <option value="40">40' Standard</option>
                            <option value="40HC">40' High Cube</option>
                            <option value="45">45' High Cube</option>
                        </select>
                        {errors.containerSize && <p className="text-sm text-red-500">{errors.containerSize.message as string}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label>Container Type</Label>
                        <select
                            {...register('containerType')}
                            className="w-full h-10 px-3 rounded-md border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="dry">Dry Van</option>
                            <option value="reefer">Reefer (Refrigerated)</option>
                            <option value="flat_rack">Flat Rack</option>
                            <option value="open_top">Open Top</option>
                            <option value="tank">Tank</option>
                        </select>
                        {errors.containerType && <p className="text-sm text-red-500">{errors.containerType.message as string}</p>}
                    </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label>Weight (lbs)</Label>
                        <Input
                            type="number"
                            {...register('weight', { valueAsNumber: true })}
                            placeholder="e.g. 35000"
                        />
                        {errors.weight && <p className="text-sm text-red-500">{errors.weight.message as string}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label>Commodity Description</Label>
                        <Input {...register('commodity')} placeholder="e.g. Electronics" />
                        {errors.commodity && <p className="text-sm text-red-500">{errors.commodity.message as string}</p>}
                    </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-4">
                    <div className="flex items-center space-x-2">
                        <Checkbox
                            id="isHazmat"
                            checked={isHazmat}
                            onCheckedChange={(checked) => setValue('isHazmat', checked as boolean)}
                        />
                        <Label htmlFor="isHazmat" className="font-medium cursor-pointer">
                            This shipment contains Hazardous Materials (Hazmat)
                        </Label>
                    </div>

                    {isHazmat && (
                        <div className="pl-6 animate-in fade-in slide-in-from-top-2">
                            <Label>Hazmat Class / UN Number</Label>
                            <Input {...register('hazmatClass')} placeholder="e.g. Class 3, UN 1263" className="mt-1" />
                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={prevStep}>Back</Button>
                <Button type="submit">Next Step</Button>
            </div>
        </form>
    );
}
