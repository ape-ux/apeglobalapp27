import { useState } from 'react';
import { Package, Search, Filter, Download, Eye, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export interface CFSInventoryItem {
  id: string;
  lotNumber: string;
  hblNumber: string;
  mblNumber: string;
  containerNumber: string;
  consignee: string;
  shipper: string;
  pieces: number;
  weight: number;
  cbm: number;
  commodity: string;
  receivedDate: string;
  lastFreeDay: string;
  storageStatus: 'free' | 'demurrage' | 'critical';
  cfsLocation: string;
  warehouseZone: string;
  customsStatus: 'cleared' | 'pending' | 'hold';
  pickupReady: boolean;
  daysInStorage: number;
}

// Mock CFS inventory data
const mockInventory: CFSInventoryItem[] = [
  {
    id: 'INV-001',
    lotNumber: 'LOT-2025-0001',
    hblNumber: 'HBL123456',
    mblNumber: 'MBL789012',
    containerNumber: 'MSCU1234567',
    consignee: 'ABC Imports Inc',
    shipper: 'Shanghai Exports Co',
    pieces: 45,
    weight: 2500,
    cbm: 12.5,
    commodity: 'Electronic Components',
    receivedDate: '2025-01-05',
    lastFreeDay: '2025-01-12',
    storageStatus: 'free',
    cfsLocation: 'LAX-CFS',
    warehouseZone: 'Zone A - Row 5',
    customsStatus: 'cleared',
    pickupReady: true,
    daysInStorage: 4,
  },
  {
    id: 'INV-002',
    lotNumber: 'LOT-2025-0002',
    hblNumber: 'HBL234567',
    mblNumber: 'MBL890123',
    containerNumber: 'OOLU2345678',
    consignee: 'Tech Solutions Ltd',
    shipper: 'Shenzhen Manufacturing',
    pieces: 30,
    weight: 1800,
    cbm: 8.2,
    commodity: 'Computer Hardware',
    receivedDate: '2025-01-02',
    lastFreeDay: '2025-01-09',
    storageStatus: 'demurrage',
    cfsLocation: 'LAX-CFS',
    warehouseZone: 'Zone B - Row 2',
    customsStatus: 'cleared',
    pickupReady: true,
    daysInStorage: 7,
  },
  {
    id: 'INV-003',
    lotNumber: 'LOT-2025-0003',
    hblNumber: 'HBL345678',
    mblNumber: 'MBL901234',
    containerNumber: 'CMAU3456789',
    consignee: 'Fashion World Inc',
    shipper: 'Vietnam Textiles',
    pieces: 120,
    weight: 3500,
    cbm: 25.0,
    commodity: 'Garments',
    receivedDate: '2024-12-28',
    lastFreeDay: '2025-01-04',
    storageStatus: 'critical',
    cfsLocation: 'NYC-CFS',
    warehouseZone: 'Zone C - Row 8',
    customsStatus: 'hold',
    pickupReady: false,
    daysInStorage: 12,
  },
  {
    id: 'INV-004',
    lotNumber: 'LOT-2025-0004',
    hblNumber: 'HBL456789',
    mblNumber: 'MBL012345',
    containerNumber: 'HLCU4567890',
    consignee: 'Home Goods Direct',
    shipper: 'India Exports',
    pieces: 80,
    weight: 4200,
    cbm: 18.5,
    commodity: 'Furniture',
    receivedDate: '2025-01-06',
    lastFreeDay: '2025-01-13',
    storageStatus: 'free',
    cfsLocation: 'LAX-CFS',
    warehouseZone: 'Zone A - Row 12',
    customsStatus: 'pending',
    pickupReady: false,
    daysInStorage: 3,
  },
  {
    id: 'INV-005',
    lotNumber: 'LOT-2025-0005',
    hblNumber: 'HBL567890',
    mblNumber: 'MBL123456',
    containerNumber: 'EISU5678901',
    consignee: 'Auto Parts Warehouse',
    shipper: 'Japan Motors',
    pieces: 200,
    weight: 6000,
    cbm: 15.0,
    commodity: 'Automotive Parts',
    receivedDate: '2025-01-04',
    lastFreeDay: '2025-01-11',
    storageStatus: 'free',
    cfsLocation: 'NYC-CFS',
    warehouseZone: 'Zone D - Row 3',
    customsStatus: 'cleared',
    pickupReady: true,
    daysInStorage: 5,
  },
];

const storageStatusColors: Record<string, string> = {
  free: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  demurrage: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  critical: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

const customsStatusColors: Record<string, string> = {
  cleared: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  pending: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  hold: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

export function CFSInventory() {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<CFSInventoryItem | null>(null);

  const filteredInventory = mockInventory.filter(item => {
    const matchesSearch = 
      item.lotNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.hblNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.containerNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.consignee.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesLocation = locationFilter === 'all' || item.cfsLocation === locationFilter;
    const matchesStatus = statusFilter === 'all' || item.storageStatus === statusFilter;
    
    return matchesSearch && matchesLocation && matchesStatus;
  });

  const stats = {
    totalLots: mockInventory.length,
    totalCbm: mockInventory.reduce((acc, item) => acc + item.cbm, 0),
    freeLots: mockInventory.filter(i => i.storageStatus === 'free').length,
    demurrageLots: mockInventory.filter(i => i.storageStatus === 'demurrage').length,
    criticalLots: mockInventory.filter(i => i.storageStatus === 'critical').length,
    readyForPickup: mockInventory.filter(i => i.pickupReady).length,
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <Package className="h-6 w-6 mx-auto text-primary mb-1" />
              <p className="text-2xl font-bold">{stats.totalLots}</p>
              <p className="text-xs text-muted-foreground">Total Lots</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold">{stats.totalCbm.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground">Total CBM</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <CheckCircle className="h-6 w-6 mx-auto text-green-500 mb-1" />
              <p className="text-2xl font-bold">{stats.freeLots}</p>
              <p className="text-xs text-muted-foreground">Free Storage</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <Clock className="h-6 w-6 mx-auto text-yellow-500 mb-1" />
              <p className="text-2xl font-bold">{stats.demurrageLots}</p>
              <p className="text-xs text-muted-foreground">Demurrage</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <AlertTriangle className="h-6 w-6 mx-auto text-red-500 mb-1" />
              <p className="text-2xl font-bold">{stats.criticalLots}</p>
              <p className="text-xs text-muted-foreground">Critical</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{stats.readyForPickup}</p>
              <p className="text-xs text-muted-foreground">Ready to Pick</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            CFS Inventory
          </CardTitle>
          <CardDescription>Track cargo stored at CFS locations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by lot, HBL, container, consignee..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                <SelectItem value="LAX-CFS">LAX-CFS</SelectItem>
                <SelectItem value="NYC-CFS">NYC-CFS</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="free">Free Storage</SelectItem>
                <SelectItem value="demurrage">Demurrage</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              More Filters
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Lot #</TableHead>
                <TableHead>HBL / Container</TableHead>
                <TableHead>Consignee</TableHead>
                <TableHead>Pieces / CBM</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Storage</TableHead>
                <TableHead>Customs</TableHead>
                <TableHead>Pickup</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-mono text-sm">{item.lotNumber}</TableCell>
                  <TableCell>
                    <div className="text-sm">{item.hblNumber}</div>
                    <div className="text-xs text-muted-foreground">{item.containerNumber}</div>
                  </TableCell>
                  <TableCell>{item.consignee}</TableCell>
                  <TableCell>
                    <div className="text-sm">{item.pieces} pcs</div>
                    <div className="text-xs text-muted-foreground">{item.cbm} CBM</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">{item.cfsLocation}</div>
                    <div className="text-xs text-muted-foreground">{item.warehouseZone}</div>
                  </TableCell>
                  <TableCell>{item.daysInStorage}</TableCell>
                  <TableCell>
                    <Badge className={storageStatusColors[item.storageStatus]}>{item.storageStatus}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={customsStatusColors[item.customsStatus]}>{item.customsStatus}</Badge>
                  </TableCell>
                  <TableCell>
                    {item.pickupReady ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <Clock className="h-5 w-5 text-muted-foreground" />
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setSelectedItem(item)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Inventory Details - {selectedItem?.lotNumber}</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">HBL Number</p>
                  <p className="font-medium">{selectedItem.hblNumber}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">MBL Number</p>
                  <p className="font-medium">{selectedItem.mblNumber}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Container</p>
                  <p className="font-medium">{selectedItem.containerNumber}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Consignee</p>
                  <p className="font-medium">{selectedItem.consignee}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Shipper</p>
                  <p className="font-medium">{selectedItem.shipper}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Commodity</p>
                  <p className="font-medium">{selectedItem.commodity}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Pieces / Weight / CBM</p>
                  <p className="font-medium">{selectedItem.pieces} pcs / {selectedItem.weight} kg / {selectedItem.cbm} CBM</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Location</p>
                  <p className="font-medium">{selectedItem.cfsLocation} - {selectedItem.warehouseZone}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Received Date</p>
                  <p className="font-medium">{new Date(selectedItem.receivedDate).toLocaleDateString()}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Last Free Day</p>
                  <p className="font-medium">{new Date(selectedItem.lastFreeDay).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button className="flex-1">Request Pickup</Button>
                <Button variant="outline" className="flex-1">Print Label</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
