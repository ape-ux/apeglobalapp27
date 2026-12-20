import { ContainerDetails } from '@/types/cfs';
import { StatusBadge } from './StatusBadge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Container,
  FileText,
  Printer,
  AlertTriangle,
  ExternalLink,
  Image,
  Clock,
} from 'lucide-react';

interface ContainerDetailModalProps {
  container: ContainerDetails | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface DetailRowProps {
  label: string;
  value: string | number | boolean | undefined | null;
  highlight?: 'success' | 'warning' | 'danger';
  isLink?: boolean;
}

function DetailRow({ label, value, highlight, isLink }: DetailRowProps) {
  const displayValue = value === undefined || value === null || value === '' || value === 'N/A' || value === ' ' 
    ? 'N/A' 
    : typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value);
  
  let valueClass = 'text-foreground font-medium';
  if (displayValue === 'N/A') valueClass = 'text-muted-foreground';
  else if (highlight === 'success') valueClass = 'text-emerald-600 font-semibold';
  else if (highlight === 'warning') valueClass = 'text-amber-600 font-semibold';
  else if (highlight === 'danger') valueClass = 'text-red-600 font-semibold';
  else if (isLink) valueClass = 'text-primary font-medium hover:underline cursor-pointer';

  return (
    <div className="flex justify-between py-2 border-b border-border/50 last:border-0">
      <span className="text-muted-foreground text-sm">{label}</span>
      <span className={`text-sm text-right ${valueClass}`}>{displayValue}</span>
    </div>
  );
}

export function ContainerDetailModal({ container, open, onOpenChange }: ContainerDetailModalProps) {
  if (!container) return null;

  const formatPieces = () => {
    const manifested = container.piecesManifested || container.pieces || 0;
    const received = container.piecesReceived || container.pieces || 0;
    const pallets = container.palletsReceived || container.pieces || 0;
    const pkg = container.packageType || 'PLT';
    return `${manifested} / ${received} ${pkg} / ${pallets} ${pkg}`;
  };

  const getStatusHighlight = (status: string): 'success' | 'warning' | 'danger' | undefined => {
    if (status === 'AVAILABLE' || status === 'Available') return 'success';
    if (status === 'ON_HOLD' || status === 'HOLD') return 'danger';
    return undefined;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="p-6 pb-4 border-b border-border bg-muted/30">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Container className="h-7 w-7 text-primary" />
              <div>
                <DialogTitle className="text-xl font-bold">
                  Container Information
                </DialogTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {container.containerNumber} • {container.cfsLocation}
                </p>
              </div>
            </div>
            <StatusBadge status={container.status} />
          </div>
        </DialogHeader>

        <Tabs defaultValue="master" className="w-full">
          <TabsList className="w-full justify-start border-b border-border rounded-none px-6 bg-transparent h-12">
            <TabsTrigger value="master" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
              Container / Master Details
            </TabsTrigger>
            <TabsTrigger value="hbl" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
              HBL Details
            </TabsTrigger>
            <TabsTrigger value="attachments" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
              Attachments ({container.attachments?.length || 0})
            </TabsTrigger>
            <TabsTrigger value="milestones" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
              Milestones
            </TabsTrigger>
          </TabsList>

          {/* Container / Master Details Tab */}
          <TabsContent value="master" className="p-6 mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Container Information */}
              <div className="space-y-6">
                {/* Container Information Section */}
                <div className="bg-card border border-border rounded-lg overflow-hidden">
                  <div className="bg-primary/10 px-4 py-3 border-b border-border">
                    <h3 className="font-semibold text-primary">Container Information</h3>
                  </div>
                  <div className="p-4 space-y-1">
                    <DetailRow label="Location" value={container.cfsLocation} />
                    <DetailRow label="Container Number" value={container.containerNumber} isLink />
                    <DetailRow label="Master Bill Number" value={container.masterBillNumber} />
                    <DetailRow label="STG Reference Number" value={container.stgReferenceNumber} />
                    <DetailRow label="Vessel Name" value={container.vesselName} />
                    <DetailRow label="Customer Reference" value={container.customerReference || container.consigneeName} />
                    <DetailRow label="Sailed" value={container.sailed} />
                    <DetailRow label="Vessel ETA" value={container.eta} />
                    <DetailRow label="ATA" value={container.ata} />
                  </div>
                </div>

                {/* CFS Cargo Details Section */}
                <div className="bg-card border border-border rounded-lg overflow-hidden">
                  <div className="bg-primary/10 px-4 py-3 border-b border-border">
                    <h3 className="font-semibold text-primary">CFS Cargo Details</h3>
                  </div>
                  <div className="p-4 space-y-1">
                    <DetailRow label="Container Number" value={container.containerNumber} isLink />
                    <DetailRow label="Master Bill of Lading" value={container.masterBillNumber} />
                    <DetailRow label="House Bill of Lading" value={container.houseBillNumber} />
                    <DetailRow label="Tracking Number" value={container.trackingNumber} />
                    <DetailRow label="Pieces (Man/Rec/Plt)" value={formatPieces()} />
                    <DetailRow label="Weight" value={container.weight ? `${container.weight.toLocaleString()} Lbs` : undefined} />
                    <DetailRow label="Volume" value={container.volume ? `${container.volume.toFixed(3)} CBM` : undefined} />
                    <DetailRow label="Headload" value={container.headload} />
                    <DetailRow label="Free Time Expires" value={container.lastFreeDay} highlight="warning" />
                  </div>
                  <div className="px-4 pb-4 flex gap-2">
                    <Button size="sm" variant="outline" className="gap-2">
                      <FileText className="h-4 w-4" />
                      View Notes
                    </Button>
                    <Button size="sm" variant="outline" className="gap-2">
                      <ExternalLink className="h-4 w-4" />
                      GatePass Details
                    </Button>
                  </div>
                </div>

                {/* Warehouse Information */}
                {container.warehouseName && (
                  <div className="bg-card border border-border rounded-lg overflow-hidden">
                    <div className="bg-primary/10 px-4 py-3 border-b border-border">
                      <h3 className="font-semibold text-primary">Warehouse Information</h3>
                    </div>
                    <div className="p-4 space-y-1">
                      <DetailRow label="CFS Name" value={container.warehouseName} />
                      <DetailRow label="Address" value={container.warehouseAddress} />
                      <DetailRow label="City" value={container.warehouseCity} />
                      <DetailRow label="State" value={container.warehouseState} />
                      <DetailRow label="Zipcode" value={container.warehouseZipcode} />
                      <DetailRow label="Phone" value={container.warehousePhone} />
                      <DetailRow label="Email" value={container.warehouseEmail} />
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column - Status & Dates */}
              <div className="space-y-6">
                {/* Status & Key Dates Section */}
                <div className="bg-card border border-border rounded-lg overflow-hidden">
                  <div className="bg-primary/10 px-4 py-3 border-b border-border">
                    <h3 className="font-semibold text-primary">Status & Key Dates</h3>
                  </div>
                  <div className="p-4 space-y-1">
                    <DetailRow 
                      label="Status" 
                      value={container.status?.replace(/_/g, ' ')} 
                      highlight={getStatusHighlight(container.status)}
                    />
                    <DetailRow label="Discharge Date" value={container.dischargeDate} />
                    <DetailRow label="Pier LFD" value={container.pierLfd} />
                    <DetailRow label="Available at Pier" value={container.availableAtPier} />
                    <DetailRow label="Appointment Date & Time" value={container.appointmentDateTime} />
                    <DetailRow label="Dispatched" value={container.dispatched} />
                    <DetailRow label="Outgated" value={container.outgated} />
                    <DetailRow label="Date In" value={container.dateIn} />
                    <DetailRow label="Available at STG" value={container.availabilityDate} />
                    <DetailRow label="LCL Free Time Expires" value={container.lastFreeDay} />
                    <DetailRow label="GO Start Date" value={container.goStartDate} highlight={container.goStartDate ? 'warning' : undefined} />
                    <DetailRow label="Return Empty Date" value={container.returnEmptyDate} />
                  </div>
                </div>

                {/* Pick Up Requirements Section */}
                <div className="bg-card border border-border rounded-lg overflow-hidden">
                  <div className="bg-primary/10 px-4 py-3 border-b border-border">
                    <h3 className="font-semibold text-primary">Pick Up Requirements</h3>
                  </div>
                  <div className="p-4 space-y-1">
                    <DetailRow 
                      label="Status" 
                      value={container.shippingStatus || container.status?.replace(/_/g, ' ')} 
                      highlight={getStatusHighlight(container.shippingStatus || container.status)}
                    />
                    <DetailRow label="Pick Up Number (Job-Lot Number)" value={container.pickUpNumber} />
                    <DetailRow label="Customs Release" value={container.customsStatus} />
                    <DetailRow label="Freight Release" value={container.freightStatus} />
                    <DetailRow label="Delivery Order" value={container.deliveryOrderStatus} />
                    <DetailRow label="Cargo On Hold" value={container.cargoOnHold} highlight={container.cargoOnHold ? 'danger' : undefined} />
                    <DetailRow label="Marks Hold" value={container.marksHold} highlight={container.marksHold ? 'danger' : undefined} />
                    <DetailRow label="Exchange Pallets" value={container.exchangePallets ?? 0} />
                    <DetailRow label="Vessel ETA" value={container.eta} />
                  </div>
                </div>

                {/* Shipping Information Section */}
                <div className="bg-card border border-border rounded-lg overflow-hidden">
                  <div className="bg-primary/10 px-4 py-3 border-b border-border">
                    <h3 className="font-semibold text-primary">Shipping Information</h3>
                  </div>
                  <div className="p-4 grid grid-cols-2 gap-x-8">
                    <div className="space-y-1">
                      <DetailRow label="ATA" value={container.ata} />
                      <DetailRow label="ETA" value={container.eta} />
                      <DetailRow label="Pick Up Agent" value={container.pickUpAgent} />
                      <DetailRow label="Pro Number" value={container.proNumber} />
                      <DetailRow label="Delivery Pro Number" value={container.deliveryProNumber} />
                    </div>
                    <div className="space-y-1">
                      <DetailRow label="Ship Date" value={container.shipDate} />
                      <DetailRow label="Destination" value={container.destination} />
                      <DetailRow label="IT Number" value={container.itNumber} />
                      <DetailRow label="Load Number" value={container.loadNumber} />
                      <DetailRow label="Trailer Number" value={container.trailerNumber} />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-border">
              <Button size="sm" className="bg-primary hover:bg-primary/90">
                <Printer className="h-4 w-4 mr-2" />
                Print Proof of Pickup
              </Button>
              <Button size="sm" variant="outline">View Charges</Button>
              <Button size="sm" variant="outline">ePay Receipt</Button>
              <Button size="sm" variant="outline">Guarantee Charges</Button>
              <Button size="sm" variant="outline">View Notes</Button>
              <Button size="sm" variant="outline">View Outturn Report</Button>
              <Button size="sm" variant="outline" className="gap-2">
                <AlertTriangle className="h-4 w-4" />
                Create Alert
              </Button>
            </div>
          </TabsContent>

          {/* HBL Details Tab */}
          <TabsContent value="hbl" className="p-6 mt-0">
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="bg-primary/10 px-4 py-3 border-b border-border">
                <h3 className="font-semibold text-primary">House Bill of Lading Details</h3>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/50">
                      <TableHead className="font-semibold">AMS HBL Number</TableHead>
                      <TableHead className="font-semibold">HBL Number</TableHead>
                      <TableHead className="font-semibold text-center">Pcs</TableHead>
                      <TableHead className="font-semibold text-center">Pkg</TableHead>
                      <TableHead className="font-semibold text-center">Lbs</TableHead>
                      <TableHead className="font-semibold text-center">Cbm</TableHead>
                      <TableHead className="font-semibold">Description</TableHead>
                      <TableHead className="font-semibold text-center">ITD</TableHead>
                      <TableHead className="font-semibold text-center">HL</TableHead>
                      <TableHead className="font-semibold text-center">Hold</TableHead>
                      <TableHead className="font-semibold text-center">Mks Hld</TableHead>
                      <TableHead className="font-semibold text-center">Hazmat</TableHead>
                      <TableHead className="font-semibold">Ship Date</TableHead>
                      <TableHead className="font-semibold">STG Delivery</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {container.hblDetails && container.hblDetails.length > 0 ? (
                      container.hblDetails.map((hbl, index) => (
                        <TableRow key={index} className="hover:bg-muted/30">
                          <TableCell className="text-primary hover:underline cursor-pointer font-medium">
                            {hbl.amsHblNumber || 'N/A'}
                          </TableCell>
                          <TableCell className="text-primary hover:underline cursor-pointer font-medium">
                            {hbl.hblNumber || 'N/A'}
                          </TableCell>
                          <TableCell className="text-center">{hbl.pieces || 0}</TableCell>
                          <TableCell className="text-center">{hbl.packageType || 'PLT'}</TableCell>
                          <TableCell className="text-center">{hbl.weight?.toLocaleString() || 0}</TableCell>
                          <TableCell className="text-center">{hbl.volume?.toFixed(3) || '0.000'}</TableCell>
                          <TableCell className="max-w-[150px] truncate" title={hbl.description}>{hbl.description || '-'}</TableCell>
                          <TableCell className="text-center font-medium">{hbl.itd || ''}</TableCell>
                          <TableCell className="text-center">{hbl.hl ? '✓' : ''}</TableCell>
                          <TableCell className="text-center">{hbl.hold ? '✓' : ''}</TableCell>
                          <TableCell className="text-center">{hbl.marksHold ? '✓' : ''}</TableCell>
                          <TableCell className="text-center">{hbl.hazmat ? '✓' : ''}</TableCell>
                          <TableCell>{hbl.shipDate?.replace(/\//g, '-') || '-'}</TableCell>
                          <TableCell>{hbl.stgDelivery || '-'}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow className="hover:bg-muted/30">
                        <TableCell className="text-primary hover:underline cursor-pointer font-medium">
                          {container.houseBillNumber || 'N/A'}
                        </TableCell>
                        <TableCell className="text-primary hover:underline cursor-pointer font-medium">
                          {container.houseBillNumber || 'N/A'}
                        </TableCell>
                        <TableCell className="text-center">{container.pieces || 0}</TableCell>
                        <TableCell className="text-center">{container.packageType || 'PLT'}</TableCell>
                        <TableCell className="text-center">{container.weight?.toLocaleString() || 0}</TableCell>
                        <TableCell className="text-center">{container.volume?.toFixed(3) || '0.000'}</TableCell>
                        <TableCell>{container.cargoDescription || '-'}</TableCell>
                        <TableCell className="text-center"></TableCell>
                        <TableCell className="text-center"></TableCell>
                        <TableCell className="text-center"></TableCell>
                        <TableCell className="text-center"></TableCell>
                        <TableCell className="text-center"></TableCell>
                        <TableCell>{container.shipDate || '-'}</TableCell>
                        <TableCell>-</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* HBL Summary */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-muted/30 rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Total Lots</p>
                <p className="text-2xl font-bold text-primary">
                  {container.hblDetails?.length || 1}
                </p>
              </div>
              <div className="bg-muted/30 rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Total Pieces</p>
                <p className="text-2xl font-bold text-primary">
                  {container.hblDetails?.reduce((sum, h) => sum + (h.pieces || 0), 0) || container.pieces || 0}
                </p>
              </div>
              <div className="bg-muted/30 rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Total Weight</p>
                <p className="text-2xl font-bold text-primary">
                  {(container.hblDetails?.reduce((sum, h) => sum + (h.weight || 0), 0) || container.weight || 0).toLocaleString()} Lbs
                </p>
              </div>
              <div className="bg-muted/30 rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Total Volume</p>
                <p className="text-2xl font-bold text-primary">
                  {(container.hblDetails?.reduce((sum, h) => sum + (h.volume || 0), 0) || container.volume || 0).toFixed(3)} CBM
                </p>
              </div>
            </div>
          </TabsContent>

          {/* Attachments Tab */}
          <TabsContent value="attachments" className="p-6 mt-0">
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="bg-primary/10 px-4 py-3 border-b border-border">
                <h3 className="font-semibold text-primary">Container Attachments</h3>
              </div>
              {container.attachments && container.attachments.length > 0 ? (
                <div className="p-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {container.attachments.map((url, index) => (
                    <a 
                      key={index} 
                      href={url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="group relative aspect-square rounded-lg overflow-hidden border border-border hover:border-primary transition-colors"
                    >
                      <img 
                        src={url} 
                        alt={`Attachment ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                          (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                      <div className="hidden absolute inset-0 flex items-center justify-center bg-muted">
                        <Image className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <ExternalLink className="h-6 w-6 text-white" />
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs p-2 text-center">
                        Image {index + 1}
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Image className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No attachments available</p>
                </div>
              )}
            </div>
          </TabsContent>

          {/* Milestones Tab */}
          <TabsContent value="milestones" className="p-6 mt-0">
            <div className="border border-border rounded-lg overflow-hidden">
              <div className="bg-primary/10 px-4 py-3 border-b border-border">
                <h3 className="font-semibold text-primary">Shipment Milestones</h3>
              </div>
              {container.milestones && container.milestones.length > 0 ? (
                <div className="p-4">
                  <div className="space-y-4">
                    {container.milestones.map((milestone, index) => (
                      <div key={index} className="flex gap-4 items-start">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Clock className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 border-b border-border pb-4 last:border-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-primary">{milestone.code}</span>
                            <span className="text-sm text-muted-foreground">
                              {milestone.statusDateTime}
                            </span>
                          </div>
                          <p className="text-foreground mt-1">
                            {milestone.description !== 'null' ? milestone.description : 'Status Update'}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {milestone.city}, {milestone.state}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">No milestones available</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}