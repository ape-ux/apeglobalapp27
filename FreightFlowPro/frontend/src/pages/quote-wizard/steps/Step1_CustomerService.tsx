import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { customerServiceSchema } from '../../../schemas/quoteSchema';
import { useQuoteWizardStore } from '../../../store/quoteWizardStore';
import { Button } from '../../../components/ui/button';
import { Label } from '../../../components/ui/label';
import { Input } from '../../../components/ui/input';
import { Card } from '../../../components/ui/card';
import { Truck, Ship, Map, Box } from 'lucide-react';
import { cn } from '../../../lib/utils';

export default function Step1_CustomerService() {
    const { data, setData, nextStep } = useQuoteWizardStore();

    const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
        resolver: zodResolver(customerServiceSchema),
        defaultValues: {
            customerId: data.customerId || '',
            customerName: data.customerName || '',
            serviceType: data.serviceType || 'port_drayage',
        },
    });

    const selectedService = watch('serviceType');

    const onSubmit = (formData: any) => {
        setData(formData);
        nextStep();
    };

    const serviceTypes = [
        { id: 'port_drayage', label: 'Port Drayage', icon: Ship, desc: 'Container pickup/drop-off at ports' },
        { id: 'transload', label: 'Transload', icon: Box, desc: 'Transfer cargo between containers/trucks' },
        { id: 'OTR', label: 'Full Truckload (OTR)', icon: Truck, desc: 'Long-haul full truckload shipping' },
        { id: 'LTL', label: 'Less Than Truckload', icon: Map, desc: 'Partial truckload shipments' },
    ];

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-900">Customer & Service</h2>

                {/* Customer Selection (Mock) */}
                <div className="space-y-2">
                    <Label htmlFor="customer">Customer</Label>
                    <Input
                        {...register('customerName')}
                        placeholder="Search for a customer..."
                        onChange={(e) => {
                            setValue('customerName', e.target.value);
                            setValue('customerId', 'cust-mock-1'); // Mock ID
                        }}
                    />
                    {errors.customerName && (
                        <p className="text-sm text-red-500">{errors.customerName.message as string}</p>
                    )}
                </div>

                {/* Service Type Selection */}
                <div className="space-y-2">
                    <Label>Service Type</Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {serviceTypes.map((service) => (
                            <Card
                                key={service.id}
                                className={cn(
                                    "cursor-pointer hover:border-primary transition-colors p-4",
                                    selectedService === service.id ? "border-primary bg-primary/5" : ""
                                )}
                                onClick={() => setValue('serviceType', service.id as any)}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={cn(
                                        "p-2 rounded-lg",
                                        selectedService === service.id ? "bg-primary text-white" : "bg-gray-100 text-gray-600"
                                    )}>
                                        <service.icon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900">{service.label}</p>
                                        <p className="text-xs text-gray-500">{service.desc}</p>
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                    {errors.serviceType && (
                        <p className="text-sm text-red-500">{errors.serviceType.message as string}</p>
                    )}
                </div>
            </div>

            <div className="flex justify-end">
                <Button type="submit">Next Step</Button>
            </div>
        </form>
    );
}
