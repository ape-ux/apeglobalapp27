import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import {
    Plane,
    Search,
    Package,
    MapPin,
    Calendar,
    Weight,
    Ruler,
    DollarSign,
    Clock,
    Loader2,
    RefreshCw,
    Send,
    CheckCircle,
    Globe,
    Boxes,
    ArrowRight
} from 'lucide-react';

interface AirQuote {
    id: string;
    carrier: string;
    carrierCode: string;
    service: string;
    origin: string;
    destination: string;
    transitDays: number;
    totalPrice: number;
    currency: string;
    validUntil: string;
    legs?: {
        type: string;
        carrier: string;
        origin: string;
        destination: string;
        departureDate?: string;
        arrivalDate?: string;
    }[];
    charges?: {
        description: string;
        amount: number;
    }[];
}

interface QuoteRequest {
    originAirport: string;
    originCountry: string;
    destinationAirport: string;
    destinationCountry: string;
    shipDate: string;
    weight: number;
    weightUnit: 'kg' | 'lb';
    length: number;
    width: number;
    height: number;
    dimUnit: 'cm' | 'in';
    pieces: number;
    commodity: string;
    isHazmat: boolean;
    serviceType: 'express' | 'standard' | 'economy';
}

// Major airport codes for quick selection
const AIRPORTS = [
    { code: 'JFK', name: 'New York JFK', country: 'US' },
    { code: 'LAX', name: 'Los Angeles', country: 'US' },
    { code: 'ORD', name: 'Chicago O\'Hare', country: 'US' },
    { code: 'MIA', name: 'Miami', country: 'US' },
    { code: 'ATL', name: 'Atlanta', country: 'US' },
    { code: 'DFW', name: 'Dallas/Fort Worth', country: 'US' },
    { code: 'SFO', name: 'San Francisco', country: 'US' },
    { code: 'SEA', name: 'Seattle', country: 'US' },
    { code: 'LHR', name: 'London Heathrow', country: 'GB' },
    { code: 'FRA', name: 'Frankfurt', country: 'DE' },
    { code: 'CDG', name: 'Paris CDG', country: 'FR' },
    { code: 'AMS', name: 'Amsterdam', country: 'NL' },
    { code: 'PVG', name: 'Shanghai Pudong', country: 'CN' },
    { code: 'HKG', name: 'Hong Kong', country: 'HK' },
    { code: 'NRT', name: 'Tokyo Narita', country: 'JP' },
    { code: 'ICN', name: 'Seoul Incheon', country: 'KR' },
    { code: 'SIN', name: 'Singapore Changi', country: 'SG' },
    { code: 'DXB', name: 'Dubai', country: 'AE' },
    { code: 'GRU', name: 'Sao Paulo', country: 'BR' },
    { code: 'MEX', name: 'Mexico City', country: 'MX' },
];

export default function AirFreight() {
    const [activeTab, setActiveTab] = useState<'quote' | 'shipments' | 'tracking'>('quote');
    const [isLoading, setIsLoading] = useState(false);
    const [quotes, setQuotes] = useState<AirQuote[]>([]);
    const [, setSelectedQuote] = useState<AirQuote | null>(null);

    const [quoteRequest, setQuoteRequest] = useState<QuoteRequest>({
        originAirport: '',
        originCountry: 'US',
        destinationAirport: '',
        destinationCountry: '',
        shipDate: new Date().toISOString().split('T')[0],
        weight: 100,
        weightUnit: 'kg',
        length: 120,
        width: 80,
        height: 80,
        dimUnit: 'cm',
        pieces: 1,
        commodity: 'General Cargo',
        isHazmat: false,
        serviceType: 'standard',
    });

    const [trackingNumber, setTrackingNumber] = useState('');
    const [trackingResult, setTrackingResult] = useState<any>(null);

    const handleGetQuotes = async () => {
        if (!quoteRequest.originAirport || !quoteRequest.destinationAirport) {
            toast.error('Please select origin and destination airports');
            return;
        }

        setIsLoading(true);
        setQuotes([]);

        try {
            // Call ExFreight for air rates (supports international air freight)
            const { data, error } = await supabase.functions.invoke('exfreight-rating', {
                body: {
                    pickup: {
                        city: quoteRequest.originAirport, // UN/LOCODE format
                    },
                    delivery: {
                        city: quoteRequest.destinationAirport,
                    },
                    ship_day: quoteRequest.shipDate,
                    ltl: {
                        items: [{
                            description: quoteRequest.commodity,
                            dimensioned_pieces: {
                                length: { value: quoteRequest.length, unit: quoteRequest.dimUnit },
                                width: { value: quoteRequest.width, unit: quoteRequest.dimUnit },
                                height: { value: quoteRequest.height, unit: quoteRequest.dimUnit },
                                quantity: quoteRequest.pieces,
                            },
                            total_weight: {
                                value: quoteRequest.weight,
                                unit: quoteRequest.weightUnit === 'kg' ? 'kilogram' : 'pound',
                            },
                            is_hazardous: quoteRequest.isHazmat,
                        }],
                    },
                    product: 'air', // Request air rates only
                },
            });

            if (error) throw error;

            if (data?.success && data?.quotes?.length > 0) {
                // Transform ExFreight response to our format
                const transformedQuotes: AirQuote[] = data.quotes.map((route: any, idx: number) => ({
                    id: `air-${idx}`,
                    carrier: route.description || 'Air Carrier',
                    carrierCode: route.scac || route.legs?.[0]?.carrier?.xcac || 'AIR',
                    service: route.type || 'air_standard',
                    origin: quoteRequest.originAirport,
                    destination: quoteRequest.destinationAirport,
                    transitDays: route.transit_days || 3,
                    totalPrice: (route.total_charge?.value || 0) / 100, // Convert from cents
                    currency: route.total_charge?.unit === 'EU_cent' ? 'EUR' : 'USD',
                    validUntil: route.valid_until || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                    legs: route.legs?.map((leg: any) => ({
                        type: leg.type,
                        carrier: leg.carrier?.name || 'TBD',
                        origin: leg.origin_airport || quoteRequest.originAirport,
                        destination: leg.destination_airport || quoteRequest.destinationAirport,
                        departureDate: leg.scheduled_pickup_date,
                        arrivalDate: leg.scheduled_delivery_date,
                    })),
                    charges: route.line_item_charges?.map((charge: any) => ({
                        description: charge.description,
                        amount: (charge.charge?.value || 0) / 100,
                    })),
                }));

                setQuotes(transformedQuotes);
                toast.success(`Found ${transformedQuotes.length} air freight quotes`);
            } else {
                // Generate demo quotes for demonstration
                const demoQuotes: AirQuote[] = [
                    {
                        id: 'demo-1',
                        carrier: 'Air France Cargo',
                        carrierCode: 'AFR',
                        service: 'Express',
                        origin: quoteRequest.originAirport,
                        destination: quoteRequest.destinationAirport,
                        transitDays: 2,
                        totalPrice: 2450.00,
                        currency: 'USD',
                        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                        legs: [
                            { type: 'air', carrier: 'Air France', origin: quoteRequest.originAirport, destination: quoteRequest.destinationAirport }
                        ],
                        charges: [
                            { description: 'Air Freight', amount: 2100.00 },
                            { description: 'Fuel Surcharge', amount: 250.00 },
                            { description: 'Security Fee', amount: 100.00 },
                        ]
                    },
                    {
                        id: 'demo-2',
                        carrier: 'Lufthansa Cargo',
                        carrierCode: 'LHA',
                        service: 'Standard',
                        origin: quoteRequest.originAirport,
                        destination: quoteRequest.destinationAirport,
                        transitDays: 3,
                        totalPrice: 1890.00,
                        currency: 'USD',
                        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                        legs: [
                            { type: 'air', carrier: 'Lufthansa Cargo', origin: quoteRequest.originAirport, destination: 'FRA' },
                            { type: 'air', carrier: 'Lufthansa Cargo', origin: 'FRA', destination: quoteRequest.destinationAirport }
                        ],
                        charges: [
                            { description: 'Air Freight', amount: 1600.00 },
                            { description: 'Fuel Surcharge', amount: 190.00 },
                            { description: 'Security Fee', amount: 100.00 },
                        ]
                    },
                    {
                        id: 'demo-3',
                        carrier: 'Emirates SkyCargo',
                        carrierCode: 'UAE',
                        service: 'Economy',
                        origin: quoteRequest.originAirport,
                        destination: quoteRequest.destinationAirport,
                        transitDays: 4,
                        totalPrice: 1650.00,
                        currency: 'USD',
                        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                        legs: [
                            { type: 'air', carrier: 'Emirates', origin: quoteRequest.originAirport, destination: 'DXB' },
                            { type: 'air', carrier: 'Emirates', origin: 'DXB', destination: quoteRequest.destinationAirport }
                        ],
                        charges: [
                            { description: 'Air Freight', amount: 1400.00 },
                            { description: 'Fuel Surcharge', amount: 150.00 },
                            { description: 'Handling Fee', amount: 100.00 },
                        ]
                    },
                ];
                setQuotes(demoQuotes);
                toast.info('Showing demo quotes - ExFreight API pending activation');
            }
        } catch (err: any) {
            console.error('Air quote error:', err);
            toast.error(err.message || 'Failed to get air freight quotes');
        } finally {
            setIsLoading(false);
        }
    };

    const handleBookQuote = async (quote: AirQuote) => {
        toast.success(`Booking initiated for ${quote.carrier} - ${quote.service}`);
        setSelectedQuote(quote);
        // In production, this would call the booking API
    };

    const handleTrack = async () => {
        if (!trackingNumber) {
            toast.error('Please enter a tracking number');
            return;
        }

        setIsLoading(true);
        try {
            // In production, call tracking API
            // For now, show demo tracking
            setTrackingResult({
                awb: trackingNumber,
                status: 'In Transit',
                carrier: 'Air France Cargo',
                origin: 'JFK',
                destination: 'CDG',
                events: [
                    { date: '2024-12-16 14:30', location: 'JFK', status: 'Departed', description: 'Shipment departed from origin' },
                    { date: '2024-12-16 08:00', location: 'JFK', status: 'Loaded', description: 'Loaded onto aircraft' },
                    { date: '2024-12-15 22:00', location: 'JFK', status: 'Received', description: 'Shipment received at origin terminal' },
                ],
            });
            toast.success('Tracking information retrieved');
        } catch (err: any) {
            toast.error('Failed to get tracking information');
        } finally {
            setIsLoading(false);
        }
    };

    const formatCurrency = (amount: number, currency: string = 'USD') => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
        }).format(amount);
    };

    const inputStyle = {
        width: '100%',
        padding: '10px 12px',
        fontSize: '14px',
        border: '1px solid #E5E7EB',
        borderRadius: '8px',
        outline: 'none',
    };

    const labelStyle = {
        display: 'block',
        fontSize: '12px',
        fontWeight: 600,
        color: '#374151',
        marginBottom: '6px',
    };

    return (
        <div style={{ padding: '24px', backgroundColor: '#F9FAFB', minHeight: '100vh' }}>
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Plane style={{ width: 28, height: 28, color: '#0369a1' }} />
                    Air Freight
                </h1>
                <p style={{ fontSize: '14px', color: '#6B7280', margin: '4px 0 0 40px' }}>
                    Get quotes, book shipments, and track air cargo
                </p>
            </div>

            {/* Tabs */}
            <div style={{
                display: 'flex',
                gap: '8px',
                marginBottom: '20px',
                borderBottom: '1px solid #E5E7EB',
                paddingBottom: '12px'
            }}>
                {[
                    { id: 'quote', label: 'Get Quotes', icon: DollarSign },
                    { id: 'shipments', label: 'Shipments', icon: Package },
                    { id: 'tracking', label: 'Track', icon: Search },
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '10px 20px',
                            fontSize: '14px',
                            fontWeight: 600,
                            color: activeTab === tab.id ? '#003366' : '#6B7280',
                            backgroundColor: activeTab === tab.id ? '#E0F2FE' : 'transparent',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                        }}
                    >
                        <tab.icon style={{ width: 16, height: 16 }} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Quote Tab */}
            {activeTab === 'quote' && (
                <div style={{ display: 'flex', gap: '24px' }}>
                    {/* Quote Form */}
                    <div style={{
                        flex: '0 0 400px',
                        backgroundColor: '#ffffff',
                        borderRadius: '12px',
                        border: '1px solid #E5E7EB',
                        padding: '20px',
                    }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Plane style={{ width: 20, height: 20, color: '#0369a1' }} />
                            Air Freight Quote
                        </h3>

                        {/* Origin */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>
                                <MapPin style={{ width: 12, height: 12, display: 'inline', marginRight: '4px', color: '#16A34A' }} />
                                Origin Airport
                            </label>
                            <select
                                value={quoteRequest.originAirport}
                                onChange={(e) => {
                                    const airport = AIRPORTS.find(a => a.code === e.target.value);
                                    setQuoteRequest({
                                        ...quoteRequest,
                                        originAirport: e.target.value,
                                        originCountry: airport?.country || 'US'
                                    });
                                }}
                                style={inputStyle}
                            >
                                <option value="">Select Airport</option>
                                {AIRPORTS.map((a) => (
                                    <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Destination */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>
                                <MapPin style={{ width: 12, height: 12, display: 'inline', marginRight: '4px', color: '#DC2626' }} />
                                Destination Airport
                            </label>
                            <select
                                value={quoteRequest.destinationAirport}
                                onChange={(e) => {
                                    const airport = AIRPORTS.find(a => a.code === e.target.value);
                                    setQuoteRequest({
                                        ...quoteRequest,
                                        destinationAirport: e.target.value,
                                        destinationCountry: airport?.country || ''
                                    });
                                }}
                                style={inputStyle}
                            >
                                <option value="">Select Airport</option>
                                {AIRPORTS.map((a) => (
                                    <option key={a.code} value={a.code}>{a.code} - {a.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Ship Date */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>
                                <Calendar style={{ width: 12, height: 12, display: 'inline', marginRight: '4px' }} />
                                Ship Date
                            </label>
                            <input
                                type="date"
                                value={quoteRequest.shipDate}
                                onChange={(e) => setQuoteRequest({ ...quoteRequest, shipDate: e.target.value })}
                                style={inputStyle}
                            />
                        </div>

                        {/* Weight & Pieces */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                            <div>
                                <label style={labelStyle}>
                                    <Weight style={{ width: 12, height: 12, display: 'inline', marginRight: '4px' }} />
                                    Weight
                                </label>
                                <div style={{ display: 'flex', gap: '4px' }}>
                                    <input
                                        type="number"
                                        value={quoteRequest.weight}
                                        onChange={(e) => setQuoteRequest({ ...quoteRequest, weight: parseFloat(e.target.value) || 0 })}
                                        style={{ ...inputStyle, flex: 1 }}
                                    />
                                    <select
                                        value={quoteRequest.weightUnit}
                                        onChange={(e) => setQuoteRequest({ ...quoteRequest, weightUnit: e.target.value as any })}
                                        style={{ ...inputStyle, width: '60px' }}
                                    >
                                        <option value="kg">kg</option>
                                        <option value="lb">lb</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label style={labelStyle}>
                                    <Boxes style={{ width: 12, height: 12, display: 'inline', marginRight: '4px' }} />
                                    Pieces
                                </label>
                                <input
                                    type="number"
                                    value={quoteRequest.pieces}
                                    onChange={(e) => setQuoteRequest({ ...quoteRequest, pieces: parseInt(e.target.value) || 1 })}
                                    style={inputStyle}
                                />
                            </div>
                        </div>

                        {/* Dimensions */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>
                                <Ruler style={{ width: 12, height: 12, display: 'inline', marginRight: '4px' }} />
                                Dimensions (L x W x H)
                            </label>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <input
                                    type="number"
                                    value={quoteRequest.length}
                                    onChange={(e) => setQuoteRequest({ ...quoteRequest, length: parseFloat(e.target.value) || 0 })}
                                    placeholder="L"
                                    style={{ ...inputStyle, width: '70px' }}
                                />
                                <span style={{ color: '#9CA3AF' }}>x</span>
                                <input
                                    type="number"
                                    value={quoteRequest.width}
                                    onChange={(e) => setQuoteRequest({ ...quoteRequest, width: parseFloat(e.target.value) || 0 })}
                                    placeholder="W"
                                    style={{ ...inputStyle, width: '70px' }}
                                />
                                <span style={{ color: '#9CA3AF' }}>x</span>
                                <input
                                    type="number"
                                    value={quoteRequest.height}
                                    onChange={(e) => setQuoteRequest({ ...quoteRequest, height: parseFloat(e.target.value) || 0 })}
                                    placeholder="H"
                                    style={{ ...inputStyle, width: '70px' }}
                                />
                                <select
                                    value={quoteRequest.dimUnit}
                                    onChange={(e) => setQuoteRequest({ ...quoteRequest, dimUnit: e.target.value as any })}
                                    style={{ ...inputStyle, width: '60px' }}
                                >
                                    <option value="cm">cm</option>
                                    <option value="in">in</option>
                                </select>
                            </div>
                        </div>

                        {/* Commodity */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>Commodity Description</label>
                            <input
                                type="text"
                                value={quoteRequest.commodity}
                                onChange={(e) => setQuoteRequest({ ...quoteRequest, commodity: e.target.value })}
                                placeholder="General Cargo"
                                style={inputStyle}
                            />
                        </div>

                        {/* Service Type */}
                        <div style={{ marginBottom: '16px' }}>
                            <label style={labelStyle}>Service Type</label>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {['express', 'standard', 'economy'].map((type) => (
                                    <button
                                        key={type}
                                        onClick={() => setQuoteRequest({ ...quoteRequest, serviceType: type as any })}
                                        style={{
                                            flex: 1,
                                            padding: '8px',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            color: quoteRequest.serviceType === type ? '#ffffff' : '#374151',
                                            backgroundColor: quoteRequest.serviceType === type ? '#003366' : '#F3F4F6',
                                            border: 'none',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                            textTransform: 'capitalize',
                                        }}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Hazmat */}
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={quoteRequest.isHazmat}
                                    onChange={(e) => setQuoteRequest({ ...quoteRequest, isHazmat: e.target.checked })}
                                />
                                <span style={{ fontSize: '13px', color: '#374151' }}>Hazardous Materials (DG)</span>
                            </label>
                        </div>

                        {/* Get Quote Button */}
                        <button
                            onClick={handleGetQuotes}
                            disabled={isLoading}
                            style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                padding: '14px',
                                fontSize: '14px',
                                fontWeight: 700,
                                color: '#ffffff',
                                backgroundColor: '#003366',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: isLoading ? 'not-allowed' : 'pointer',
                                opacity: isLoading ? 0.7 : 1,
                            }}
                        >
                            {isLoading ? (
                                <>
                                    <Loader2 style={{ width: 18, height: 18, animation: 'spin 1s linear infinite' }} />
                                    Getting Quotes...
                                </>
                            ) : (
                                <>
                                    <Search style={{ width: 18, height: 18 }} />
                                    Get Air Freight Quotes
                                </>
                            )}
                        </button>
                    </div>

                    {/* Quote Results */}
                    <div style={{ flex: 1 }}>
                        {quotes.length === 0 ? (
                            <div style={{
                                backgroundColor: '#ffffff',
                                borderRadius: '12px',
                                border: '1px solid #E5E7EB',
                                padding: '60px',
                                textAlign: 'center',
                            }}>
                                <Plane style={{ width: 48, height: 48, color: '#9CA3AF', margin: '0 auto 16px' }} />
                                <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
                                    No Quotes Yet
                                </h3>
                                <p style={{ fontSize: '14px', color: '#6B7280' }}>
                                    Fill in the shipment details and click "Get Air Freight Quotes"
                                </p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#111827' }}>
                                        {quotes.length} Quote{quotes.length !== 1 ? 's' : ''} Found
                                    </h3>
                                    <button
                                        onClick={handleGetQuotes}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            padding: '8px 12px',
                                            fontSize: '13px',
                                            fontWeight: 500,
                                            color: '#374151',
                                            backgroundColor: '#ffffff',
                                            border: '1px solid #E5E7EB',
                                            borderRadius: '6px',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <RefreshCw style={{ width: 14, height: 14 }} />
                                        Refresh
                                    </button>
                                </div>

                                {quotes.map((quote, idx) => (
                                    <div
                                        key={quote.id}
                                        style={{
                                            backgroundColor: '#ffffff',
                                            borderRadius: '12px',
                                            border: idx === 0 ? '2px solid #22C55E' : '1px solid #E5E7EB',
                                            padding: '20px',
                                            position: 'relative',
                                        }}
                                    >
                                        {idx === 0 && (
                                            <div style={{
                                                position: 'absolute',
                                                top: '-10px',
                                                left: '16px',
                                                backgroundColor: '#22C55E',
                                                color: '#ffffff',
                                                padding: '2px 10px',
                                                borderRadius: '4px',
                                                fontSize: '11px',
                                                fontWeight: 700,
                                            }}>
                                                BEST PRICE
                                            </div>
                                        )}

                                        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                                    <div style={{
                                                        width: '44px',
                                                        height: '44px',
                                                        borderRadius: '8px',
                                                        backgroundColor: '#F0F9FF',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                    }}>
                                                        <Plane style={{ width: 24, height: 24, color: '#0369A1' }} />
                                                    </div>
                                                    <div>
                                                        <div style={{ fontSize: '16px', fontWeight: 700, color: '#111827' }}>
                                                            {quote.carrier}
                                                        </div>
                                                        <div style={{ fontSize: '12px', color: '#6B7280' }}>
                                                            {quote.carrierCode} | {quote.service}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Route */}
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>{quote.origin}</span>
                                                    <ArrowRight style={{ width: 16, height: 16, color: '#9CA3AF' }} />
                                                    {quote.legs && quote.legs.length > 1 && (
                                                        <>
                                                            <span style={{ fontSize: '12px', color: '#6B7280' }}>
                                                                via {quote.legs.slice(0, -1).map(l => l.destination).join(', ')}
                                                            </span>
                                                            <ArrowRight style={{ width: 16, height: 16, color: '#9CA3AF' }} />
                                                        </>
                                                    )}
                                                    <span style={{ fontSize: '14px', fontWeight: 600, color: '#111827' }}>{quote.destination}</span>
                                                </div>

                                                {/* Transit & Charges */}
                                                <div style={{ display: 'flex', gap: '20px', fontSize: '13px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6B7280' }}>
                                                        <Clock style={{ width: 14, height: 14 }} />
                                                        <span>{quote.transitDays} day{quote.transitDays !== 1 ? 's' : ''}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6B7280' }}>
                                                        <Calendar style={{ width: 14, height: 14 }} />
                                                        <span>Valid until {new Date(quote.validUntil).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Price & Book */}
                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontSize: '24px', fontWeight: 800, color: '#003366', marginBottom: '4px' }}>
                                                    {formatCurrency(quote.totalPrice, quote.currency)}
                                                </div>
                                                <div style={{ fontSize: '11px', color: '#6B7280', marginBottom: '12px' }}>
                                                    All-in rate
                                                </div>
                                                <button
                                                    onClick={() => handleBookQuote(quote)}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        padding: '10px 20px',
                                                        fontSize: '13px',
                                                        fontWeight: 700,
                                                        color: '#ffffff',
                                                        backgroundColor: '#22C55E',
                                                        border: 'none',
                                                        borderRadius: '6px',
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    <Send style={{ width: 14, height: 14 }} />
                                                    Book Now
                                                </button>
                                            </div>
                                        </div>

                                        {/* Charge Breakdown */}
                                        {quote.charges && quote.charges.length > 0 && (
                                            <div style={{
                                                marginTop: '16px',
                                                paddingTop: '16px',
                                                borderTop: '1px solid #E5E7EB',
                                            }}>
                                                <div style={{ fontSize: '12px', fontWeight: 600, color: '#6B7280', marginBottom: '8px' }}>
                                                    Charge Breakdown
                                                </div>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                                                    {quote.charges.map((charge, i) => (
                                                        <div key={i} style={{ fontSize: '12px' }}>
                                                            <span style={{ color: '#6B7280' }}>{charge.description}:</span>{' '}
                                                            <span style={{ fontWeight: 600, color: '#111827' }}>
                                                                {formatCurrency(charge.amount, quote.currency)}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Shipments Tab */}
            {activeTab === 'shipments' && (
                <div style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #E5E7EB',
                    padding: '60px',
                    textAlign: 'center',
                }}>
                    <Package style={{ width: 48, height: 48, color: '#9CA3AF', margin: '0 auto 16px' }} />
                    <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#374151', marginBottom: '8px' }}>
                        Air Shipments
                    </h3>
                    <p style={{ fontSize: '14px', color: '#6B7280', marginBottom: '20px' }}>
                        Your booked air freight shipments will appear here
                    </p>
                    <button
                        onClick={() => setActiveTab('quote')}
                        style={{
                            padding: '10px 20px',
                            fontSize: '14px',
                            fontWeight: 600,
                            color: '#ffffff',
                            backgroundColor: '#003366',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                        }}
                    >
                        Get a Quote
                    </button>
                </div>
            )}

            {/* Tracking Tab */}
            {activeTab === 'tracking' && (
                <div style={{ maxWidth: '600px' }}>
                    <div style={{
                        backgroundColor: '#ffffff',
                        borderRadius: '12px',
                        border: '1px solid #E5E7EB',
                        padding: '24px',
                        marginBottom: '20px',
                    }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#111827', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Search style={{ width: 20, height: 20 }} />
                            Track Air Shipment
                        </h3>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <input
                                type="text"
                                value={trackingNumber}
                                onChange={(e) => setTrackingNumber(e.target.value)}
                                placeholder="Enter AWB or tracking number"
                                style={{ ...inputStyle, flex: 1 }}
                            />
                            <button
                                onClick={handleTrack}
                                disabled={isLoading}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '10px 20px',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    color: '#ffffff',
                                    backgroundColor: '#003366',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                }}
                            >
                                {isLoading ? <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} /> : <Search style={{ width: 16, height: 16 }} />}
                                Track
                            </button>
                        </div>
                    </div>

                    {/* Tracking Results */}
                    {trackingResult && (
                        <div style={{
                            backgroundColor: '#ffffff',
                            borderRadius: '12px',
                            border: '1px solid #E5E7EB',
                            overflow: 'hidden',
                        }}>
                            {/* Header */}
                            <div style={{
                                padding: '20px',
                                backgroundColor: '#003366',
                                color: '#ffffff',
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div>
                                        <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: '4px' }}>AWB Number</div>
                                        <div style={{ fontSize: '20px', fontWeight: 700 }}>{trackingResult.awb}</div>
                                    </div>
                                    <div style={{
                                        padding: '6px 12px',
                                        backgroundColor: trackingResult.status === 'Delivered' ? '#22C55E' : '#F59E0B',
                                        borderRadius: '6px',
                                        fontSize: '13px',
                                        fontWeight: 700,
                                    }}>
                                        {trackingResult.status}
                                    </div>
                                </div>
                                <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Globe style={{ width: 14, height: 14 }} />
                                        {trackingResult.origin} → {trackingResult.destination}
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Plane style={{ width: 14, height: 14 }} />
                                        {trackingResult.carrier}
                                    </div>
                                </div>
                            </div>

                            {/* Events */}
                            <div style={{ padding: '20px' }}>
                                <div style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '16px' }}>
                                    Shipment Events
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {trackingResult.events.map((event: any, idx: number) => (
                                        <div key={idx} style={{ display: 'flex', gap: '12px' }}>
                                            <div style={{
                                                width: '32px',
                                                height: '32px',
                                                borderRadius: '50%',
                                                backgroundColor: idx === 0 ? '#22C55E' : '#E5E7EB',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                flexShrink: 0,
                                            }}>
                                                <CheckCircle style={{ width: 16, height: 16, color: idx === 0 ? '#ffffff' : '#6B7280' }} />
                                            </div>
                                            <div>
                                                <div style={{ fontSize: '13px', fontWeight: 600, color: '#111827' }}>
                                                    {event.status}
                                                </div>
                                                <div style={{ fontSize: '12px', color: '#6B7280' }}>
                                                    {event.description}
                                                </div>
                                                <div style={{ fontSize: '11px', color: '#9CA3AF', marginTop: '4px' }}>
                                                    {event.date} | {event.location}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
}
