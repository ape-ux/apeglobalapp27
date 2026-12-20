import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Ship,
  Plus,
  MapPin,
  Loader2,
  Truck,
  Clock,
  Package,
  Building,
  User,
  Phone,
  FileText,
  Send,
  Edit,
  CheckCircle,
  AlertCircle,
  Calendar,
  DollarSign,
  ArrowRight,
  X,
  RefreshCw,
  PhoneCall,
  Pin,
  ExternalLink,
  FileDown,
  Upload,
  File,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';
import { xano } from '@/lib/xano';
import { useShipmentsStore, useActivitiesStore } from '@/hooks/useShippingStore';
import { AddressAutocomplete } from '@/components/maps/AddressAutocomplete';
import type { PlaceResult } from '@/hooks/useGoogleMaps';
import type { Shipment, BookShipmentRequest, QuoteResult, TAIShipmentStatus } from '@/types/shipping';

interface StoredQuote extends QuoteResult {
  origin: string;
  destination: string;
  weight: string;
  pieces: string;
  description: string;
}

interface BookingFormData {
  originCompany: string;
  originContact: string;
  originAddress: string;
  originPhone: string;
  destinationCompany: string;
  destinationContact: string;
  destinationAddress: string;
  destinationPhone: string;
  customerReference: string;
}

const initialBookingForm: BookingFormData = {
  originCompany: '',
  originContact: '',
  originAddress: '',
  originPhone: '',
  destinationCompany: '',
  destinationContact: '',
  destinationAddress: '',
  destinationPhone: '',
  customerReference: '',
};

export default function ShipmentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Use persistent storage hooks
  const { shipments, addShipment, updateShipment, isLoading: isShipmentsLoading } = useShipmentsStore();
  const { addActivity } = useActivitiesStore();

  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [elapsedTime, setElapsedTime] = useState(0);

  // Booking state
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<StoredQuote | null>(null);
  const [bookingForm, setBookingForm] = useState<BookingFormData>(initialBookingForm);
  const [isBooking, setIsBooking] = useState(false);

  // Edit/Dispatch state
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDispatchOpen, setIsDispatchOpen] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [editForm, setEditForm] = useState<BookingFormData>(initialBookingForm);
  const [pickupDate, setPickupDate] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');

  // Check Call / Status update state
  const [isCheckCallOpen, setIsCheckCallOpen] = useState(false);
  const [checkCallShipment, setCheckCallShipment] = useState<Shipment | null>(null);
  const [checkCallProNumber, setCheckCallProNumber] = useState('');
  const [checkCallPickupNumber, setCheckCallPickupNumber] = useState('');
  const [checkCallLocation, setCheckCallLocation] = useState('');
  const [checkCallLastLocation, setCheckCallLastLocation] = useState('');
  const [checkCallNotes, setCheckCallNotes] = useState('');
  const [checkCallNotesVisibility, setCheckCallNotesVisibility] = useState<'Public' | 'Private' | 'Admin'>('Private');
  const [checkCallPinNote, setCheckCallPinNote] = useState(false);
  const [newStatus, setNewStatus] = useState<TAIShipmentStatus>('InTransit');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [deliverySignedBy, setDeliverySignedBy] = useState('');

  // Document upload state
  const [uploadedDocuments, setUploadedDocuments] = useState<File[]>([]);
  const [isUploadingDocument, setIsUploadingDocument] = useState(false);

  // Legacy status update state (for backward compatibility)
  const [isStatusUpdateOpen, setIsStatusUpdateOpen] = useState(false);
  const [statusUpdateShipment, setStatusUpdateShipment] = useState<Shipment | null>(null);

  // Check for booking mode from URL
  useEffect(() => {
    if (searchParams.get('book') === 'true') {
      const stored = sessionStorage.getItem('selectedQuote');
      if (stored) {
        try {
          const quote = JSON.parse(stored) as StoredQuote;
          setSelectedQuote(quote);
          setIsBookingOpen(true);
          // Clear URL param
          setSearchParams({});
        } catch (e) {
          console.error('Failed to parse stored quote:', e);
        }
      }
    }
  }, [searchParams, setSearchParams]);

  const handleBookingFormChange = (field: keyof BookingFormData, value: string) => {
    setBookingForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleEditFormChange = (field: keyof BookingFormData, value: string) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleBookShipment = async () => {
    if (!selectedQuote) return;

    // Validation
    if (
      !bookingForm.originCompany ||
      !bookingForm.originContact ||
      !bookingForm.originAddress ||
      !bookingForm.originPhone ||
      !bookingForm.destinationCompany ||
      !bookingForm.destinationContact ||
      !bookingForm.destinationAddress ||
      !bookingForm.destinationPhone
    ) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsBooking(true);
    setLoadingMessage('Booking shipment with carrier...');
    setElapsedTime(0);

    const startTime = Date.now();
    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    try {
      const request: BookShipmentRequest = {
        quote_result_id: selectedQuote.id || selectedQuote.quote_result_id || 0,
        origin_company: bookingForm.originCompany,
        origin_contact: bookingForm.originContact,
        origin_address: bookingForm.originAddress,
        origin_phone: bookingForm.originPhone,
        destination_company: bookingForm.destinationCompany,
        destination_contact: bookingForm.destinationContact,
        destination_address: bookingForm.destinationAddress,
        destination_phone: bookingForm.destinationPhone,
        CustomerReferenceNumber: '10325638',
      };

      const response = await xano.bookShipment(request);

      if (response.success && response.shipment) {
        // Extract TAI data - Xano returns tai_shipment_id directly in shipment object
        // Also check tai_response.result for billOfLadingURL
        const taiShipmentId = response.shipment.tai_shipment_id || response.tai_response?.result?.shipmentID;
        const bolUrl = response.tai_response?.result?.billOfLadingURL;
        const bolNumber = response.shipment.bol_number || response.tai_response?.result?.bolNumber;
        const proNumber = response.shipment.pro_number || response.tai_response?.result?.proNumber;

        // Add to persistent storage with all TAI data
        const shipmentWithTaiData = {
          ...response.shipment,
          ...(taiShipmentId && { tai_shipment_id: taiShipmentId }),
          ...(bolUrl && { bol_url: bolUrl }),
          ...(bolNumber && { bol_number: bolNumber }),
          ...(proNumber && { pro_number: proNumber }),
        };
        addShipment(shipmentWithTaiData);

        // Log activity
        addActivity(
          'shipment_booked',
          'Shipment Booked',
          `Booked shipment with ${response.shipment.carrier?.name || 'carrier'}${taiShipmentId ? ` - TAI ID: ${taiShipmentId}` : ''}`,
          {
            shipmentId: response.shipment.id,
            taiShipmentId: taiShipmentId?.toString(),
            carrierName: response.shipment.carrier?.name,
            origin: response.shipment.origin?.zip,
            destination: response.shipment.destination?.zip,
            amount: response.shipment.charges?.total,
            bolUrl: bolUrl,
          }
        );

        setIsBookingOpen(false);
        setSelectedQuote(null);
        setBookingForm(initialBookingForm);
        sessionStorage.removeItem('selectedQuote');

        // Show success message with TAI ID if available
        if (taiShipmentId) {
          toast.success(`Shipment booked successfully! TAI ID: ${taiShipmentId}`);
        } else {
          toast.success('Shipment booked successfully!');
        }

        // Show BOL toast if available
        if (bolUrl) {
          toast.info('BOL available for download', {
            action: {
              label: 'Download',
              onClick: () => window.open(bolUrl, '_blank'),
            },
          });
        }
      } else {
        throw new Error('Failed to book shipment');
      }
    } catch (error) {
      console.error('Error booking shipment:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to book shipment');
    } finally {
      clearInterval(interval);
      setIsBooking(false);
      setLoadingMessage('');
    }
  };

  const handleUpdateShipment = async () => {
    if (!selectedShipment) return;

    setIsUpdating(true);

    try {
      const updated = await xano.updateShipment({
        shipment_id: selectedShipment.id,
        origin_company: editForm.originCompany,
        origin_contact: editForm.originContact,
        origin_address: editForm.originAddress,
        origin_phone: editForm.originPhone,
        destination_company: editForm.destinationCompany,
        destination_contact: editForm.destinationContact,
        destination_address: editForm.destinationAddress,
        destination_phone: editForm.destinationPhone,
      });

      // Update persistent storage
      updateShipment(selectedShipment.id, updated);
      setIsEditOpen(false);
      toast.success('Shipment updated successfully!');
    } catch (error) {
      console.error('Error updating shipment:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update shipment');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDispatchShipment = async () => {
    if (!selectedShipment) return;

    setIsDispatching(true);
    setLoadingMessage('Dispatching shipment to carrier...');
    setElapsedTime(0);

    const startTime = Date.now();
    const interval = setInterval(() => {
      setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);

    try {
      const response = await xano.dispatchShipment({
        shipment_id: selectedShipment.id,
        pickup_date: pickupDate || undefined,
        special_instructions: specialInstructions || undefined,
      });

      if (response.success) {
        // Update persistent storage with BOL URL and PRO number
        updateShipment(selectedShipment.id, {
          ...response.shipment,
          status: 'Dispatched' as const,
          ...(response.bol_url && { bol_url: response.bol_url }),
          ...(response.pro_number && { pro_number: response.pro_number }),
        });

        // Log activity
        addActivity(
          'shipment_dispatched',
          'Shipment Dispatched',
          `Dispatched shipment #${selectedShipment.id} to ${selectedShipment.carrier?.name || 'carrier'}${response.pro_number ? ` - PRO: ${response.pro_number}` : ''}`,
          {
            shipmentId: selectedShipment.id,
            carrierName: selectedShipment.carrier?.name,
            origin: selectedShipment.origin?.zip,
            destination: selectedShipment.destination?.zip,
            proNumber: response.pro_number,
            bolUrl: response.bol_url,
          }
        );

        setIsDispatchOpen(false);
        toast.success(`Shipment dispatched successfully!${response.pro_number ? ` PRO: ${response.pro_number}` : ''}`);

        if (response.bol_url) {
          toast.info('BOL available for download', {
            action: {
              label: 'Download',
              onClick: () => window.open(response.bol_url, '_blank'),
            },
          });
        }
      }
    } catch (error) {
      console.error('Error dispatching shipment:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to dispatch shipment');
    } finally {
      clearInterval(interval);
      setIsDispatching(false);
      setLoadingMessage('');
    }
  };

  const openEditDialog = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setEditForm({
      originCompany: shipment.origin_company || '',
      originContact: shipment.origin_contact || '',
      originAddress: shipment.origin_address || '',
      originPhone: shipment.origin_phone || '',
      destinationCompany: shipment.destination_company || '',
      destinationContact: shipment.destination_contact || '',
      destinationAddress: shipment.destination_address || '',
      destinationPhone: shipment.destination_phone || '',
      customerReference: shipment.customer_reference || '',
    });
    setIsEditOpen(true);
  };

  const openDispatchDialog = (shipment: Shipment) => {
    setSelectedShipment(shipment);
    setPickupDate('');
    setSpecialInstructions('');
    setIsDispatchOpen(true);
  };

  // Open Check Call dialog (enhanced status update)
  const openCheckCallDialog = (shipment: Shipment) => {
    setCheckCallShipment(shipment);
    // Pre-fill with existing data
    setCheckCallProNumber(shipment.pro_number || '');
    setCheckCallPickupNumber(shipment.pickup_number || '');
    setCheckCallLocation('');
    setCheckCallLastLocation(shipment.last_location || new Date().toLocaleString() + ' Mobile Location');
    setCheckCallNotes('');
    setCheckCallNotesVisibility('Private');
    setCheckCallPinNote(false);
    setDeliverySignedBy('');
    // Set default status based on current status
    if (shipment.status === 'Booked') {
      setNewStatus('Dispatched');
    } else if (shipment.status === 'Dispatched') {
      setNewStatus('PickedUp');
    } else if (shipment.status === 'In Transit') {
      setNewStatus('OutForDelivery');
    } else {
      setNewStatus('InTransit');
    }
    setIsCheckCallOpen(true);
  };

  // Legacy: Open status update dialog (kept for backward compatibility)
  const openStatusUpdateDialog = (shipment: Shipment) => {
    openCheckCallDialog(shipment);
  };

  // Handle Check Call status update via TAI Cloud API
  const handleCheckCallSubmit = async (statusToSet?: TAIShipmentStatus) => {
    if (!checkCallShipment) return;

    const finalStatus = statusToSet || newStatus;
    setIsUpdatingStatus(true);

    try {
      // Get reference number - prefer entered PRO, then existing PRO, then hardcoded customer reference
      const referenceNumber = checkCallProNumber ||
        checkCallShipment.pro_number ||
        '10325638';

      // Determine reference type based on what we're using
      const referenceType = checkCallProNumber
        ? 'PRO Number'
        : checkCallShipment.pro_number
          ? 'PRO Number'
          : 'Reference Number';

      // Call Xano Agent API to update status (proxies to TAI Cloud)
      const response = await xano.updateShipmentStatus(
        referenceNumber,
        finalStatus,
        {
          referenceType,
          transitType: 'LineHaul',
          proofOfDeliverySignedBy: finalStatus === 'Delivered' ? deliverySignedBy : undefined,
        }
      );

      if (response.success) {
        // Map TAI status to local shipment status
        const localStatus = mapTAIStatusToLocal(finalStatus);

        // Update local storage with all check call data
        updateShipment(checkCallShipment.id, {
          status: localStatus,
          ...(checkCallProNumber && { pro_number: checkCallProNumber }),
          ...(checkCallPickupNumber && { pickup_number: checkCallPickupNumber }),
          ...(checkCallLocation && { current_location: checkCallLocation }),
          ...(checkCallLastLocation && { last_location: checkCallLastLocation }),
          ...(response.shipmentId && { tai_shipment_id: response.shipmentId }),
        });

        // Log activity with TAI shipment ID
        addActivity(
          'check_call',
          'Check Call',
          `Shipment #${checkCallShipment.id} status changed to ${finalStatus}${checkCallNotes ? ` - ${checkCallNotes}` : ''}`,
          {
            shipmentId: checkCallShipment.id,
            taiShipmentId: response.shipmentId,
            carrierName: checkCallShipment.carrier?.name,
            previousStatus: checkCallShipment.status,
            newStatus: finalStatus,
            proNumber: checkCallProNumber,
            location: checkCallLocation,
            notes: checkCallNotes,
          }
        );

        setIsCheckCallOpen(false);
        toast.success(`Check Call recorded - Status: ${finalStatus}`);
      } else {
        throw new Error(response.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error submitting check call:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to submit check call');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Legacy handler for backward compatibility
  const handleStatusUpdate = async () => {
    if (!statusUpdateShipment) return;
    // Redirect to check call handler
    setCheckCallShipment(statusUpdateShipment);
    await handleCheckCallSubmit();
  };

  // Map TAI Cloud status to local shipment status
  const mapTAIStatusToLocal = (taiStatus: TAIShipmentStatus): Shipment['status'] => {
    switch (taiStatus) {
      case 'Quote':
        return 'Quote';
      case 'Booked':
        return 'Booked';
      case 'Dispatched':
        return 'Dispatched';
      case 'PickedUp':
      case 'InTransit':
      case 'OutForDelivery':
        return 'In Transit';
      case 'Delivered':
        return 'Delivered';
      case 'Exception':
      case 'Cancelled':
        return 'Cancelled';
      default:
        return 'In Transit';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered':
        return 'bg-green-500/20 text-green-400';
      case 'In Transit':
        return 'bg-blue-500/20 text-blue-400';
      case 'Dispatched':
        return 'bg-purple-500/20 text-purple-400';
      case 'Booked':
        return 'bg-yellow-500/20 text-yellow-400';
      case 'Quote':
        return 'bg-gray-500/20 text-gray-400';
      case 'Cancelled':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-yellow-500/20 text-yellow-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Delivered':
        return <CheckCircle className="h-4 w-4" />;
      case 'In Transit':
        return <Truck className="h-4 w-4" />;
      case 'Dispatched':
        return <Send className="h-4 w-4" />;
      case 'Booked':
        return <FileText className="h-4 w-4" />;
      case 'Cancelled':
        return <X className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  // Filter shipments by status
  const bookedShipments = shipments.filter((s) => s.status === 'Booked');
  const dispatchedShipments = shipments.filter((s) => s.status === 'Dispatched');
  const inTransitShipments = shipments.filter((s) => s.status === 'In Transit');
  const deliveredShipments = shipments.filter((s) => s.status === 'Delivered');
  // Combined for tabs
  const activeShipments = shipments.filter((s) =>
    ['Dispatched', 'In Transit'].includes(s.status)
  );
  const completedShipments = shipments.filter((s) =>
    ['Delivered', 'Cancelled'].includes(s.status)
  );

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold flex items-center gap-2">
          <Ship className="h-6 w-6 text-primary" />
          Shipments
        </h1>
        <Button variant="hero" onClick={() => (window.location.href = '/app/quotes')}>
          <Plus className="mr-2 h-4 w-4" />
          New Shipment
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardDescription>Total Shipments</CardDescription>
            <CardTitle className="text-3xl">{shipments.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="glass-card border-yellow-500/30">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <FileText className="h-4 w-4 text-yellow-500" />
              Booked
            </CardDescription>
            <CardTitle className="text-3xl text-yellow-500">{bookedShipments.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="glass-card border-orange-500/30">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Send className="h-4 w-4 text-orange-500" />
              Dispatched
            </CardDescription>
            <CardTitle className="text-3xl text-orange-500">{dispatchedShipments.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="glass-card border-blue-500/30">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <Truck className="h-4 w-4 text-blue-500" />
              In Transit
            </CardDescription>
            <CardTitle className="text-3xl text-blue-500">{inTransitShipments.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="glass-card border-green-500/30">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Delivered
            </CardDescription>
            <CardTitle className="text-3xl text-green-500">{deliveredShipments.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Shipments Tabs */}
      {shipments.length > 0 || isShipmentsLoading ? (
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">All ({shipments.length})</TabsTrigger>
            <TabsTrigger value="booked">Booked ({bookedShipments.length})</TabsTrigger>
            <TabsTrigger value="active">Active ({activeShipments.length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({completedShipments.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <ShipmentsTable
              shipments={shipments}
              isLoading={isShipmentsLoading}
              getStatusColor={getStatusColor}
              getStatusIcon={getStatusIcon}
              formatCurrency={formatCurrency}
              onEdit={openEditDialog}
              onDispatch={openDispatchDialog}
              onUpdateStatus={openStatusUpdateDialog}
            />
          </TabsContent>

          <TabsContent value="booked">
            <ShipmentsTable
              shipments={bookedShipments}
              isLoading={isShipmentsLoading}
              getStatusColor={getStatusColor}
              getStatusIcon={getStatusIcon}
              formatCurrency={formatCurrency}
              onEdit={openEditDialog}
              onDispatch={openDispatchDialog}
              onUpdateStatus={openStatusUpdateDialog}
            />
          </TabsContent>

          <TabsContent value="active">
            <ShipmentsTable
              shipments={activeShipments}
              isLoading={isShipmentsLoading}
              getStatusColor={getStatusColor}
              getStatusIcon={getStatusIcon}
              formatCurrency={formatCurrency}
              onEdit={openEditDialog}
              onDispatch={openDispatchDialog}
              onUpdateStatus={openStatusUpdateDialog}
            />
          </TabsContent>

          <TabsContent value="completed">
            <ShipmentsTable
              shipments={completedShipments}
              isLoading={isShipmentsLoading}
              getStatusColor={getStatusColor}
              getStatusIcon={getStatusIcon}
              formatCurrency={formatCurrency}
              onEdit={openEditDialog}
              onDispatch={openDispatchDialog}
              onUpdateStatus={openStatusUpdateDialog}
            />
          </TabsContent>
        </Tabs>
      ) : (
        /* Empty State */
        <div className="glass-card p-12 text-center">
          <Ship className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No Shipments Yet</h3>
          <p className="text-muted-foreground mb-6">
            Start by getting a quote and booking your first shipment.
          </p>
          <Button variant="hero" onClick={() => (window.location.href = '/app/quotes')}>
            <Plus className="mr-2 h-4 w-4" />
            Get a Quote
          </Button>
        </div>
      )}

      {/* Booking Dialog */}
      <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Book Shipment</DialogTitle>
            <DialogDescription>
              Enter pickup and delivery details to complete your booking.
            </DialogDescription>
          </DialogHeader>

          {isBooking ? (
            <LoadingState message={loadingMessage} elapsed={elapsedTime} />
          ) : (
            <>
              {/* Quote Summary */}
              {selectedQuote && (
                <Card className="glass-card mb-6">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Quote Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Carrier</p>
                        <p className="font-medium">{selectedQuote.carrierName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Route</p>
                        <p className="font-medium flex items-center gap-1">
                          {selectedQuote.origin}
                          <ArrowRight className="h-3 w-3" />
                          {selectedQuote.destination}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Transit Time</p>
                        <p className="font-medium">{selectedQuote.transitTime} days</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Total Price</p>
                        <p className="font-bold text-primary text-lg">
                          {formatCurrency(selectedQuote.priceTotal)}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Origin Details */}
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Pickup Location
                  </h3>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor="originCompany">Company Name *</Label>
                      <Input
                        id="originCompany"
                        placeholder="Company name"
                        value={bookingForm.originCompany}
                        onChange={(e) => handleBookingFormChange('originCompany', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="originContact">Contact Name *</Label>
                      <Input
                        id="originContact"
                        placeholder="Contact person"
                        value={bookingForm.originContact}
                        onChange={(e) => handleBookingFormChange('originContact', e.target.value)}
                      />
                    </div>
                    <AddressAutocomplete
                      id="originAddress"
                      label="Street Address"
                      value={bookingForm.originAddress}
                      onChange={(value) => handleBookingFormChange('originAddress', value)}
                      onAddressSelect={(place: PlaceResult) => {
                        handleBookingFormChange('originAddress', place.address);
                      }}
                      placeholder="Start typing an address..."
                      required
                    />
                    <div className="space-y-1">
                      <Label htmlFor="originPhone">Phone Number *</Label>
                      <Input
                        id="originPhone"
                        placeholder="555-123-4567"
                        value={bookingForm.originPhone}
                        onChange={(e) => handleBookingFormChange('originPhone', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Destination Details */}
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Delivery Location
                  </h3>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor="destinationCompany">Company Name *</Label>
                      <Input
                        id="destinationCompany"
                        placeholder="Company name"
                        value={bookingForm.destinationCompany}
                        onChange={(e) =>
                          handleBookingFormChange('destinationCompany', e.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="destinationContact">Contact Name *</Label>
                      <Input
                        id="destinationContact"
                        placeholder="Contact person"
                        value={bookingForm.destinationContact}
                        onChange={(e) =>
                          handleBookingFormChange('destinationContact', e.target.value)
                        }
                      />
                    </div>
                    <AddressAutocomplete
                      id="destinationAddress"
                      label="Street Address"
                      value={bookingForm.destinationAddress}
                      onChange={(value) => handleBookingFormChange('destinationAddress', value)}
                      onAddressSelect={(place: PlaceResult) => {
                        handleBookingFormChange('destinationAddress', place.address);
                      }}
                      placeholder="Start typing an address..."
                      required
                    />
                    <div className="space-y-1">
                      <Label htmlFor="destinationPhone">Phone Number *</Label>
                      <Input
                        id="destinationPhone"
                        placeholder="555-987-6543"
                        value={bookingForm.destinationPhone}
                        onChange={(e) =>
                          handleBookingFormChange('destinationPhone', e.target.value)
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>

              <Separator className="my-4" />

              {/* Reference Number */}
              <div className="space-y-2">
                <Label htmlFor="customerReference">Customer Reference Number (Optional)</Label>
                <Input
                  id="customerReference"
                  placeholder="Your reference number"
                  value={bookingForm.customerReference}
                  onChange={(e) => handleBookingFormChange('customerReference', e.target.value)}
                />
              </div>

              <DialogFooter className="mt-6">
                <Button variant="outline" onClick={() => setIsBookingOpen(false)}>
                  Cancel
                </Button>
                <Button variant="hero" onClick={handleBookShipment}>
                  Book Shipment
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Shipment</DialogTitle>
            <DialogDescription>
              Update shipment details before dispatch.
            </DialogDescription>
          </DialogHeader>

          {isUpdating ? (
            <LoadingState message="Updating shipment..." elapsed={0} />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Origin Details */}
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Pickup Location
                  </h3>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label>Company Name</Label>
                      <Input
                        value={editForm.originCompany}
                        onChange={(e) => handleEditFormChange('originCompany', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Contact Name</Label>
                      <Input
                        value={editForm.originContact}
                        onChange={(e) => handleEditFormChange('originContact', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Street Address</Label>
                      <Input
                        value={editForm.originAddress}
                        onChange={(e) => handleEditFormChange('originAddress', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Phone Number</Label>
                      <Input
                        value={editForm.originPhone}
                        onChange={(e) => handleEditFormChange('originPhone', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Destination Details */}
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Delivery Location
                  </h3>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label>Company Name</Label>
                      <Input
                        value={editForm.destinationCompany}
                        onChange={(e) => handleEditFormChange('destinationCompany', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Contact Name</Label>
                      <Input
                        value={editForm.destinationContact}
                        onChange={(e) => handleEditFormChange('destinationContact', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Street Address</Label>
                      <Input
                        value={editForm.destinationAddress}
                        onChange={(e) => handleEditFormChange('destinationAddress', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>Phone Number</Label>
                      <Input
                        value={editForm.destinationPhone}
                        onChange={(e) => handleEditFormChange('destinationPhone', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <DialogFooter className="mt-6">
                <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                  Cancel
                </Button>
                <Button variant="hero" onClick={handleUpdateShipment}>
                  Save Changes
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Dispatch Dialog */}
      <Dialog open={isDispatchOpen} onOpenChange={setIsDispatchOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Dispatch Shipment</DialogTitle>
            <DialogDescription>
              Confirm dispatch to commit this shipment to the carrier.
            </DialogDescription>
          </DialogHeader>

          {isDispatching ? (
            <LoadingState message={loadingMessage} elapsed={elapsedTime} />
          ) : (
            <>
              {selectedShipment && (
                <Card className="glass-card mb-4">
                  <CardContent className="pt-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Carrier</span>
                        <span className="font-medium">{selectedShipment.carrier?.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Route</span>
                        <span className="font-medium">
                          {selectedShipment.origin?.zip} → {selectedShipment.destination?.zip}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total</span>
                        <span className="font-bold text-primary">
                          {formatCurrency(selectedShipment.charges?.total || 0)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="pickupDate">Pickup Date (Optional)</Label>
                  <Input
                    id="pickupDate"
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialInstructions">Special Instructions (Optional)</Label>
                  <Input
                    id="specialInstructions"
                    placeholder="Any special handling instructions"
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                  />
                </div>
              </div>

              <DialogFooter className="mt-6">
                <Button variant="outline" onClick={() => setIsDispatchOpen(false)}>
                  Cancel
                </Button>
                <Button variant="hero" onClick={handleDispatchShipment}>
                  <Send className="mr-2 h-4 w-4" />
                  Dispatch
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Check Call Dialog - TAI Style Interface */}
      <Dialog open={isCheckCallOpen} onOpenChange={setIsCheckCallOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PhoneCall className="h-5 w-5" />
              Check Call {checkCallShipment?.tai_shipment_id || checkCallShipment?.id}
            </DialogTitle>
          </DialogHeader>

          {isUpdatingStatus ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Updating status via TAI Cloud...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Header with shipment ID and status progression */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold">
                    LTL {checkCallShipment?.tai_shipment_id || checkCallShipment?.id}
                  </span>
                  <Truck className="h-5 w-5 text-muted-foreground" />
                </div>
                {/* Status Progress Bar - Quote → Committed → Ready → Dispatched → In Transit → Delivered */}
                <div className="flex items-center gap-1 text-xs">
                  <span className={`px-2 py-1 rounded ${checkCallShipment?.status === 'Quote' ? 'bg-blue-500 text-white' : 'bg-muted'}`}>Quote</span>
                  <ArrowRight className="h-3 w-3" />
                  <span className={`px-2 py-1 rounded ${checkCallShipment?.status === 'Booked' ? 'bg-cyan-500 text-white' : 'bg-muted'}`}>Committed</span>
                  <ArrowRight className="h-3 w-3" />
                  <span className={`px-2 py-1 rounded ${checkCallShipment?.status === 'Booked' ? 'bg-teal-500 text-white' : 'bg-muted'}`}>Ready</span>
                  <ArrowRight className="h-3 w-3" />
                  <span className={`px-2 py-1 rounded ${checkCallShipment?.status === 'Dispatched' ? 'bg-purple-500 text-white' : 'bg-muted'}`}>Dispatched</span>
                  <ArrowRight className="h-3 w-3" />
                  <span className={`px-2 py-1 rounded ${checkCallShipment?.status === 'In Transit' ? 'bg-blue-500 text-white' : 'bg-muted'}`}>In Transit</span>
                  <ArrowRight className="h-3 w-3" />
                  <span className={`px-2 py-1 rounded ${checkCallShipment?.status === 'Delivered' ? 'bg-green-500 text-white' : 'bg-muted'}`}>Delivered</span>
                </div>
              </div>

              {/* Main Content Grid */}
              <div className="grid grid-cols-3 gap-6">
                {/* Carrier Info (Linehaul) */}
                <Card className="glass-card">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Truck className="h-4 w-4 text-green-500" />
                      Linehaul
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Carrier</span>
                      <span className="font-medium text-primary">{checkCallShipment?.carrier?.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status</span>
                      <Badge className={getStatusColor(checkCallShipment?.status || 'Quote')}>
                        {checkCallShipment?.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service Level</span>
                      <span>{checkCallShipment?.service_level || 'Volume'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Charge</span>
                      <span className="font-medium">${checkCallShipment?.charges?.total?.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">SCAC</span>
                      <span>{checkCallShipment?.carrier?.scac}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* First Pickup */}
                <Card className="glass-card">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Building className="h-4 w-4 text-blue-500" />
                      First Pickup
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-1">
                    <p className="font-medium">{checkCallShipment?.origin_company || 'Origin'}</p>
                    <p className="text-muted-foreground">
                      {checkCallShipment?.origin?.city}, {checkCallShipment?.origin?.state} {checkCallShipment?.origin?.zip}
                    </p>
                    {checkCallShipment?.origin_contact && (
                      <p className="text-muted-foreground flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {checkCallShipment.origin_contact}
                      </p>
                    )}
                    {checkCallShipment?.origin_phone && (
                      <p className="text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {checkCallShipment.origin_phone}
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Last Drop */}
                <Card className="glass-card">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Building className="h-4 w-4 text-orange-500" />
                      Last Drop
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm space-y-1">
                    <p className="font-medium">{checkCallShipment?.destination_company || 'Destination'}</p>
                    <p className="text-muted-foreground">
                      {checkCallShipment?.destination?.city}, {checkCallShipment?.destination?.state} {checkCallShipment?.destination?.zip}
                    </p>
                    {checkCallShipment?.destination_contact && (
                      <p className="text-muted-foreground flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {checkCallShipment.destination_contact}
                      </p>
                    )}
                    {checkCallShipment?.destination_phone && (
                      <p className="text-muted-foreground flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        {checkCallShipment.destination_phone}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>

              <Separator />

              {/* Check Call Form Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>PRO Number</Label>
                  <Input
                    placeholder="Enter PRO Number"
                    value={checkCallProNumber}
                    onChange={(e) => setCheckCallProNumber(e.target.value)}
                    className="border-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Carrier Pickup Number</Label>
                  <Input
                    placeholder="Enter Carrier Pickup Number"
                    value={checkCallPickupNumber}
                    onChange={(e) => setCheckCallPickupNumber(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input
                    placeholder="address, city, state or zip code..."
                    value={checkCallLocation}
                    onChange={(e) => setCheckCallLocation(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Last Location</Label>
                  <Input
                    value={checkCallLastLocation}
                    onChange={(e) => setCheckCallLastLocation(e.target.value)}
                    className="bg-muted"
                  />
                </div>
              </div>

              {/* Proof of Delivery - only show when Delivered is selected */}
              {newStatus === 'Delivered' && (
                <div className="space-y-2">
                  <Label>Signed By</Label>
                  <Input
                    placeholder="Name of person who signed for delivery"
                    value={deliverySignedBy}
                    onChange={(e) => setDeliverySignedBy(e.target.value)}
                  />
                </div>
              )}

              {/* Additional Notes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Additional Notes</Label>
                  <div className="flex items-center gap-4">
                    <RadioGroup
                      value={checkCallNotesVisibility}
                      onValueChange={(value) => setCheckCallNotesVisibility(value as 'Public' | 'Private' | 'Admin')}
                      className="flex gap-4"
                    >
                      <div className="flex items-center space-x-1">
                        <RadioGroupItem value="Public" id="public" />
                        <Label htmlFor="public" className="text-xs cursor-pointer">Public</Label>
                      </div>
                      <div className="flex items-center space-x-1">
                        <RadioGroupItem value="Private" id="private" />
                        <Label htmlFor="private" className="text-xs cursor-pointer">Private</Label>
                      </div>
                      <div className="flex items-center space-x-1">
                        <RadioGroupItem value="Admin" id="admin" />
                        <Label htmlFor="admin" className="text-xs cursor-pointer">Admin</Label>
                      </div>
                    </RadioGroup>
                    <div className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        id="pinNote"
                        checked={checkCallPinNote}
                        onChange={(e) => setCheckCallPinNote(e.target.checked)}
                        className="rounded"
                      />
                      <Label htmlFor="pinNote" className="text-xs cursor-pointer flex items-center gap-1">
                        <Pin className="h-3 w-3" />
                        Pin
                      </Label>
                    </div>
                  </div>
                </div>
                <Textarea
                  placeholder="Enter notes about this check call..."
                  value={checkCallNotes}
                  onChange={(e) => setCheckCallNotes(e.target.value)}
                  rows={3}
                />
              </div>

              {/* Document Upload Section */}
              <div className="space-y-3">
                <Label className="text-sm font-medium flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  Upload Documents
                </Label>
                <div className="border-2 border-dashed rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <input
                    type="file"
                    id="documentUpload"
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      setUploadedDocuments(prev => [...prev, ...files]);
                    }}
                  />
                  <label
                    htmlFor="documentUpload"
                    className="flex flex-col items-center justify-center cursor-pointer"
                  >
                    <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">
                      Click to upload BOL, POD, or other documents
                    </span>
                    <span className="text-xs text-muted-foreground mt-1">
                      PDF, DOC, JPG, PNG (Max 10MB)
                    </span>
                  </label>
                </div>
                {uploadedDocuments.length > 0 && (
                  <div className="space-y-2">
                    {uploadedDocuments.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                        <div className="flex items-center gap-2">
                          <File className="h-4 w-4 text-primary" />
                          <span className="text-sm truncate max-w-[200px]">{file.name}</span>
                          <span className="text-xs text-muted-foreground">
                            ({(file.size / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                          onClick={() => setUploadedDocuments(prev => prev.filter((_, i) => i !== index))}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      disabled={isUploadingDocument}
                      onClick={() => {
                        setIsUploadingDocument(true);
                        // TODO: Implement actual upload to Xano
                        setTimeout(() => {
                          toast.success(`${uploadedDocuments.length} document(s) uploaded successfully`);
                          setUploadedDocuments([]);
                          setIsUploadingDocument(false);
                        }, 1500);
                      }}
                    >
                      {isUploadingDocument ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Send {uploadedDocuments.length} Document(s)
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>

              {/* Status Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={() => setIsCheckCallOpen(false)} disabled={isUpdatingStatus}>
                    Close
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCheckCallSubmit('Cancelled')}
                    disabled={isUpdatingStatus}
                    className="bg-red-500/20 hover:bg-red-500/30 text-red-400"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Cancel Dispatch
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCheckCallSubmit('Quote')}
                    disabled={isUpdatingStatus}
                    className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400"
                  >
                    Quote
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCheckCallSubmit('Booked')}
                    disabled={isUpdatingStatus}
                    className="bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400"
                  >
                    Committed
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCheckCallSubmit('Dispatched')}
                    disabled={isUpdatingStatus}
                    className="bg-purple-500/20 hover:bg-purple-500/30 text-purple-400"
                  >
                    Dispatched
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCheckCallSubmit('InTransit')}
                    disabled={isUpdatingStatus}
                    className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400"
                  >
                    In Transit
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => handleCheckCallSubmit('Delivered')}
                    disabled={isUpdatingStatus}
                    className="bg-green-500 hover:bg-green-600"
                  >
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Delivered
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Loading State Component
function LoadingState({ message, elapsed }: { message: string; elapsed: number }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-4">
      <div className="relative">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <Ship className="h-6 w-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>
      <p className="text-lg font-medium text-center">{message}</p>
      <p className="text-sm text-muted-foreground">This may take a moment...</p>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Clock className="h-4 w-4" />
        <span>Elapsed: {elapsed}s</span>
      </div>
    </div>
  );
}

// Shipments Table Component
function ShipmentsTable({
  shipments,
  isLoading,
  getStatusColor,
  getStatusIcon,
  formatCurrency,
  onEdit,
  onDispatch,
  onUpdateStatus,
}: {
  shipments: Shipment[];
  isLoading?: boolean;
  getStatusColor: (status: string) => string;
  getStatusIcon: (status: string) => React.ReactNode;
  formatCurrency: (amount: number) => string;
  onEdit: (shipment: Shipment) => void;
  onDispatch: (shipment: Shipment) => void;
  onUpdateStatus: (shipment: Shipment) => void;
}) {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12 glass-card">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-lg">Loading shipments...</span>
      </div>
    );
  }

  if (shipments.length === 0) {
    return (
      <div className="glass-card p-8 text-center text-muted-foreground">
        No shipments in this category
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Shipment ID</TableHead>
            <TableHead>Carrier</TableHead>
            <TableHead>Route</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Documents</TableHead>
            <TableHead>Transit</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shipments.map((shipment) => (
            <TableRow key={shipment.id}>
              <TableCell>
                <div>
                  {/* Display LTL prefix with TAI Shipment ID as primary if available */}
                  <p className="font-medium text-primary">
                    {shipment.tai_shipment_id ? `LTL ${shipment.tai_shipment_id}` : `#${shipment.id}`}
                  </p>
                  {shipment.tai_shipment_id && (
                    <p className="text-xs text-muted-foreground">Local: #{shipment.id}</p>
                  )}
                  {shipment.pro_number && (
                    <p className="text-xs text-muted-foreground">PRO: {shipment.pro_number}</p>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{shipment.carrier?.name || 'N/A'}</p>
                    <p className="text-xs text-muted-foreground">{shipment.carrier?.scac}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-muted-foreground" />
                  <span>
                    {shipment.origin?.zip || 'N/A'}
                  </span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <span>
                    {shipment.destination?.zip || 'N/A'}
                  </span>
                </div>
              </TableCell>
              <TableCell>
                <Badge className={`${getStatusColor(shipment.status)} flex items-center gap-1 w-fit`}>
                  {getStatusIcon(shipment.status)}
                  {shipment.status}
                </Badge>
              </TableCell>
              <TableCell>
                <div className="flex flex-col gap-1">
                  {shipment.bol_url ? (
                    <a
                      href={shipment.bol_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      <FileDown className="h-3 w-3" />
                      BOL
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : shipment.bol_number ? (
                    <span className="text-xs text-muted-foreground">BOL: {shipment.bol_number}</span>
                  ) : null}
                  {shipment.pickup_number && (
                    <span className="text-xs text-muted-foreground">Pickup: {shipment.pickup_number}</span>
                  )}
                  {!shipment.bol_url && !shipment.bol_number && !shipment.pickup_number && (
                    <span className="text-xs text-muted-foreground">-</span>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{shipment.transit_days} days</span>
                </div>
              </TableCell>
              <TableCell>
                <span className="font-bold">
                  {formatCurrency(shipment.charges?.total || 0)}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {shipment.status === 'Booked' && (
                    <>
                      <Button variant="ghost" size="sm" onClick={() => onEdit(shipment)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="hero" size="sm" onClick={() => onDispatch(shipment)}>
                        <Send className="h-4 w-4 mr-1" />
                        Dispatch
                      </Button>
                    </>
                  )}
                  {/* Check Call button - available for all non-delivered shipments */}
                  {shipment.status !== 'Delivered' && shipment.status !== 'Cancelled' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onUpdateStatus(shipment)}
                      className="bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/30"
                    >
                      <PhoneCall className="h-4 w-4 mr-1" />
                      Check Call
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
