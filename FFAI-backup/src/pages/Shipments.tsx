import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';
import {
    Truck,
    Search,
    Filter,
    Edit3,
    RefreshCw,
    Send,
    ChevronDown,
    Loader2,
    X,
    Save,
    MapPin,
    Building2,
    Phone,
    Mail,
    Package,
    DollarSign,
    Calendar,
    FileText
} from 'lucide-react';

interface AddressInfo {
    company?: string;
    contact?: string;
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
    phone?: string;
    email?: string;
}

interface ShipmentMetadata {
    linehaul_charge?: number;
    fuel_surcharge?: number;
    service_level?: string;
    transit_days?: number;
    total_weight?: number;
    total_pieces?: number;
    customer_po?: string;
    file_number?: string;
}

interface Shipment {
    id: number;
    shipment_id: string | null;
    tai_shipment_id: string | null;
    tai_pro_number: string | null;
    pro_number: string | null;
    carrier_scac: string | null;
    carrier_name: string | null;
    status: string | null;
    shipment_type: string | null;
    origin_address: AddressInfo | null;
    destination_address: AddressInfo | null;
    pickup_date: string | null;
    delivery_date: string | null;
    total_cost: number | null;
    currency: string | null;
    metadata: ShipmentMetadata | null;
    tracking_url: string | null;
    created_at: string;
}

// Shipment Edit Modal Component
function ShipmentEditModal({
    shipment,
    onClose,
    onSave,
}: {
    shipment: Shipment;
    onClose: () => void;
    onSave: () => void;
}) {
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        status: shipment.status || '',
        carrier_name: shipment.carrier_name || '',
        carrier_scac: shipment.carrier_scac || '',
        pro_number: shipment.pro_number || '',
        total_cost: shipment.total_cost || 0,
        pickup_date: shipment.pickup_date ? shipment.pickup_date.split('T')[0] : '',
        delivery_date: shipment.delivery_date ? shipment.delivery_date.split('T')[0] : '',
        tracking_url: shipment.tracking_url || '',
        // Origin
        origin_company: shipment.origin_address?.company || '',
        origin_contact: shipment.origin_address?.contact || '',
        origin_street: shipment.origin_address?.street || '',
        origin_city: shipment.origin_address?.city || '',
        origin_state: shipment.origin_address?.state || '',
        origin_zip: shipment.origin_address?.zip || '',
        origin_phone: shipment.origin_address?.phone || '',
        origin_email: shipment.origin_address?.email || '',
        // Destination
        dest_company: shipment.destination_address?.company || '',
        dest_contact: shipment.destination_address?.contact || '',
        dest_street: shipment.destination_address?.street || '',
        dest_city: shipment.destination_address?.city || '',
        dest_state: shipment.destination_address?.state || '',
        dest_zip: shipment.destination_address?.zip || '',
        dest_phone: shipment.destination_address?.phone || '',
        dest_email: shipment.destination_address?.email || '',
        // Metadata
        service_level: shipment.metadata?.service_level || '',
        transit_days: shipment.metadata?.transit_days || 0,
        total_weight: shipment.metadata?.total_weight || 0,
        total_pieces: shipment.metadata?.total_pieces || 0,
        file_number: shipment.metadata?.file_number || '',
        customer_po: shipment.metadata?.customer_po || '',
    });

    const handleSave = async () => {
        setSaving(true);
        try {
            const updateData = {
                status: formData.status || null,
                carrier_name: formData.carrier_name || null,
                carrier_scac: formData.carrier_scac || null,
                pro_number: formData.pro_number || null,
                total_cost: formData.total_cost || null,
                pickup_date: formData.pickup_date || null,
                delivery_date: formData.delivery_date || null,
                tracking_url: formData.tracking_url || null,
                origin_address: {
                    company: formData.origin_company || null,
                    contact: formData.origin_contact || null,
                    street: formData.origin_street || null,
                    city: formData.origin_city || null,
                    state: formData.origin_state || null,
                    zip: formData.origin_zip || null,
                    phone: formData.origin_phone || null,
                    email: formData.origin_email || null,
                },
                destination_address: {
                    company: formData.dest_company || null,
                    contact: formData.dest_contact || null,
                    street: formData.dest_street || null,
                    city: formData.dest_city || null,
                    state: formData.dest_state || null,
                    zip: formData.dest_zip || null,
                    phone: formData.dest_phone || null,
                    email: formData.dest_email || null,
                },
                metadata: {
                    ...shipment.metadata,
                    service_level: formData.service_level || null,
                    transit_days: formData.transit_days || null,
                    total_weight: formData.total_weight || null,
                    total_pieces: formData.total_pieces || null,
                    file_number: formData.file_number || null,
                    customer_po: formData.customer_po || null,
                },
            };

            const { error } = await supabase
                .from('shipment')
                .update(updateData)
                .eq('id', shipment.id);

            if (error) throw error;

            toast.success('Shipment updated successfully');
            onSave();
            onClose();
        } catch (err) {
            console.error('Error updating shipment:', err);
            toast.error('Failed to update shipment');
        } finally {
            setSaving(false);
        }
    };

    const inputStyle = {
        width: '100%',
        padding: '8px 12px',
        fontSize: '13px',
        border: '1px solid #E5E7EB',
        borderRadius: '6px',
        outline: 'none',
    };

    const labelStyle = {
        display: 'block',
        fontSize: '12px',
        fontWeight: 500,
        color: '#374151',
        marginBottom: '4px',
    };

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000,
            }}
            onClick={onClose}
        >
            <div
                style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    width: '100%',
                    maxWidth: '800px',
                    maxHeight: '90vh',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '16px 20px',
                        borderBottom: '1px solid #E5E7EB',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Edit3 style={{ width: 20, height: 20, color: '#003366' }} />
                        <div>
                            <span style={{ fontWeight: 600, fontSize: '16px' }}>Edit Shipment</span>
                            <span style={{ marginLeft: '8px', fontSize: '13px', color: '#6B7280' }}>
                                {shipment.shipment_id || shipment.tai_shipment_id || `SHP-${shipment.id}`}
                            </span>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            padding: '4px',
                            backgroundColor: 'transparent',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer',
                        }}
                    >
                        <X style={{ width: 20, height: 20, color: '#6B7280' }} />
                    </button>
                </div>

                {/* Body - Scrollable */}
                <div style={{ padding: '20px', overflowY: 'auto', flex: 1 }}>
                    {/* Status & Carrier Section */}
                    <div style={{ marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Truck style={{ width: 16, height: 16 }} /> Shipment Details
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                            <div>
                                <label style={labelStyle}>Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                    style={inputStyle}
                                >
                                    <option value="">Select Status</option>
                                    <option value="Booked">Booked</option>
                                    <option value="Committed">Committed</option>
                                    <option value="Ready">Ready</option>
                                    <option value="InTransit">In Transit</option>
                                    <option value="Delivered">Delivered</option>
                                    <option value="Canceled">Canceled</option>
                                </select>
                            </div>
                            <div>
                                <label style={labelStyle}>Carrier</label>
                                <input
                                    type="text"
                                    value={formData.carrier_name}
                                    onChange={(e) => setFormData({ ...formData, carrier_name: e.target.value })}
                                    placeholder="Carrier name"
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>SCAC</label>
                                <input
                                    type="text"
                                    value={formData.carrier_scac}
                                    onChange={(e) => setFormData({ ...formData, carrier_scac: e.target.value })}
                                    placeholder="SCAC code"
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>PRO Number</label>
                                <input
                                    type="text"
                                    value={formData.pro_number}
                                    onChange={(e) => setFormData({ ...formData, pro_number: e.target.value })}
                                    placeholder="PRO #"
                                    style={inputStyle}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Dates & Cost Section */}
                    <div style={{ marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Calendar style={{ width: 16, height: 16 }} /> Schedule & Cost
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                            <div>
                                <label style={labelStyle}>Pickup Date</label>
                                <input
                                    type="date"
                                    value={formData.pickup_date}
                                    onChange={(e) => setFormData({ ...formData, pickup_date: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Delivery Date</label>
                                <input
                                    type="date"
                                    value={formData.delivery_date}
                                    onChange={(e) => setFormData({ ...formData, delivery_date: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Total Cost ($)</label>
                                <input
                                    type="number"
                                    value={formData.total_cost}
                                    onChange={(e) => setFormData({ ...formData, total_cost: parseFloat(e.target.value) || 0 })}
                                    placeholder="0.00"
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Service Level</label>
                                <select
                                    value={formData.service_level}
                                    onChange={(e) => setFormData({ ...formData, service_level: e.target.value })}
                                    style={inputStyle}
                                >
                                    <option value="">Select</option>
                                    <option value="Standard">Standard</option>
                                    <option value="Expedited">Expedited</option>
                                    <option value="Guaranteed">Guaranteed</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Origin Address */}
                    <div style={{ marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <MapPin style={{ width: 16, height: 16, color: '#16A34A' }} /> Origin Address
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                            <div>
                                <label style={labelStyle}>Company</label>
                                <input
                                    type="text"
                                    value={formData.origin_company}
                                    onChange={(e) => setFormData({ ...formData, origin_company: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Contact</label>
                                <input
                                    type="text"
                                    value={formData.origin_contact}
                                    onChange={(e) => setFormData({ ...formData, origin_contact: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Phone</label>
                                <input
                                    type="text"
                                    value={formData.origin_phone}
                                    onChange={(e) => setFormData({ ...formData, origin_phone: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ gridColumn: 'span 3' }}>
                                <label style={labelStyle}>Street Address</label>
                                <input
                                    type="text"
                                    value={formData.origin_street}
                                    onChange={(e) => setFormData({ ...formData, origin_street: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>City</label>
                                <input
                                    type="text"
                                    value={formData.origin_city}
                                    onChange={(e) => setFormData({ ...formData, origin_city: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>State</label>
                                <input
                                    type="text"
                                    value={formData.origin_state}
                                    onChange={(e) => setFormData({ ...formData, origin_state: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>ZIP Code</label>
                                <input
                                    type="text"
                                    value={formData.origin_zip}
                                    onChange={(e) => setFormData({ ...formData, origin_zip: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Destination Address */}
                    <div style={{ marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <MapPin style={{ width: 16, height: 16, color: '#DC2626' }} /> Destination Address
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
                            <div>
                                <label style={labelStyle}>Company</label>
                                <input
                                    type="text"
                                    value={formData.dest_company}
                                    onChange={(e) => setFormData({ ...formData, dest_company: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Contact</label>
                                <input
                                    type="text"
                                    value={formData.dest_contact}
                                    onChange={(e) => setFormData({ ...formData, dest_contact: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Phone</label>
                                <input
                                    type="text"
                                    value={formData.dest_phone}
                                    onChange={(e) => setFormData({ ...formData, dest_phone: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ gridColumn: 'span 3' }}>
                                <label style={labelStyle}>Street Address</label>
                                <input
                                    type="text"
                                    value={formData.dest_street}
                                    onChange={(e) => setFormData({ ...formData, dest_street: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>City</label>
                                <input
                                    type="text"
                                    value={formData.dest_city}
                                    onChange={(e) => setFormData({ ...formData, dest_city: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>State</label>
                                <input
                                    type="text"
                                    value={formData.dest_state}
                                    onChange={(e) => setFormData({ ...formData, dest_state: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>ZIP Code</label>
                                <input
                                    type="text"
                                    value={formData.dest_zip}
                                    onChange={(e) => setFormData({ ...formData, dest_zip: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Cargo & Reference */}
                    <div>
                        <h3 style={{ fontSize: '14px', fontWeight: 600, color: '#111827', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Package style={{ width: 16, height: 16 }} /> Cargo & Reference
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
                            <div>
                                <label style={labelStyle}>Weight (lbs)</label>
                                <input
                                    type="number"
                                    value={formData.total_weight}
                                    onChange={(e) => setFormData({ ...formData, total_weight: parseFloat(e.target.value) || 0 })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Pieces</label>
                                <input
                                    type="number"
                                    value={formData.total_pieces}
                                    onChange={(e) => setFormData({ ...formData, total_pieces: parseInt(e.target.value) || 0 })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>File Number</label>
                                <input
                                    type="text"
                                    value={formData.file_number}
                                    onChange={(e) => setFormData({ ...formData, file_number: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div>
                                <label style={labelStyle}>Customer PO</label>
                                <input
                                    type="text"
                                    value={formData.customer_po}
                                    onChange={(e) => setFormData({ ...formData, customer_po: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ gridColumn: 'span 4' }}>
                                <label style={labelStyle}>Tracking URL</label>
                                <input
                                    type="url"
                                    value={formData.tracking_url}
                                    onChange={(e) => setFormData({ ...formData, tracking_url: e.target.value })}
                                    placeholder="https://..."
                                    style={inputStyle}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        gap: '12px',
                        padding: '16px 20px',
                        borderTop: '1px solid #E5E7EB',
                        backgroundColor: '#F9FAFB',
                    }}
                >
                    <button
                        onClick={onClose}
                        style={{
                            padding: '10px 16px',
                            backgroundColor: 'white',
                            color: '#374151',
                            border: '1px solid #D1D5DB',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: 500,
                            cursor: 'pointer',
                        }}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '10px 20px',
                            backgroundColor: '#003366',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: 500,
                            cursor: saving ? 'not-allowed' : 'pointer',
                            opacity: saving ? 0.7 : 1,
                        }}
                    >
                        {saving ? (
                            <>
                                <Loader2 style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save style={{ width: 16, height: 16 }} />
                                Save Changes
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Shipments() {
    const [shipments, setShipments] = useState<Shipment[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeMenu, setActiveMenu] = useState<number | null>(null);
    const [isDispatching, setIsDispatching] = useState<number | null>(null);
    const [editingShipment, setEditingShipment] = useState<Shipment | null>(null);

    useEffect(() => {
        loadShipments();
    }, []);

    const loadShipments = async () => {
        setIsLoading(true);
        try {
            const { data, error } = await supabase
                .from('shipment')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(50);

            if (error) throw error;
            setShipments(data || []);
        } catch (error) {
            console.error('Error loading shipments:', error);
            toast.error('Failed to load shipments');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDispatch = async (shipment: Shipment) => {
        setIsDispatching(shipment.id);
        try {
            // Call TAI Dispatch API (3rd API)
            // For now, update status to "Ready"
            const { error } = await supabase
                .from('shipment')
                .update({
                    status: 'Ready',
                    dispatched_at: new Date().toISOString()
                })
                .eq('id', shipment.id);

            if (error) throw error;

            toast.success(`Shipment ${shipment.tai_shipment_id || shipment.id} dispatched!`);
            loadShipments();
        } catch (err) {
            console.error('Dispatch error:', err);
            toast.error('Failed to dispatch shipment');
        } finally {
            setIsDispatching(null);
            setActiveMenu(null);
        }
    };

    const handleRequote = (shipment: Shipment) => {
        // Navigate to quotes page with pre-filled data
        const params = new URLSearchParams({
            origin: shipment.origin_address?.zip || '',
            destination: shipment.destination_address?.zip || '',
            weight: String(shipment.metadata?.total_weight || 500)
        });
        window.location.href = `/quotes?${params.toString()}`;
    };

    const handleEdit = (shipment: Shipment) => {
        setEditingShipment(shipment);
        setActiveMenu(null);
    };

    const getStatusColor = (status: string | null) => {
        switch (status?.toLowerCase()) {
            case 'delivered': return { bg: '#DCFCE7', text: '#166534' };
            case 'intransit': return { bg: '#DBEAFE', text: '#1E40AF' };
            case 'booked': case 'ready': return { bg: '#FEF3C7', text: '#92400E' };
            case 'committed': return { bg: '#E0E7FF', text: '#4338CA' };
            case 'canceled': return { bg: '#FEE2E2', text: '#991B1B' };
            default: return { bg: '#F3F4F6', text: '#6B7280' };
        }
    };

    const formatCurrency = (amount: number | null) => {
        if (!amount) return '--';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    const formatDate = (dateStr: string | null) => {
        if (!dateStr) return '--';
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const filteredShipments = shipments.filter(s => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
            s.shipment_id?.toLowerCase().includes(q) ||
            s.tai_shipment_id?.toLowerCase().includes(q) ||
            s.pro_number?.toLowerCase().includes(q) ||
            s.carrier_name?.toLowerCase().includes(q) ||
            s.origin_address?.city?.toLowerCase().includes(q) ||
            s.destination_address?.city?.toLowerCase().includes(q) ||
            s.metadata?.file_number?.toLowerCase().includes(q)
        );
    });

    return (
        <AppLayout title="Shipments" subtitle="Manage and track your active shipments">
            <div style={{
                backgroundColor: '#ffffff',
                borderRadius: '12px',
                border: '1px solid #E5E7EB',
                overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
                {/* Toolbar */}
                <div style={{
                    padding: '16px',
                    borderBottom: '1px solid #E5E7EB',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px'
                }}>
                    <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
                        <Search style={{
                            position: 'absolute',
                            left: '12px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: 16,
                            height: 16,
                            color: '#9CA3AF'
                        }} />
                        <input
                            type="text"
                            placeholder="Search by ID, carrier, city, file #..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                width: '100%',
                                padding: '8px 12px 8px 40px',
                                fontSize: '14px',
                                border: '1px solid #E5E7EB',
                                borderRadius: '8px',
                                outline: 'none'
                            }}
                        />
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                            onClick={loadShipments}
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
                                borderRadius: '8px',
                                cursor: 'pointer'
                            }}
                        >
                            <RefreshCw style={{ width: 14, height: 14 }} />
                            Refresh
                        </button>
                        <button style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '8px 12px',
                            fontSize: '13px',
                            fontWeight: 500,
                            color: '#374151',
                            backgroundColor: '#ffffff',
                            border: '1px solid #E5E7EB',
                            borderRadius: '8px',
                            cursor: 'pointer'
                        }}>
                            <Filter style={{ width: 14, height: 14 }} />
                            Filter
                        </button>
                    </div>
                </div>

                {/* Table Header */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '140px 1fr 1fr 100px 100px 80px 100px',
                    padding: '10px 16px',
                    backgroundColor: '#F9FAFB',
                    borderBottom: '1px solid #E5E7EB',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: '#6B7280',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em'
                }}>
                    <div>Shipment ID</div>
                    <div>Route</div>
                    <div>Carrier</div>
                    <div>Status</div>
                    <div>Total</div>
                    <div>Date</div>
                    <div style={{ textAlign: 'right' }}>Actions</div>
                </div>

                {/* List */}
                <div style={{ maxHeight: 'calc(100vh - 300px)', overflowY: 'auto' }}>
                    {isLoading ? (
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '60px',
                            color: '#9CA3AF'
                        }}>
                            <Loader2 style={{ width: 24, height: 24, animation: 'spin 1s linear infinite', marginRight: '10px' }} />
                            Loading shipments...
                        </div>
                    ) : filteredShipments.length === 0 ? (
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '60px',
                            color: '#9CA3AF'
                        }}>
                            <Truck style={{ width: 40, height: 40, marginBottom: '12px', opacity: 0.5 }} />
                            <p style={{ fontSize: '14px', margin: 0 }}>No shipments found</p>
                            <p style={{ fontSize: '12px', margin: '4px 0 0' }}>Book a quote to create your first shipment</p>
                        </div>
                    ) : (
                        filteredShipments.map((shipment) => {
                            const statusStyle = getStatusColor(shipment.status);
                            return (
                                <div
                                    key={shipment.id}
                                    style={{
                                        display: 'grid',
                                        gridTemplateColumns: '140px 1fr 1fr 100px 100px 80px 100px',
                                        padding: '14px 16px',
                                        borderBottom: '1px solid #E5E7EB',
                                        alignItems: 'center',
                                        transition: 'background-color 0.15s',
                                        cursor: 'pointer'
                                    }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#ffffff'}
                                >
                                    {/* Shipment ID */}
                                    <div>
                                        <div style={{
                                            fontSize: '13px',
                                            fontWeight: 600,
                                            color: '#003366',
                                            fontFamily: 'monospace'
                                        }}>
                                            {shipment.shipment_id || shipment.tai_shipment_id || `SHP-${shipment.id}`}
                                        </div>
                                        {shipment.metadata?.file_number && (
                                            <div style={{ fontSize: '10px', color: '#9CA3AF' }}>
                                                File: {shipment.metadata.file_number}
                                            </div>
                                        )}
                                    </div>

                                    {/* Route */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <div>
                                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>
                                                {shipment.origin_address?.city || shipment.origin_address?.zip || 'N/A'}, {shipment.origin_address?.state || ''}
                                            </div>
                                            <div style={{ fontSize: '10px', color: '#9CA3AF' }}>
                                                {shipment.origin_address?.company || 'Origin'}
                                            </div>
                                        </div>
                                        <span style={{ color: '#9CA3AF' }}>→</span>
                                        <div>
                                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>
                                                {shipment.destination_address?.city || shipment.destination_address?.zip || 'N/A'}, {shipment.destination_address?.state || ''}
                                            </div>
                                            <div style={{ fontSize: '10px', color: '#9CA3AF' }}>
                                                {shipment.destination_address?.company || 'Destination'}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Carrier */}
                                    <div>
                                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#111827' }}>
                                            {shipment.carrier_name || 'TBD'}
                                        </div>
                                        <div style={{ fontSize: '10px', color: '#9CA3AF' }}>
                                            {shipment.carrier_scac || ''} • {shipment.metadata?.service_level || 'Standard'}
                                        </div>
                                    </div>

                                    {/* Status */}
                                    <div>
                                        <span style={{
                                            display: 'inline-block',
                                            padding: '4px 8px',
                                            borderRadius: '6px',
                                            fontSize: '11px',
                                            fontWeight: 600,
                                            backgroundColor: statusStyle.bg,
                                            color: statusStyle.text
                                        }}>
                                            {shipment.status || 'Pending'}
                                        </span>
                                    </div>

                                    {/* Total */}
                                    <div style={{
                                        fontSize: '13px',
                                        fontWeight: 700,
                                        color: '#003366'
                                    }}>
                                        {formatCurrency(shipment.total_cost)}
                                    </div>

                                    {/* Date */}
                                    <div style={{ fontSize: '11px', color: '#6B7280' }}>
                                        {formatDate(shipment.created_at)}
                                    </div>

                                    {/* Actions */}
                                    <div style={{ position: 'relative', textAlign: 'right' }}>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setActiveMenu(activeMenu === shipment.id ? null : shipment.id);
                                            }}
                                            style={{
                                                padding: '6px 10px',
                                                backgroundColor: '#ffffff',
                                                border: '1px solid #E5E7EB',
                                                borderRadius: '6px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '4px',
                                                fontSize: '11px',
                                                fontWeight: 500,
                                                color: '#374151'
                                            }}
                                        >
                                            Actions
                                            <ChevronDown style={{ width: 12, height: 12 }} />
                                        </button>

                                        {/* Dropdown Menu */}
                                        {activeMenu === shipment.id && (
                                            <div style={{
                                                position: 'absolute',
                                                top: '100%',
                                                right: 0,
                                                marginTop: '4px',
                                                backgroundColor: '#ffffff',
                                                border: '1px solid #E5E7EB',
                                                borderRadius: '8px',
                                                boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                                                zIndex: 50,
                                                minWidth: '160px',
                                                overflow: 'hidden'
                                            }}>
                                                <button
                                                    onClick={() => handleEdit(shipment)}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '8px',
                                                        width: '100%',
                                                        padding: '10px 14px',
                                                        fontSize: '12px',
                                                        fontWeight: 500,
                                                        color: '#374151',
                                                        backgroundColor: 'transparent',
                                                        border: 'none',
                                                        cursor: 'pointer',
                                                        textAlign: 'left'
                                                    }}
                                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F3F4F6'}
                                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                                >
                                                    <Edit3 style={{ width: 14, height: 14 }} />
                                                    Edit Shipment
                                                </button>
                                                <button
                                                    onClick={() => handleRequote(shipment)}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '8px',
                                                        width: '100%',
                                                        padding: '10px 14px',
                                                        fontSize: '12px',
                                                        fontWeight: 500,
                                                        color: '#374151',
                                                        backgroundColor: 'transparent',
                                                        border: 'none',
                                                        cursor: 'pointer',
                                                        textAlign: 'left'
                                                    }}
                                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F3F4F6'}
                                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                                >
                                                    <RefreshCw style={{ width: 14, height: 14 }} />
                                                    Requote
                                                </button>
                                                <div style={{ borderTop: '1px solid #E5E7EB' }} />
                                                <button
                                                    onClick={() => handleDispatch(shipment)}
                                                    disabled={isDispatching === shipment.id}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '8px',
                                                        width: '100%',
                                                        padding: '10px 14px',
                                                        fontSize: '12px',
                                                        fontWeight: 600,
                                                        color: '#ffffff',
                                                        backgroundColor: '#22C55E',
                                                        border: 'none',
                                                        cursor: isDispatching === shipment.id ? 'wait' : 'pointer',
                                                        textAlign: 'left',
                                                        opacity: isDispatching === shipment.id ? 0.7 : 1
                                                    }}
                                                >
                                                    {isDispatching === shipment.id ? (
                                                        <Loader2 style={{ width: 14, height: 14, animation: 'spin 1s linear infinite' }} />
                                                    ) : (
                                                        <Send style={{ width: 14, height: 14 }} />
                                                    )}
                                                    {isDispatching === shipment.id ? 'Dispatching...' : 'Dispatch'}
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Footer Stats */}
                {!isLoading && filteredShipments.length > 0 && (
                    <div style={{
                        padding: '12px 16px',
                        borderTop: '1px solid #E5E7EB',
                        backgroundColor: '#F9FAFB',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                        color: '#6B7280'
                    }}>
                        <span>Showing {filteredShipments.length} of {shipments.length} shipments</span>
                        <div style={{ display: 'flex', gap: '16px' }}>
                            <span>
                                <strong style={{ color: '#111827' }}>
                                    {filteredShipments.filter(s => s.status === 'Booked' || s.status === 'Committed').length}
                                </strong> pending dispatch
                            </span>
                            <span>
                                <strong style={{ color: '#111827' }}>
                                    {filteredShipments.filter(s => s.status === 'InTransit').length}
                                </strong> in transit
                            </span>
                        </div>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {editingShipment && (
                <ShipmentEditModal
                    shipment={editingShipment}
                    onClose={() => setEditingShipment(null)}
                    onSave={loadShipments}
                />
            )}
        </AppLayout>
    );
}
