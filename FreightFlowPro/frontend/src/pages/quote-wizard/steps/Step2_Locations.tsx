import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { locationSchema } from '../../../schemas/quoteSchema';
import { useQuoteWizardStore } from '../../../store/quoteWizardStore';
import { Button } from '../../../components/ui/button';
import { Label } from '../../../components/ui/label';
import { Input } from '../../../components/ui/input';
import { MapPin } from 'lucide-react';

export default function Step2_Locations() {
    const { data, setData, nextStep, prevStep } = useQuoteWizardStore();

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: zodResolver(locationSchema),
        defaultValues: {
            origin: data.origin || { country: 'USA' },
            destination: data.destination || { country: 'USA' },
            pickupDate: data.pickupDate || '',
            deliveryDate: data.deliveryDate || '',
        },
    });

    const onSubmit = (formData: any) => {
        setData(formData);
        nextStep();
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900">Locations & Dates</h2>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Origin */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-primary font-medium">
                            <MapPin className="h-5 w-5" />
                            <h3>Origin</h3>
                        </div>

                        <div className="space-y-2">
                            <Label>Address</Label>
                            <Input {...register('origin.address')} placeholder="Street Address" />
                            {errors.origin?.address && <p className="text-sm text-red-500">{errors.origin.address.message as string}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-2">
                                <Label>City</Label>
                                <Input {...register('origin.city')} placeholder="City" />
                                {errors.origin?.city && <p className="text-sm text-red-500">{errors.origin.city.message as string}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label>State</Label>
                                <Input {...register('origin.state')} placeholder="State" />
                                {errors.origin?.state && <p className="text-sm text-red-500">{errors.origin.state.message as string}</p>}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-2">
                                <Label>Zip Code</Label>
                                <Input {...register('origin.zip')} placeholder="Zip" />
                                {errors.origin?.zip && <p className="text-sm text-red-500">{errors.origin.zip.message as string}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label>Port Code (Optional)</Label>
                                <Input {...register('origin.portCode')} placeholder="e.g. USLAX" />
                            </div>
                        </div>
                    </div>

                    {/* Destination */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-gray-900 font-medium">
                            <MapPin className="h-5 w-5" />
                            <h3>Destination</h3>
                        </div>

                        <div className="space-y-2">
                            <Label>Address</Label>
                            <Input {...register('destination.address')} placeholder="Street Address" />
                            {errors.destination?.address && <p className="text-sm text-red-500">{errors.destination.address.message as string}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-2">
                                <Label>City</Label>
                                <Input {...register('destination.city')} placeholder="City" />
                                {errors.destination?.city && <p className="text-sm text-red-500">{errors.destination.city.message as string}</p>}
                            </div>
                            <div className="space-y-2">
                                <Label>State</Label>
                                <Input {...register('destination.state')} placeholder="State" />
                                {errors.destination?.state && <p className="text-sm text-red-500">{errors.destination.state.message as string}</p>}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Zip Code</Label>
                            <Input {...register('destination.zip')} placeholder="Zip" />
                            {errors.destination?.zip && <p className="text-sm text-red-500">{errors.destination.zip.message as string}</p>}
                        </div>
                    </div>
                </div>

                {/* Dates */}
                <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                    <div className="space-y-2">
                        <Label>Pickup Date</Label>
                        <Input type="datetime-local" {...register('pickupDate')} />
                        {errors.pickupDate && <p className="text-sm text-red-500">{errors.pickupDate.message as string}</p>}
                    </div>
                    <div className="space-y-2">
                        <Label>Delivery Date (Optional)</Label>
                        <Input type="datetime-local" {...register('deliveryDate')} />
                    </div>
                </div>
            </div>

            <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={prevStep}>Back</Button>
                <Button type="submit">Next Step</Button>
            </div>
        </form>
    );
}
