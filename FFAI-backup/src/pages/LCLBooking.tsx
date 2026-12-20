import { useState } from 'react';
import { STGLocationInput } from '@/components/common/STGLocationInput';
import type { STGLocation } from '@/hooks/useSTGLocations';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import {
    Ship,
    MapPin,
    Package,
    Calendar,
    User,
    FileText,
    Loader2,
    Building2,
    Phone,
    Mail,
    Truck,
    Clock,
    CheckCircle
} from 'lucide-react';

interface BookingForm {
    // CFS Location
    cfsLocationCode: string;
    cfsLocation: STGLocation | null;

    // Shipper Info
    shipperCompany: string;
    shipperContact: string;
    shipperAddress: string;
    shipperCity: string;
    shipperState: string;
    shipperZip: string;
    shipperPhone: string;
    shipperEmail: string;

    // Consignee Info
    consigneeCompany: string;
    consigneeContact: string;
    consigneeAddress: string;
    consigneeCity: string;
    consigneeState: string;
    consigneeZip: string;
    consigneePhone: string;
    consigneeEmail: string;

    // Cargo
    containerNumber: string;
    hblNumber: string;
    mblNumber: string;
    pieces: number;
    weight: number;
    volume: number;
    description: string;

    // Dates
    pickupDate: string;
    deliveryDate: string;

    // Reference
    customerPO: string;
    fileNumber: string;
    notes: string;
}

export default function LCLBooking() {
    const [form, setForm] = useState<BookingForm>({
        cfsLocationCode: '',
        cfsLocation: null,
        shipperCompany: '',
        shipperContact: '',
        shipperAddress: '',
        shipperCity: '',
        shipperState: '',
        shipperZip: '',
        shipperPhone: '',
        shipperEmail: '',
        consigneeCompany: '',
        consigneeContact: '',
        consigneeAddress: '',
        consigneeCity: '',
        consigneeState: '',
        consigneeZip: '',
        consigneePhone: '',
        consigneeEmail: '',
        containerNumber: '',
        hblNumber: '',
        mblNumber: '',
        pieces: 1,
        weight: 0,
        volume: 0,
        description: '',
        pickupDate: '',
        deliveryDate: '',
        customerPO: '',
        fileNumber: '',
        notes: ''
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [step, setStep] = useState(1);

    // Handle STG location selection - auto-populate consignee fields
    const handleLocationSelect = (location: STGLocation) => {
        setForm(prev => ({
            ...prev,
            cfsLocation: location,
            // Auto-populate consignee with CFS location data
            consigneeCompany: location.name || `STG ${location.code}`,
            consigneeAddress: location.address || '',
            consigneeCity: location.city || location.destination || '',
            consigneeState: location.state || '',
            consigneeZip: location.zip_code || '',
            consigneePhone: location.telephone || '',
            consigneeEmail: location.email || ''
        }));
        toast.success(`Loaded ${location.code} - ${location.destination}`);
    };

    const handleInputChange = (field: keyof BookingForm, value: string | number | STGLocation | null) => {
        setForm(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        if (!form.cfsLocationCode) {
            toast.error('Please select a CFS location');
            return;
        }
        if (!form.containerNumber && !form.hblNumber) {
            toast.error('Please enter Container Number or HBL Number');
            return;
        }

        setIsSubmitting(true);
        try {
            // Create shipment record
            const { error } = await supabase
                .from('shipment')
                .insert({
                    shipment_type: 'LCL',
                    carrier_name: form.cfsLocation?.name || `STG ${form.cfsLocationCode}`,
                    carrier_scac: form.cfsLocationCode,
                    status: 'Booked',
                    origin_address: {
                        company: form.shipperCompany,
                        contact: form.shipperContact,
                        street: form.shipperAddress,
                        city: form.shipperCity,
                        state: form.shipperState,
                        zip: form.shipperZip,
                        phone: form.shipperPhone,
                        email: form.shipperEmail
                    },
                    destination_address: {
                        company: form.consigneeCompany,
                        contact: form.consigneeContact,
                        street: form.consigneeAddress,
                        city: form.consigneeCity,
                        state: form.consigneeState,
                        zip: form.consigneeZip,
                        phone: form.consigneePhone,
                        email: form.consigneeEmail
                    },
                    pickup_date: form.pickupDate || null,
                    delivery_date: form.deliveryDate || null,
                    metadata: {
                        container_number: form.containerNumber,
                        hbl_number: form.hblNumber,
                        mbl_number: form.mblNumber,
                        total_pieces: form.pieces,
                        total_weight: form.weight,
                        total_volume: form.volume,
                        description: form.description,
                        customer_po: form.customerPO,
                        file_number: form.fileNumber,
                        notes: form.notes,
                        cfs_location: form.cfsLocationCode,
                        free_time_days: form.cfsLocation?.free_time_days,
                        free_time_type: form.cfsLocation?.free_time_type
                    }
                })
                .select()
                .single();

            if (error) throw error;

            toast.success('LCL Booking created successfully!');
            // Reset form or navigate
            setStep(4); // Success step

        } catch (err) {
            console.error('Booking error:', err);
            toast.error('Failed to create booking');
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputStyle: React.CSSProperties = {
        width: '100%',
        height: '42px',
        padding: '0 12px',
        border: '1px solid #E5E7EB',
        borderRadius: '8px',
        fontSize: '14px',
        outline: 'none'
    };

    const labelStyle: React.CSSProperties = {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '12px',
        fontWeight: 500,
        color: '#6B7280',
        marginBottom: '6px'
    };

    const sectionStyle: React.CSSProperties = {
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #E5E7EB',
        padding: '20px',
        marginBottom: '20px'
    };

    return (
        <div style={{ padding: '24px', backgroundColor: '#F9FAFB', minHeight: '100vh' }}>
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Ship style={{ width: 28, height: 28, color: '#003366' }} />
                    LCL Booking
                </h1>
                <p style={{ fontSize: '14px', color: '#6B7280', margin: '4px 0 0 40px' }}>
                    Book LCL shipments with STG CFS locations
                </p>
            </div>

            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                {/* Progress Steps */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    marginBottom: '24px'
                }}>
                    {[
                        { num: 1, label: 'CFS Location' },
                        { num: 2, label: 'Parties' },
                        { num: 3, label: 'Cargo & Dates' },
                        { num: 4, label: 'Confirm' }
                    ].map((s, idx) => (
                        <div key={s.num} style={{ display: 'flex', alignItems: 'center' }}>
                            <button
                                onClick={() => s.num < 4 && setStep(s.num)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '8px 16px',
                                    backgroundColor: step === s.num ? '#003366' : step > s.num ? '#22C55E' : '#F3F4F6',
                                    color: step >= s.num ? '#ffffff' : '#6B7280',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    cursor: s.num < 4 ? 'pointer' : 'default'
                                }}
                            >
                                {step > s.num ? (
                                    <CheckCircle style={{ width: 16, height: 16 }} />
                                ) : (
                                    <span style={{
                                        width: '20px',
                                        height: '20px',
                                        borderRadius: '50%',
                                        backgroundColor: step === s.num ? '#ffffff' : 'transparent',
                                        color: step === s.num ? '#003366' : 'inherit',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '12px',
                                        fontWeight: 700
                                    }}>
                                        {s.num}
                                    </span>
                                )}
                                {s.label}
                            </button>
                            {idx < 3 && (
                                <div style={{
                                    width: '40px',
                                    height: '2px',
                                    backgroundColor: step > s.num ? '#22C55E' : '#E5E7EB',
                                    margin: '0 8px'
                                }} />
                            )}
                        </div>
                    ))}
                </div>

                {/* Step 1: CFS Location */}
                {step === 1 && (
                    <div style={sectionStyle}>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            marginBottom: '20px'
                        }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                borderRadius: '12px',
                                background: 'linear-gradient(135deg, #003366 0%, #001a33 100%)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <Ship style={{ width: 24, height: 24, color: '#ffffff' }} />
                            </div>
                            <div>
                                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#111827' }}>
                                    Select CFS Location
                                </h2>
                                <p style={{ margin: 0, fontSize: '13px', color: '#6B7280' }}>
                                    Type STG code to auto-populate destination details
                                </p>
                            </div>
                        </div>

                        <STGLocationInput
                            value={form.cfsLocationCode}
                            onChange={(value, location) => {
                                handleInputChange('cfsLocationCode', value);
                                if (location) {
                                    handleLocationSelect(location);
                                }
                            }}
                            onLocationSelect={handleLocationSelect}
                            label="STG CFS Location Code"
                            placeholder="Type code (LAX, NYC, STGL...)"
                        />

                        <div style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            marginTop: '24px'
                        }}>
                            <button
                                onClick={() => setStep(2)}
                                disabled={!form.cfsLocationCode}
                                style={{
                                    padding: '12px 32px',
                                    backgroundColor: form.cfsLocationCode ? '#003366' : '#E5E7EB',
                                    color: form.cfsLocationCode ? '#ffffff' : '#9CA3AF',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: form.cfsLocationCode ? 'pointer' : 'not-allowed'
                                }}
                            >
                                Continue →
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Shipper & Consignee */}
                {step === 2 && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        {/* Shipper */}
                        <div style={sectionStyle}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                marginBottom: '16px',
                                paddingBottom: '12px',
                                borderBottom: '1px solid #E5E7EB'
                            }}>
                                <Building2 style={{ width: 20, height: 20, color: '#22C55E' }} />
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>Shipper (Origin)</h3>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div>
                                    <label style={labelStyle}><Building2 size={14} /> Company</label>
                                    <input
                                        type="text"
                                        value={form.shipperCompany}
                                        onChange={(e) => handleInputChange('shipperCompany', e.target.value)}
                                        style={inputStyle}
                                        placeholder="Company Name"
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}><User size={14} /> Contact</label>
                                    <input
                                        type="text"
                                        value={form.shipperContact}
                                        onChange={(e) => handleInputChange('shipperContact', e.target.value)}
                                        style={inputStyle}
                                        placeholder="Contact Name"
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}><MapPin size={14} /> Address</label>
                                    <input
                                        type="text"
                                        value={form.shipperAddress}
                                        onChange={(e) => handleInputChange('shipperAddress', e.target.value)}
                                        style={inputStyle}
                                        placeholder="Street Address"
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '8px' }}>
                                    <input
                                        type="text"
                                        value={form.shipperCity}
                                        onChange={(e) => handleInputChange('shipperCity', e.target.value)}
                                        style={inputStyle}
                                        placeholder="City"
                                    />
                                    <input
                                        type="text"
                                        value={form.shipperState}
                                        onChange={(e) => handleInputChange('shipperState', e.target.value.toUpperCase())}
                                        style={inputStyle}
                                        placeholder="State"
                                        maxLength={2}
                                    />
                                    <input
                                        type="text"
                                        value={form.shipperZip}
                                        onChange={(e) => handleInputChange('shipperZip', e.target.value)}
                                        style={inputStyle}
                                        placeholder="ZIP"
                                        maxLength={10}
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    <div>
                                        <label style={labelStyle}><Phone size={14} /> Phone</label>
                                        <input
                                            type="tel"
                                            value={form.shipperPhone}
                                            onChange={(e) => handleInputChange('shipperPhone', e.target.value)}
                                            style={inputStyle}
                                            placeholder="Phone"
                                        />
                                    </div>
                                    <div>
                                        <label style={labelStyle}><Mail size={14} /> Email</label>
                                        <input
                                            type="email"
                                            value={form.shipperEmail}
                                            onChange={(e) => handleInputChange('shipperEmail', e.target.value)}
                                            style={inputStyle}
                                            placeholder="Email"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Consignee */}
                        <div style={sectionStyle}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                marginBottom: '16px',
                                paddingBottom: '12px',
                                borderBottom: '1px solid #E5E7EB'
                            }}>
                                <Building2 style={{ width: 20, height: 20, color: '#EF4444' }} />
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>Consignee (CFS Destination)</h3>
                                {form.cfsLocation && (
                                    <span style={{
                                        marginLeft: 'auto',
                                        padding: '4px 10px',
                                        backgroundColor: '#DCFCE7',
                                        color: '#166534',
                                        borderRadius: '6px',
                                        fontSize: '11px',
                                        fontWeight: 600
                                    }}>
                                        Auto-filled from {form.cfsLocationCode}
                                    </span>
                                )}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <div>
                                    <label style={labelStyle}><Building2 size={14} /> Company</label>
                                    <input
                                        type="text"
                                        value={form.consigneeCompany}
                                        onChange={(e) => handleInputChange('consigneeCompany', e.target.value)}
                                        style={{
                                            ...inputStyle,
                                            backgroundColor: form.cfsLocation ? '#F0FDF4' : '#ffffff'
                                        }}
                                        placeholder="Company Name"
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}><User size={14} /> Contact</label>
                                    <input
                                        type="text"
                                        value={form.consigneeContact}
                                        onChange={(e) => handleInputChange('consigneeContact', e.target.value)}
                                        style={inputStyle}
                                        placeholder="Contact Name"
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}><MapPin size={14} /> Address</label>
                                    <input
                                        type="text"
                                        value={form.consigneeAddress}
                                        onChange={(e) => handleInputChange('consigneeAddress', e.target.value)}
                                        style={{
                                            ...inputStyle,
                                            backgroundColor: form.cfsLocation ? '#F0FDF4' : '#ffffff'
                                        }}
                                        placeholder="Street Address"
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '8px' }}>
                                    <input
                                        type="text"
                                        value={form.consigneeCity}
                                        onChange={(e) => handleInputChange('consigneeCity', e.target.value)}
                                        style={{
                                            ...inputStyle,
                                            backgroundColor: form.cfsLocation ? '#F0FDF4' : '#ffffff'
                                        }}
                                        placeholder="City"
                                    />
                                    <input
                                        type="text"
                                        value={form.consigneeState}
                                        onChange={(e) => handleInputChange('consigneeState', e.target.value.toUpperCase())}
                                        style={{
                                            ...inputStyle,
                                            backgroundColor: form.cfsLocation ? '#F0FDF4' : '#ffffff'
                                        }}
                                        placeholder="State"
                                        maxLength={2}
                                    />
                                    <input
                                        type="text"
                                        value={form.consigneeZip}
                                        onChange={(e) => handleInputChange('consigneeZip', e.target.value)}
                                        style={{
                                            ...inputStyle,
                                            backgroundColor: form.cfsLocation ? '#F0FDF4' : '#ffffff',
                                            fontFamily: 'monospace',
                                            fontWeight: 600
                                        }}
                                        placeholder="ZIP"
                                        maxLength={10}
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                    <div>
                                        <label style={labelStyle}><Phone size={14} /> Phone</label>
                                        <input
                                            type="tel"
                                            value={form.consigneePhone}
                                            onChange={(e) => handleInputChange('consigneePhone', e.target.value)}
                                            style={{
                                                ...inputStyle,
                                                backgroundColor: form.cfsLocation && form.consigneePhone ? '#F0FDF4' : '#ffffff'
                                            }}
                                            placeholder="Phone"
                                        />
                                    </div>
                                    <div>
                                        <label style={labelStyle}><Mail size={14} /> Email</label>
                                        <input
                                            type="email"
                                            value={form.consigneeEmail}
                                            onChange={(e) => handleInputChange('consigneeEmail', e.target.value)}
                                            style={{
                                                ...inputStyle,
                                                backgroundColor: form.cfsLocation && form.consigneeEmail ? '#F0FDF4' : '#ffffff'
                                            }}
                                            placeholder="Email"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Navigation */}
                        <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between' }}>
                            <button
                                onClick={() => setStep(1)}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#ffffff',
                                    color: '#374151',
                                    border: '1px solid #E5E7EB',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    cursor: 'pointer'
                                }}
                            >
                                ← Back
                            </button>
                            <button
                                onClick={() => setStep(3)}
                                style={{
                                    padding: '12px 32px',
                                    backgroundColor: '#003366',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                Continue →
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 3: Cargo & Dates */}
                {step === 3 && (
                    <div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            {/* Cargo Details */}
                            <div style={sectionStyle}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    marginBottom: '16px',
                                    paddingBottom: '12px',
                                    borderBottom: '1px solid #E5E7EB'
                                }}>
                                    <Package style={{ width: 20, height: 20, color: '#003366' }} />
                                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>Cargo Details</h3>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <div>
                                        <label style={labelStyle}><Truck size={14} /> Container Number</label>
                                        <input
                                            type="text"
                                            value={form.containerNumber}
                                            onChange={(e) => handleInputChange('containerNumber', e.target.value.toUpperCase())}
                                            style={{ ...inputStyle, fontFamily: 'monospace', fontWeight: 600 }}
                                            placeholder="e.g., MSCU1234567"
                                        />
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                        <div>
                                            <label style={labelStyle}><FileText size={14} /> HBL Number</label>
                                            <input
                                                type="text"
                                                value={form.hblNumber}
                                                onChange={(e) => handleInputChange('hblNumber', e.target.value.toUpperCase())}
                                                style={{ ...inputStyle, fontFamily: 'monospace' }}
                                                placeholder="House B/L"
                                            />
                                        </div>
                                        <div>
                                            <label style={labelStyle}><FileText size={14} /> MBL Number</label>
                                            <input
                                                type="text"
                                                value={form.mblNumber}
                                                onChange={(e) => handleInputChange('mblNumber', e.target.value.toUpperCase())}
                                                style={{ ...inputStyle, fontFamily: 'monospace' }}
                                                placeholder="Master B/L"
                                            />
                                        </div>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                                        <div>
                                            <label style={labelStyle}>Pieces</label>
                                            <input
                                                type="number"
                                                value={form.pieces}
                                                onChange={(e) => handleInputChange('pieces', parseInt(e.target.value) || 0)}
                                                style={inputStyle}
                                                min={1}
                                            />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>Weight (lbs)</label>
                                            <input
                                                type="number"
                                                value={form.weight}
                                                onChange={(e) => handleInputChange('weight', parseFloat(e.target.value) || 0)}
                                                style={inputStyle}
                                            />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>Volume (CBM)</label>
                                            <input
                                                type="number"
                                                value={form.volume}
                                                onChange={(e) => handleInputChange('volume', parseFloat(e.target.value) || 0)}
                                                style={inputStyle}
                                                step="0.01"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Description</label>
                                        <input
                                            type="text"
                                            value={form.description}
                                            onChange={(e) => handleInputChange('description', e.target.value)}
                                            style={inputStyle}
                                            placeholder="Cargo description"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Dates & References */}
                            <div style={sectionStyle}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    marginBottom: '16px',
                                    paddingBottom: '12px',
                                    borderBottom: '1px solid #E5E7EB'
                                }}>
                                    <Calendar style={{ width: 20, height: 20, color: '#003366' }} />
                                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>Dates & Reference</h3>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                        <div>
                                            <label style={labelStyle}><Calendar size={14} /> Pickup Date</label>
                                            <input
                                                type="date"
                                                value={form.pickupDate}
                                                onChange={(e) => handleInputChange('pickupDate', e.target.value)}
                                                style={inputStyle}
                                            />
                                        </div>
                                        <div>
                                            <label style={labelStyle}><Calendar size={14} /> Delivery Date</label>
                                            <input
                                                type="date"
                                                value={form.deliveryDate}
                                                onChange={(e) => handleInputChange('deliveryDate', e.target.value)}
                                                style={inputStyle}
                                            />
                                        </div>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                                        <div>
                                            <label style={labelStyle}>Customer PO</label>
                                            <input
                                                type="text"
                                                value={form.customerPO}
                                                onChange={(e) => handleInputChange('customerPO', e.target.value)}
                                                style={inputStyle}
                                                placeholder="Purchase Order #"
                                            />
                                        </div>
                                        <div>
                                            <label style={labelStyle}>File Number</label>
                                            <input
                                                type="text"
                                                value={form.fileNumber}
                                                onChange={(e) => handleInputChange('fileNumber', e.target.value)}
                                                style={inputStyle}
                                                placeholder="Internal File #"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Notes</label>
                                        <textarea
                                            value={form.notes}
                                            onChange={(e) => handleInputChange('notes', e.target.value)}
                                            style={{
                                                ...inputStyle,
                                                height: '80px',
                                                padding: '10px 12px',
                                                resize: 'vertical'
                                            }}
                                            placeholder="Special instructions..."
                                        />
                                    </div>

                                    {/* Free Time Info */}
                                    {form.cfsLocation && (
                                        <div style={{
                                            padding: '12px',
                                            backgroundColor: '#FEF3C7',
                                            borderRadius: '8px',
                                            border: '1px solid #FCD34D'
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <Clock style={{ width: 16, height: 16, color: '#D97706' }} />
                                                <span style={{ fontSize: '13px', fontWeight: 600, color: '#92400E' }}>
                                                    Free Time at {form.cfsLocationCode}: {form.cfsLocation.free_time_days} {form.cfsLocation.free_time_type === 'BUSINESS_DAYS' ? 'Business Days' : 'Calendar Days'}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Navigation */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                            <button
                                onClick={() => setStep(2)}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#ffffff',
                                    color: '#374151',
                                    border: '1px solid #E5E7EB',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    cursor: 'pointer'
                                }}
                            >
                                ← Back
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={isSubmitting}
                                style={{
                                    padding: '12px 32px',
                                    backgroundColor: '#22C55E',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: isSubmitting ? 'wait' : 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    opacity: isSubmitting ? 0.7 : 1
                                }}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} />
                                        Creating Booking...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle style={{ width: 16, height: 16 }} />
                                        Create LCL Booking
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 4: Success */}
                {step === 4 && (
                    <div style={{
                        ...sectionStyle,
                        textAlign: 'center',
                        padding: '60px 40px'
                    }}>
                        <div style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '50%',
                            backgroundColor: '#DCFCE7',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 20px'
                        }}>
                            <CheckCircle style={{ width: 40, height: 40, color: '#22C55E' }} />
                        </div>
                        <h2 style={{ margin: '0 0 8px', fontSize: '24px', fontWeight: 700, color: '#166534' }}>
                            Booking Created Successfully!
                        </h2>
                        <p style={{ margin: '0 0 24px', color: '#6B7280' }}>
                            Your LCL booking to {form.cfsLocation?.destination || form.cfsLocationCode} has been created.
                        </p>

                        <div style={{
                            display: 'inline-flex',
                            gap: '12px'
                        }}>
                            <button
                                onClick={() => {
                                    setStep(1);
                                    setForm({
                                        cfsLocationCode: '',
                                        cfsLocation: null,
                                        shipperCompany: '',
                                        shipperContact: '',
                                        shipperAddress: '',
                                        shipperCity: '',
                                        shipperState: '',
                                        shipperZip: '',
                                        shipperPhone: '',
                                        shipperEmail: '',
                                        consigneeCompany: '',
                                        consigneeContact: '',
                                        consigneeAddress: '',
                                        consigneeCity: '',
                                        consigneeState: '',
                                        consigneeZip: '',
                                        consigneePhone: '',
                                        consigneeEmail: '',
                                        containerNumber: '',
                                        hblNumber: '',
                                        mblNumber: '',
                                        pieces: 1,
                                        weight: 0,
                                        volume: 0,
                                        description: '',
                                        pickupDate: '',
                                        deliveryDate: '',
                                        customerPO: '',
                                        fileNumber: '',
                                        notes: ''
                                    });
                                }}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#003366',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                Create Another Booking
                            </button>
                            <button
                                onClick={() => window.location.href = '/shipments'}
                                style={{
                                    padding: '12px 24px',
                                    backgroundColor: '#ffffff',
                                    color: '#374151',
                                    border: '1px solid #E5E7EB',
                                    borderRadius: '8px',
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    cursor: 'pointer'
                                }}
                            >
                                View Shipments
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
