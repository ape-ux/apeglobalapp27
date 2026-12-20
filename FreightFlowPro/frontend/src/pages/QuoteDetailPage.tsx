import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Edit,
    Copy,
    Send,
    CheckCircle,
    MapPin,
    Calendar,
    Package,
    Truck,
    DollarSign,
    Clock,
    FileText,
    AlertCircle,
    Download,
    Loader2
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import StatusBadge from '../components/ui/StatusBadge';
import { mockQuotes } from '../data/mockQuotes';
import type { Quote } from '../types';
import { format } from 'date-fns';
import { quotesService } from '../services/quotesService';

export default function QuoteDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [quote, setQuote] = useState<Quote | null>(null);
    const [loading, setLoading] = useState(true);
    const [pdfLoading, setPdfLoading] = useState(false);

    const handleDownloadPdf = async () => {
        if (!id) return;
        setPdfLoading(true);
        try {
            const result = await quotesService.generateQuotePdf(Number(id));
            if (result.success && result.pdf_base64) {
                quotesService.downloadPdfFromBase64(result.pdf_base64, result.filename);
            }
        } catch (error) {
            console.error('Failed to generate PDF:', error);
        } finally {
            setPdfLoading(false);
        }
    };

    useEffect(() => {
        // Simulate API fetch
        const foundQuote = mockQuotes.find(q => q.id === id);
        setLoading(false);
        if (foundQuote) {
            setQuote(foundQuote);
        }
    }, [id]);

    if (loading) {
        return <div className="p-8 text-center">Loading quote details...</div>;
    }

    if (!quote) {
        return (
            <div className="p-8 text-center">
                <h2 className="text-xl font-semibold text-gray-900">Quote not found</h2>
                <Button variant="link" onClick={() => navigate('/quotes')}>
                    Back to Quotes
                </Button>
            </div>
        );
    }

    const isExpiringSoon = new Date(quote.validUntil) < new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => navigate('/quotes')}>
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl font-bold text-gray-900">{quote.quoteNumber}</h1>
                            <StatusBadge variant={quote.status as any}>{quote.status}</StatusBadge>
                        </div>
                        <p className="text-gray-500 text-sm mt-1">
                            Created on {format(new Date(quote.createdAt), 'MMM dd, yyyy')} by {quote.createdBy}
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={handleDownloadPdf} disabled={pdfLoading}>
                        {pdfLoading ? (
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                            <Download className="h-4 w-4 mr-2" />
                        )}
                        {pdfLoading ? 'Generating...' : 'Download PDF'}
                    </Button>
                    <Button variant="outline">
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                    </Button>
                    <Button variant="outline">
                        <Copy className="h-4 w-4 mr-2" />
                        Duplicate
                    </Button>
                    <Button variant="outline">
                        <Send className="h-4 w-4 mr-2" />
                        Send to Customer
                    </Button>
                    {quote.status === 'accepted' ? (
                        <Button className="bg-emerald-600 hover:bg-emerald-700">
                            <Truck className="h-4 w-4 mr-2" />
                            Convert to Dispatch
                        </Button>
                    ) : (
                        <Button>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Mark as Accepted
                        </Button>
                    )}
                </div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column - Shipment Details */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Route Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MapPin className="h-5 w-5 text-primary" />
                                Route Details
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid md:grid-cols-2 gap-8 relative">
                                {/* Connecting Line (Desktop) */}
                                <div className="hidden md:block absolute top-4 left-1/2 -translate-x-1/2 w-full max-w-[200px] border-t-2 border-dashed border-gray-200">
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-xs text-gray-400 font-medium">
                                        {quote.serviceType.replace('_', ' ').toUpperCase()}
                                    </div>
                                </div>

                                {/* Origin */}
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 text-sm font-medium text-gray-500 uppercase tracking-wider">
                                        <div className="w-2 h-2 rounded-full bg-primary"></div>
                                        Origin
                                    </div>
                                    <div>
                                        <p className="font-semibold text-lg text-gray-900">{quote.origin.city}, {quote.origin.state}</p>
                                        <p className="text-gray-600">{quote.origin.address}</p>
                                        <p className="text-gray-600">{quote.origin.zip}, {quote.origin.country}</p>
                                        {quote.origin.portCode && (
                                            <span className="inline-block mt-2 px-2 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded">
                                                Port: {quote.origin.portCode}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                                        <Calendar className="h-4 w-4" />
                                        <span>Pickup: {format(new Date(quote.pickupDate), 'MMM dd, yyyy • HH:mm')}</span>
                                    </div>
                                </div>

                                {/* Destination */}
                                <div className="space-y-3 md:text-right">
                                    <div className="flex items-center gap-2 text-sm font-medium text-gray-500 uppercase tracking-wider md:justify-end">
                                        Destination
                                        <div className="w-2 h-2 rounded-full bg-gray-900"></div>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-lg text-gray-900">{quote.destination.city}, {quote.destination.state}</p>
                                        <p className="text-gray-600">{quote.destination.address}</p>
                                        <p className="text-gray-600">{quote.destination.zip}, {quote.destination.country}</p>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3 rounded-lg md:justify-end">
                                        <Calendar className="h-4 w-4" />
                                        <span>Delivery: {quote.deliveryDate ? format(new Date(quote.deliveryDate), 'MMM dd, yyyy • HH:mm') : 'TBD'}</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Cargo Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Package className="h-5 w-5 text-primary" />
                                Cargo Information
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Container</p>
                                    <p className="font-medium text-gray-900">{quote.containerInfo.size}' {quote.containerInfo.type.toUpperCase()}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Weight</p>
                                    <p className="font-medium text-gray-900">{quote.containerInfo.weight.toLocaleString()} lbs</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Commodity</p>
                                    <p className="font-medium text-gray-900">{quote.containerInfo.commodity}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Hazmat</p>
                                    <div className="flex items-center gap-2">
                                        {quote.containerInfo.isHazmat ? (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                                YES
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                                NO
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {quote.containerInfo.specialRequirements && quote.containerInfo.specialRequirements.length > 0 && (
                                <div className="mt-6 pt-6 border-t border-gray-100">
                                    <p className="text-sm text-gray-500 mb-2">Special Requirements</p>
                                    <div className="flex flex-wrap gap-2">
                                        {quote.containerInfo.specialRequirements.map((req, index) => (
                                            <span key={index} className="px-3 py-1 bg-amber-50 text-amber-700 text-sm rounded-full border border-amber-100">
                                                {req}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Activity Timeline (Placeholder) */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5 text-primary" />
                                Activity Timeline
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex gap-4">
                                    <div className="flex flex-col items-center">
                                        <div className="w-2 h-2 rounded-full bg-primary mt-2"></div>
                                        <div className="w-0.5 h-full bg-gray-100 mt-1"></div>
                                    </div>
                                    <div className="pb-4">
                                        <p className="text-sm font-medium text-gray-900">Quote Created</p>
                                        <p className="text-xs text-gray-500">{format(new Date(quote.createdAt), 'MMM dd, yyyy • HH:mm')}</p>
                                        <p className="text-sm text-gray-600 mt-1">Created by {quote.createdBy}</p>
                                    </div>
                                </div>
                                {/* More timeline items would go here */}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column - Financials & Customer */}
                <div className="space-y-6">

                    {/* Rate Breakdown */}
                    <Card className="border-primary/20 shadow-md">
                        <CardHeader className="bg-primary/5 pb-4">
                            <CardTitle className="flex items-center gap-2 text-primary">
                                <DollarSign className="h-5 w-5" />
                                Rate Breakdown
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6 space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Base Rate</span>
                                    <span className="font-medium">${quote.rates.baseRate.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Fuel Surcharge</span>
                                    <span className="font-medium">${quote.rates.fuelSurcharge.toLocaleString()}</span>
                                </div>
                                {quote.rates.chassisFee > 0 && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Chassis Fee</span>
                                        <span className="font-medium">${quote.rates.chassisFee.toLocaleString()}</span>
                                    </div>
                                )}
                                {quote.rates.portCongestionFee > 0 && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Port Congestion</span>
                                        <span className="font-medium">${quote.rates.portCongestionFee.toLocaleString()}</span>
                                    </div>
                                )}
                                {quote.rates.tolls > 0 && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Tolls</span>
                                        <span className="font-medium">${quote.rates.tolls.toLocaleString()}</span>
                                    </div>
                                )}
                                {quote.rates.customLineItems.map((item) => (
                                    <div key={item.id} className="flex justify-between text-sm">
                                        <span className="text-gray-600">{item.description}</span>
                                        <span className="font-medium">${item.total.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="pt-4 border-t border-gray-200">
                                <div className="flex justify-between items-end">
                                    <span className="text-lg font-bold text-gray-900">Total</span>
                                    <span className="text-2xl font-bold text-primary">${quote.totalRate.toLocaleString()}</span>
                                </div>
                                <div className="mt-2 flex justify-between text-xs text-gray-500">
                                    <span>Margin: {quote.marginPercent}%</span>
                                    {isExpiringSoon && (
                                        <span className="flex items-center text-amber-600 font-medium">
                                            <AlertCircle className="h-3 w-3 mr-1" />
                                            Expires {format(new Date(quote.validUntil), 'MMM dd')}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Customer Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-primary" />
                                Customer
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold">
                                    {quote.customerName.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900">{quote.customerName}</p>
                                    <p className="text-xs text-gray-500">ID: {quote.customerId}</p>
                                </div>
                            </div>

                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between py-2 border-b border-gray-50">
                                    <span className="text-gray-500">Payment Terms</span>
                                    <span className="font-medium">Net 30</span>
                                </div>
                                <div className="flex justify-between py-2 border-b border-gray-50">
                                    <span className="text-gray-500">Credit Status</span>
                                    <span className="text-green-600 font-medium">Good</span>
                                </div>
                                <div className="pt-2">
                                    <Button variant="outline" size="sm" className="w-full">
                                        View Customer Profile
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Carrier Quotes (if any) */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Truck className="h-5 w-5 text-primary" />
                                Carrier Quotes
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {quote.carrierQuotes.length > 0 ? (
                                <div className="space-y-3">
                                    {quote.carrierQuotes.map((cq) => (
                                        <div key={cq.id} className="p-3 border border-gray-100 rounded-lg">
                                            <div className="flex justify-between mb-1">
                                                <span className="font-medium">{cq.carrierName}</span>
                                                <span className="font-bold">${cq.rate.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between text-xs text-gray-500">
                                                <span>{cq.transitDays} days transit</span>
                                                <span className="capitalize">{cq.status}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-6">
                                    <p className="text-gray-500 text-sm mb-3">No carrier quotes requested yet</p>
                                    <Button variant="outline" size="sm">
                                        Request Carrier Rates
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                </div>
            </div>
        </div>
    );
}
