import { useState, useEffect } from 'react';
import { Search, Plus, MoreHorizontal, Loader2, Star, Globe, Phone, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Carrier {
  id: string;
  name: string;
  code: string;
  status: string;
  modes: string[];
  rating_average: number | null;
  on_time_percentage: number | null;
  contact_email: string | null;
  contact_phone: string | null;
  website: string | null;
  api_enabled: boolean | null;
}

export function AdminCarriersTab() {
  const [carriers, setCarriers] = useState<Carrier[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchCarriers();
  }, []);

  const fetchCarriers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('carriers')
        .select('*')
        .order('name');

      if (error) throw error;
      setCarriers(data || []);
    } catch (error) {
      console.error('Error fetching carriers:', error);
      toast.error('Failed to fetch carriers');
    } finally {
      setLoading(false);
    }
  };

  const updateCarrierStatus = async (carrierId: string, status: 'active' | 'inactive' | 'suspended') => {
    try {
      const { error } = await supabase
        .from('carriers')
        .update({ status })
        .eq('id', carrierId);

      if (error) throw error;

      setCarriers(carriers.map(c => c.id === carrierId ? { ...c, status } : c));
      toast.success('Carrier status updated');
    } catch (error) {
      console.error('Error updating carrier:', error);
      toast.error('Failed to update carrier');
    }
  };

  const filteredCarriers = carriers.filter(carrier => {
    return !searchQuery || 
      carrier.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      carrier.code.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      active: 'bg-success/20 text-success',
      inactive: 'bg-muted text-muted-foreground',
      suspended: 'bg-destructive/20 text-destructive',
      pending_approval: 'bg-warning/20 text-warning',
    };
    return <Badge className={styles[status] || 'bg-muted'}>{status.replace('_', ' ')}</Badge>;
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Carrier Management</h2>
          <p className="text-sm text-muted-foreground">{carriers.length} carriers registered</p>
        </div>
        <Button className="bg-primary">
          <Plus className="h-4 w-4 mr-2" />
          Add Carrier
        </Button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search carriers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : carriers.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No carriers found</p>
          <Button className="mt-4 bg-primary">
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Carrier
          </Button>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Carrier</TableHead>
              <TableHead>Modes</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>On-Time %</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>API</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCarriers.map((carrier) => (
              <TableRow key={carrier.id}>
                <TableCell>
                  <div>
                    <p className="font-medium text-foreground">{carrier.name}</p>
                    <p className="text-sm text-muted-foreground font-mono">{carrier.code}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1 flex-wrap">
                    {carrier.modes?.map(mode => (
                      <Badge key={mode} variant="outline" className="text-xs uppercase">{mode}</Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 text-warning fill-warning" />
                    <span>{carrier.rating_average?.toFixed(1) || '-'}</span>
                  </div>
                </TableCell>
                <TableCell>
                  {carrier.on_time_percentage ? `${carrier.on_time_percentage}%` : '-'}
                </TableCell>
                <TableCell>{getStatusBadge(carrier.status)}</TableCell>
                <TableCell>
                  <Badge variant={carrier.api_enabled ? 'default' : 'outline'}>
                    {carrier.api_enabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => updateCarrierStatus(carrier.id, 'active')}>
                        Set Active
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateCarrierStatus(carrier.id, 'inactive')}>
                        Set Inactive
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateCarrierStatus(carrier.id, 'suspended')}>
                        Suspend
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Card>
  );
}
