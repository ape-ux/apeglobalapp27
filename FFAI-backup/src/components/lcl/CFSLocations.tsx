import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Package, ExternalLink, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export interface CFSLocationData {
  id: string;
  code: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
  email: string;
  operatingHours: string;
  services: string[];
  currentInventory: number;
  capacity: number;
  status: 'operational' | 'limited' | 'closed';
  coordinates?: { lat: number; lng: number };
}

// Mock CFS locations data
const mockLocations: CFSLocationData[] = [
  {
    id: 'CFS-LAX',
    code: 'LAX-CFS',
    name: 'Los Angeles CFS Terminal',
    address: '2500 E Olympic Blvd',
    city: 'Los Angeles',
    state: 'CA',
    zipCode: '90023',
    country: 'USA',
    phone: '+1 (310) 555-0100',
    email: 'lax-ops@freightflow.com',
    operatingHours: 'Mon-Fri: 7:00 AM - 5:00 PM, Sat: 8:00 AM - 12:00 PM',
    services: ['Import Deconsolidation', 'Export Consolidation', 'Transloading', 'Warehousing', 'Customs Exam'],
    currentInventory: 450,
    capacity: 600,
    status: 'operational',
  },
  {
    id: 'CFS-NYC',
    code: 'NYC-CFS',
    name: 'New York/New Jersey CFS',
    address: '1100 Port Newark Blvd',
    city: 'Newark',
    state: 'NJ',
    zipCode: '07114',
    country: 'USA',
    phone: '+1 (973) 555-0200',
    email: 'nyc-ops@freightflow.com',
    operatingHours: 'Mon-Fri: 6:00 AM - 6:00 PM, Sat: 7:00 AM - 1:00 PM',
    services: ['Import Deconsolidation', 'Export Consolidation', 'Cross-docking', 'Warehousing', 'USDA Exam'],
    currentInventory: 380,
    capacity: 500,
    status: 'operational',
  },
  {
    id: 'CFS-MIA',
    code: 'MIA-CFS',
    name: 'Miami CFS Gateway',
    address: '7800 NW 25th Street',
    city: 'Miami',
    state: 'FL',
    zipCode: '33122',
    country: 'USA',
    phone: '+1 (305) 555-0300',
    email: 'mia-ops@freightflow.com',
    operatingHours: 'Mon-Fri: 7:00 AM - 5:00 PM',
    services: ['Import Deconsolidation', 'Export Consolidation', 'Perishables Handling', 'Warehousing'],
    currentInventory: 180,
    capacity: 300,
    status: 'operational',
  },
  {
    id: 'CFS-HOU',
    code: 'HOU-CFS',
    name: 'Houston CFS Center',
    address: '4500 Clinton Drive',
    city: 'Houston',
    state: 'TX',
    zipCode: '77020',
    country: 'USA',
    phone: '+1 (713) 555-0400',
    email: 'hou-ops@freightflow.com',
    operatingHours: 'Mon-Fri: 6:00 AM - 4:00 PM',
    services: ['Import Deconsolidation', 'Export Consolidation', 'Hazmat Handling', 'Warehousing'],
    currentInventory: 120,
    capacity: 250,
    status: 'limited',
  },
  {
    id: 'CFS-CHI',
    code: 'CHI-CFS',
    name: 'Chicago Inland CFS',
    address: '6700 W 73rd Street',
    city: 'Bedford Park',
    state: 'IL',
    zipCode: '60638',
    country: 'USA',
    phone: '+1 (708) 555-0500',
    email: 'chi-ops@freightflow.com',
    operatingHours: 'Mon-Fri: 7:00 AM - 4:00 PM',
    services: ['Import Deconsolidation', 'Rail Transfer', 'Transloading', 'Warehousing'],
    currentInventory: 200,
    capacity: 400,
    status: 'operational',
  },
  {
    id: 'CFS-SEA',
    code: 'SEA-CFS',
    name: 'Seattle CFS Terminal',
    address: '2900 E Marginal Way S',
    city: 'Seattle',
    state: 'WA',
    zipCode: '98134',
    country: 'USA',
    phone: '+1 (206) 555-0600',
    email: 'sea-ops@freightflow.com',
    operatingHours: 'Mon-Fri: 6:00 AM - 3:00 PM',
    services: ['Import Deconsolidation', 'Export Consolidation', 'Warehousing'],
    currentInventory: 90,
    capacity: 200,
    status: 'operational',
  },
];

const statusColors: Record<string, string> = {
  operational: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  limited: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  closed: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

export function CFSLocations() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState<CFSLocationData | null>(null);

  const filteredLocations = mockLocations.filter(loc =>
    loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    loc.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
    loc.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalCapacity = mockLocations.reduce((acc, loc) => acc + loc.capacity, 0);
  const totalInventory = mockLocations.reduce((acc, loc) => acc + loc.currentInventory, 0);

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Locations</p>
                <p className="text-2xl font-bold">{mockLocations.length}</p>
              </div>
              <MapPin className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Operational</p>
                <p className="text-2xl font-bold text-green-600">{mockLocations.filter(l => l.status === 'operational').length}</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                <div className="h-3 w-3 rounded-full bg-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Inventory</p>
                <p className="text-2xl font-bold">{totalInventory} CBM</p>
              </div>
              <Package className="h-8 w-8 text-primary opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Utilization</p>
                <p className="text-2xl font-bold">{Math.round((totalInventory / totalCapacity) * 100)}%</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                {Math.round((totalInventory / totalCapacity) * 100)}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex gap-4">
        <div className="flex-1 relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by location name, city, or code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Locations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredLocations.map((location) => (
          <Card 
            key={location.id} 
            className={`cursor-pointer transition-all hover:shadow-md ${selectedLocation?.id === location.id ? 'ring-2 ring-primary' : ''}`}
            onClick={() => setSelectedLocation(location)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <div>
                  <Badge className={statusColors[location.status]} variant="secondary">
                    {location.status}
                  </Badge>
                  <CardTitle className="text-lg mt-2">{location.name}</CardTitle>
                  <CardDescription>{location.code}</CardDescription>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-2 text-sm">
                <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                <span>{location.address}, {location.city}, {location.state} {location.zipCode}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{location.phone}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs">{location.operatingHours}</span>
              </div>
              <div className="pt-2">
                <div className="flex justify-between text-xs text-muted-foreground mb-1">
                  <span>Capacity Utilization</span>
                  <span>{location.currentInventory} / {location.capacity} CBM</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${(location.currentInventory / location.capacity) * 100}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Selected Location Details */}
      {selectedLocation && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{selectedLocation.name}</CardTitle>
                <CardDescription>{selectedLocation.address}, {selectedLocation.city}, {selectedLocation.state} {selectedLocation.zipCode}</CardDescription>
              </div>
              <Badge className={statusColors[selectedLocation.status]}>{selectedLocation.status}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-4">
                <h4 className="font-semibold">Contact Information</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedLocation.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedLocation.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedLocation.operatingHours}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="font-semibold">Services Offered</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedLocation.services.map((service, idx) => (
                    <Badge key={idx} variant="outline">{service}</Badge>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <h4 className="font-semibold">Capacity</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Current Inventory</span>
                    <span className="font-medium">{selectedLocation.currentInventory} CBM</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Capacity</span>
                    <span className="font-medium">{selectedLocation.capacity} CBM</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Available Space</span>
                    <span className="font-medium text-green-600">{selectedLocation.capacity - selectedLocation.currentInventory} CBM</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <Button>
                <Package className="h-4 w-4 mr-2" />
                View Inventory
              </Button>
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" />
                Get Directions
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
