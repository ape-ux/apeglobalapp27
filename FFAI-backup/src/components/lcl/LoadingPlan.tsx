import { useState } from 'react';
import { Package, Truck, Calendar, MapPin, Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface LoadingPlanData {
  id: string;
  planName: string;
  route: string;
  pol: string;
  pod: string;
  vessel: string;
  voyage: string;
  etd: string;
  eta: string;
  totalCbm: number;
  usedCbm: number;
  bookings: LoadingPlanBooking[];
  status: 'planning' | 'confirmed' | 'loading' | 'departed' | 'completed';
}

export interface LoadingPlanBooking {
  id: string;
  bookingRef: string;
  shipper: string;
  consignee: string;
  cbm: number;
  weight: number;
  pieces: number;
  commodity: string;
  status: 'pending' | 'confirmed' | 'loaded';
}

// Mock data for loading plans
const mockLoadingPlans: LoadingPlanData[] = [
  {
    id: 'LP-001',
    planName: 'MIA-SANTOS-W25',
    route: 'Miami → Santos',
    pol: 'Miami',
    pod: 'Santos',
    vessel: 'MSC ROSARIA',
    voyage: 'VY2501',
    etd: '2025-01-15',
    eta: '2025-01-28',
    totalCbm: 60,
    usedCbm: 45,
    status: 'loading',
    bookings: [
      { id: 'B1', bookingRef: 'FF-250108-0001', shipper: 'ABC Exports', consignee: 'Santos Import Co', cbm: 12, weight: 2500, pieces: 25, commodity: 'Machinery Parts', status: 'loaded' },
      { id: 'B2', bookingRef: 'FF-250109-0002', shipper: 'Tech Solutions', consignee: 'Brazil Tech', cbm: 8, weight: 1800, pieces: 15, commodity: 'Electronics', status: 'loaded' },
      { id: 'B3', bookingRef: 'FF-250110-0003', shipper: 'Global Trade', consignee: 'SA Distributors', cbm: 15, weight: 3200, pieces: 40, commodity: 'Consumer Goods', status: 'confirmed' },
      { id: 'B4', bookingRef: 'FF-250111-0004', shipper: 'Miami Exports', consignee: 'Rio Imports', cbm: 10, weight: 2100, pieces: 20, commodity: 'Textiles', status: 'pending' },
    ]
  },
  {
    id: 'LP-002',
    planName: 'LA-SHA-W26',
    route: 'Los Angeles → Shanghai',
    pol: 'Los Angeles',
    pod: 'Shanghai',
    vessel: 'COSCO PACIFIC',
    voyage: 'CP2502',
    etd: '2025-01-22',
    eta: '2025-02-08',
    totalCbm: 80,
    usedCbm: 35,
    status: 'planning',
    bookings: [
      { id: 'B5', bookingRef: 'FF-250112-0005', shipper: 'West Coast Trade', consignee: 'Shanghai Corp', cbm: 20, weight: 4500, pieces: 50, commodity: 'Industrial Equipment', status: 'confirmed' },
      { id: 'B6', bookingRef: 'FF-250113-0006', shipper: 'LA Exports', consignee: 'China Imports', cbm: 15, weight: 3000, pieces: 30, commodity: 'Auto Parts', status: 'pending' },
    ]
  },
  {
    id: 'LP-003',
    planName: 'NYC-RTM-W25',
    route: 'New York → Rotterdam',
    pol: 'New York',
    pod: 'Rotterdam',
    vessel: 'MAERSK EDINBURGH',
    voyage: 'ME2503',
    etd: '2025-01-18',
    eta: '2025-01-30',
    totalCbm: 50,
    usedCbm: 48,
    status: 'confirmed',
    bookings: [
      { id: 'B7', bookingRef: 'FF-250114-0007', shipper: 'NY Exporters', consignee: 'Dutch Imports', cbm: 25, weight: 5000, pieces: 60, commodity: 'Chemicals', status: 'confirmed' },
      { id: 'B8', bookingRef: 'FF-250115-0008', shipper: 'East Trade', consignee: 'EU Distributors', cbm: 23, weight: 4800, pieces: 55, commodity: 'Plastics', status: 'confirmed' },
    ]
  },
];

const statusColors: Record<string, string> = {
  planning: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  confirmed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  loading: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  departed: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300',
  completed: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
};

const bookingStatusColors: Record<string, string> = {
  pending: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
  confirmed: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  loaded: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
};

interface LoadingPlanProps {
  consolidationId?: string;
}

export function LoadingPlan({ consolidationId }: LoadingPlanProps) {
  const [selectedPlan, setSelectedPlan] = useState<LoadingPlanData | null>(
    consolidationId ? mockLoadingPlans.find(p => p.planName === consolidationId) || null : null
  );
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Plans</p>
                <p className="text-2xl font-bold">{mockLoadingPlans.length}</p>
              </div>
              <Package className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Bookings</p>
                <p className="text-2xl font-bold">{mockLoadingPlans.reduce((acc, p) => acc + p.bookings.length, 0)}</p>
              </div>
              <Truck className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total CBM</p>
                <p className="text-2xl font-bold">{mockLoadingPlans.reduce((acc, p) => acc + p.usedCbm, 0)}</p>
              </div>
              <Calendar className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Utilization</p>
                <p className="text-2xl font-bold">
                  {Math.round(mockLoadingPlans.reduce((acc, p) => acc + (p.usedCbm / p.totalCbm) * 100, 0) / mockLoadingPlans.length)}%
                </p>
              </div>
              <MapPin className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Loading Plans List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Loading Plans</CardTitle>
              <CardDescription>Manage consolidation loading plans</CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Plan
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Loading Plan</DialogTitle>
                  <DialogDescription>Create a new consolidation loading plan</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Plan Name</Label>
                    <Input placeholder="e.g., MIA-SANTOS-W26" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Port of Loading</Label>
                      <Select>
                        <SelectTrigger><SelectValue placeholder="Select POL" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mia">Miami</SelectItem>
                          <SelectItem value="la">Los Angeles</SelectItem>
                          <SelectItem value="nyc">New York</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Port of Discharge</Label>
                      <Select>
                        <SelectTrigger><SelectValue placeholder="Select POD" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="santos">Santos</SelectItem>
                          <SelectItem value="sha">Shanghai</SelectItem>
                          <SelectItem value="rtm">Rotterdam</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Vessel</Label>
                      <Input placeholder="Vessel name" />
                    </div>
                    <div className="space-y-2">
                      <Label>Voyage</Label>
                      <Input placeholder="Voyage number" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>ETD</Label>
                      <Input type="date" />
                    </div>
                    <div className="space-y-2">
                      <Label>Total CBM</Label>
                      <Input type="number" placeholder="60" />
                    </div>
                  </div>
                  <Button className="w-full" onClick={() => setIsAddDialogOpen(false)}>Create Plan</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Route</TableHead>
                <TableHead>Vessel / Voyage</TableHead>
                <TableHead>ETD</TableHead>
                <TableHead>Utilization</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockLoadingPlans.map((plan) => (
                <TableRow key={plan.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedPlan(plan)}>
                  <TableCell className="font-medium">{plan.planName}</TableCell>
                  <TableCell>{plan.route}</TableCell>
                  <TableCell>{plan.vessel} / {plan.voyage}</TableCell>
                  <TableCell>{new Date(plan.etd).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={(plan.usedCbm / plan.totalCbm) * 100} className="h-2 w-20" />
                      <span className="text-sm text-muted-foreground">{plan.usedCbm}/{plan.totalCbm} CBM</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[plan.status]}>{plan.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedPlan(plan); }}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Selected Plan Details */}
      {selectedPlan && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{selectedPlan.planName} - Booking Details</CardTitle>
                <CardDescription>{selectedPlan.route} | {selectedPlan.vessel} {selectedPlan.voyage}</CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={statusColors[selectedPlan.status]}>{selectedPlan.status}</Badge>
                <Button variant="outline" size="sm" onClick={() => setSelectedPlan(null)}>Close</Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-4 p-4 bg-muted/50 rounded-lg">
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div><span className="text-muted-foreground">ETD:</span> <span className="font-medium">{new Date(selectedPlan.etd).toLocaleDateString()}</span></div>
                <div><span className="text-muted-foreground">ETA:</span> <span className="font-medium">{new Date(selectedPlan.eta).toLocaleDateString()}</span></div>
                <div><span className="text-muted-foreground">Bookings:</span> <span className="font-medium">{selectedPlan.bookings.length}</span></div>
                <div><span className="text-muted-foreground">Space:</span> <span className="font-medium">{selectedPlan.usedCbm}/{selectedPlan.totalCbm} CBM ({Math.round((selectedPlan.usedCbm / selectedPlan.totalCbm) * 100)}%)</span></div>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking Ref</TableHead>
                  <TableHead>Shipper</TableHead>
                  <TableHead>Consignee</TableHead>
                  <TableHead>Commodity</TableHead>
                  <TableHead>CBM</TableHead>
                  <TableHead>Weight</TableHead>
                  <TableHead>Pieces</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {selectedPlan.bookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="font-mono text-sm">{booking.bookingRef}</TableCell>
                    <TableCell>{booking.shipper}</TableCell>
                    <TableCell>{booking.consignee}</TableCell>
                    <TableCell>{booking.commodity}</TableCell>
                    <TableCell>{booking.cbm}</TableCell>
                    <TableCell>{booking.weight} kg</TableCell>
                    <TableCell>{booking.pieces}</TableCell>
                    <TableCell>
                      <Badge className={bookingStatusColors[booking.status]}>{booking.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm"><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="sm"><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
