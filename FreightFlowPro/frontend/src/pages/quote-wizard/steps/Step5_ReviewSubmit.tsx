import { useNavigate } from 'react-router-dom';
import { useQuoteWizardStore } from '../../../store/quoteWizardStore';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { CheckCircle, MapPin, Package, DollarSign, FileText } from 'lucide-react';

export default function Step5_ReviewSubmit() {
    const { data, prevStep, reset } = useQuoteWizardStore();
    const navigate = useNavigate();

    const handleSubmit = async () => {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Add to mock data (in real app, this would be a POST request)
        const newQuote = {
            id: `new-${Date.now()}`,
            quoteNumber: `Q-2025-${Math.floor(Math.random() * 1000)}`,
            status: 'pending',
            createdAt: new Date().toISOString(),
            ...data,
            // Add other required fields with defaults
        };

        console.log('Quote Created:', newQuote);
        reset();
        navigate('/quotes');
    };

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h2 className="text-xl font-semibold text-gray-900">Review Quote</h2>
                <p className="text-gray-500">Please review all details before sending.</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Customer & Service */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-4 text-primary font-medium">
                            <FileText className="h-5 w-5" />
                            <h3>Customer & Service</h3>
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Customer</span>
                                <span className="font-medium">{data.customerName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Service Type</span>
                                <span className="font-medium capitalize">{data.serviceType?.replace('_', ' ')}</span>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Cargo */}
                <Card>
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-4 text-primary font-medium">
                            <Package className="h-5 w-5" />
                            <h3>Cargo Details</h3>
                        </div>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Container</span>
                                <span className="font-medium">{data.containerSize}' {data.containerType}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Weight</span>
                                <span className="font-medium">{data.weight} lbs</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Commodity</span>
                                <span className="font-medium">{data.commodity}</span>
                            </div>
                            {data.isHazmat && (
                                <div className="flex justify-between text-red-600 font-medium">
                                    <span>Hazmat</span>
                                    <span>{data.hazmatClass}</span>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Route */}
                <Card className="md:col-span-2">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-4 text-primary font-medium">
                            <MapPin className="h-5 w-5" />
                            <h3>Route</h3>
                        </div>
                        <div className="grid md:grid-cols-2 gap-8">
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Origin</p>
                                <p className="font-medium">{data.origin?.city}, {data.origin?.state}</p>
                                <p className="text-sm text-gray-600">{data.origin?.address}</p>
                                <p className="text-sm text-gray-500 mt-1">Pickup: {data.pickupDate}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Destination</p>
                                <p className="font-medium">{data.destination?.city}, {data.destination?.state}</p>
                                <p className="text-sm text-gray-600">{data.destination?.address}</p>
                                <p className="text-sm text-gray-500 mt-1">Delivery: {data.deliveryDate || 'TBD'}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Pricing */}
                <Card className="md:col-span-2 border-primary/20 shadow-md">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-2 mb-4 text-primary font-medium">
                            <DollarSign className="h-5 w-5" />
                            <h3>Financial Summary</h3>
                        </div>
                        <div className="flex justify-between items-end">
                            <div className="space-y-1">
                                <p className="text-sm text-gray-500">Base Rate: ${data.baseRate}</p>
                                <p className="text-sm text-gray-500">Fuel: ${data.fuelSurcharge}</p>
                                <p className="text-sm text-gray-500">Fees: ${(data.chassisFee || 0) + (data.portCongestionFee || 0) + (data.tolls || 0)}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-500 mb-1">Total Quote Amount</p>
                                <p className="text-3xl font-bold text-primary">
                                    ${((data.baseRate || 0) + (data.fuelSurcharge || 0) + (data.chassisFee || 0) + (data.portCongestionFee || 0) + (data.tolls || 0)) * (1 + (data.marginPercent || 0) / 100)}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="flex justify-between pt-4">
                <Button type="button" variant="outline" onClick={prevStep}>Back</Button>
                <div className="flex gap-3">
                    <Button type="button" variant="secondary">Save as Draft</Button>
                    <Button onClick={handleSubmit} className="bg-primary hover:bg-primary/90">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Submit Quote
                    </Button>
                </div>
            </div>
        </div>
    );
}
