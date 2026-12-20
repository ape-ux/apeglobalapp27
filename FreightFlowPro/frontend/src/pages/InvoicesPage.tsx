import { useState } from 'react';
import {
    FileText,
    Search,
    Plus,
    Filter,
    Clock,
    CheckCircle,
    AlertCircle,
    MoreVertical,
    Eye,
    Download,
    Send,
    Printer,
    Calendar
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import KPICard from '../components/ui/KPICard';
import StatusBadge from '../components/ui/StatusBadge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from '../components/ui/dropdown-menu';

type InvoiceStatus = 'all' | 'paid' | 'pending' | 'overdue' | 'draft';

interface Invoice {
    id: string;
    invoiceNumber: string;
    customer: {
        name: string;
        company: string;
    };
    shipmentRef: string;
    status: Exclude<InvoiceStatus, 'all'>;
    amount: number;
    dueDate: string;
    paidDate?: string;
    createdAt: string;
}

const mockInvoices: Invoice[] = [
    {
        id: '1',
        invoiceNumber: 'INV-2025-001',
        customer: { name: 'John Anderson', company: 'Acme Corporation' },
        shipmentRef: 'SHP-2025-001',
        status: 'paid',
        amount: 4500,
        dueDate: '2025-01-20',
        paidDate: '2025-01-18',
        createdAt: '2025-01-15T00:00:00Z'
    },
    {
        id: '2',
        invoiceNumber: 'INV-2025-002',
        customer: { name: 'Sarah Martinez', company: 'Global Trade Inc.' },
        shipmentRef: 'SHP-2025-002',
        status: 'pending',
        amount: 3200,
        dueDate: '2025-01-25',
        createdAt: '2025-01-14T00:00:00Z'
    },
    {
        id: '3',
        invoiceNumber: 'INV-2025-003',
        customer: { name: 'Michael Chen', company: 'Tech Solutions Ltd.' },
        shipmentRef: 'SHP-2025-003',
        status: 'overdue',
        amount: 5800,
        dueDate: '2025-01-10',
        createdAt: '2025-01-05T00:00:00Z'
    },
    {
        id: '4',
        invoiceNumber: 'INV-2025-004',
        customer: { name: 'Lisa Thompson', company: 'Southern Manufacturing' },
        shipmentRef: 'SHP-2025-004',
        status: 'draft',
        amount: 2100,
        dueDate: '2025-01-30',
        createdAt: '2025-01-15T00:00:00Z'
    },
    {
        id: '5',
        invoiceNumber: 'INV-2025-005',
        customer: { name: 'Robert Brown', company: 'East Coast Imports' },
        shipmentRef: 'SHP-2025-005',
        status: 'paid',
        amount: 7250,
        dueDate: '2025-01-15',
        paidDate: '2025-01-14',
        createdAt: '2025-01-10T00:00:00Z'
    },
    {
        id: '6',
        invoiceNumber: 'INV-2025-006',
        customer: { name: 'Emily Watson', company: 'Retail Plus' },
        shipmentRef: 'SHP-2025-006',
        status: 'pending',
        amount: 1850,
        dueDate: '2025-01-28',
        createdAt: '2025-01-13T00:00:00Z'
    }
];

const statusTabs: { value: InvoiceStatus; label: string }[] = [
    { value: 'all', label: 'All Invoices' },
    { value: 'pending', label: 'Pending' },
    { value: 'paid', label: 'Paid' },
    { value: 'overdue', label: 'Overdue' },
    { value: 'draft', label: 'Drafts' }
];

export default function InvoicesPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<InvoiceStatus>('all');
    const [invoices] = useState<Invoice[]>(mockInvoices);

    const filteredInvoices = invoices.filter((invoice) => {
        const matchesSearch =
            invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            invoice.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            invoice.customer.company.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusBadgeVariant = (status: Invoice['status']): 'success' | 'warning' | 'error' | 'info' => {
        switch (status) {
            case 'paid':
                return 'success';
            case 'pending':
                return 'warning';
            case 'overdue':
                return 'error';
            case 'draft':
                return 'info';
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getStatusCount = (status: InvoiceStatus) => {
        if (status === 'all') return invoices.length;
        return invoices.filter((i) => i.status === status).length;
    };

    const totalAmount = invoices.reduce((sum, i) => sum + i.amount, 0);
    const paidAmount = invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.amount, 0);
    const pendingAmount = invoices.filter(i => i.status === 'pending').reduce((sum, i) => sum + i.amount, 0);
    const overdueAmount = invoices.filter(i => i.status === 'overdue').reduce((sum, i) => sum + i.amount, 0);

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Invoices</h1>
                    <p className="text-gray-500 mt-1">Manage billing and payment collection</p>
                </div>
                <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Create Invoice
                </Button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard
                    title="Total Invoiced"
                    value={formatCurrency(totalAmount)}
                    change={12.5}
                    changeType="up"
                    icon={FileText}
                    iconColor="bg-indigo-50 text-indigo-600"
                />
                <KPICard
                    title="Amount Paid"
                    value={formatCurrency(paidAmount)}
                    change={18.2}
                    changeType="up"
                    icon={CheckCircle}
                    iconColor="bg-green-50 text-green-600"
                />
                <KPICard
                    title="Pending Payment"
                    value={formatCurrency(pendingAmount)}
                    change={5.8}
                    changeType="up"
                    icon={Clock}
                    iconColor="bg-amber-50 text-amber-600"
                />
                <KPICard
                    title="Overdue"
                    value={formatCurrency(overdueAmount)}
                    change={3.2}
                    changeType="down"
                    icon={AlertCircle}
                    iconColor="bg-red-50 text-red-600"
                />
            </div>

            {/* Filters and Search */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search invoices..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <Button variant="outline" className="gap-2">
                            <Calendar className="h-4 w-4" />
                            Date Range
                        </Button>
                        <Button variant="outline" className="gap-2">
                            <Filter className="h-4 w-4" />
                            Filters
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Status Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
                {statusTabs.map((tab) => (
                    <button
                        key={tab.value}
                        onClick={() => setStatusFilter(tab.value)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                            statusFilter === tab.value
                                ? 'bg-primary text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        {tab.label} ({getStatusCount(tab.value)})
                    </button>
                ))}
            </div>

            {/* Invoices Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Invoices ({filteredInvoices.length})</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Invoice
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Customer
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Status
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Amount
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Due Date
                                    </th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">
                                        Paid Date
                                    </th>
                                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredInvoices.map((invoice) => (
                                    <tr
                                        key={invoice.id}
                                        className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                                    >
                                        <td className="py-4 px-4">
                                            <div>
                                                <p className="font-semibold text-gray-900">{invoice.invoiceNumber}</p>
                                                <p className="text-sm text-gray-500">Ref: {invoice.shipmentRef}</p>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <div>
                                                <p className="font-medium text-gray-900">{invoice.customer.name}</p>
                                                <p className="text-sm text-gray-500">{invoice.customer.company}</p>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4">
                                            <StatusBadge variant={getStatusBadgeVariant(invoice.status)}>
                                                {invoice.status}
                                            </StatusBadge>
                                        </td>
                                        <td className="py-4 px-4">
                                            <span className="font-semibold text-gray-900">
                                                {formatCurrency(invoice.amount)}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-1 text-sm text-gray-600">
                                                <Calendar className="h-4 w-4" />
                                                <span>{formatDate(invoice.dueDate)}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-4 text-sm text-gray-600">
                                            {invoice.paidDate ? formatDate(invoice.paidDate) : '—'}
                                        </td>
                                        <td className="py-4 px-4">
                                            <div className="flex items-center justify-end">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem className="gap-2">
                                                            <Eye className="h-4 w-4" />
                                                            View Invoice
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem className="gap-2">
                                                            <Download className="h-4 w-4" />
                                                            Download PDF
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem className="gap-2">
                                                            <Printer className="h-4 w-4" />
                                                            Print
                                                        </DropdownMenuItem>
                                                        {invoice.status !== 'paid' && (
                                                            <DropdownMenuItem className="gap-2">
                                                                <Send className="h-4 w-4" />
                                                                Send Reminder
                                                            </DropdownMenuItem>
                                                        )}
                                                        {invoice.status === 'pending' && (
                                                            <DropdownMenuItem className="gap-2 text-green-600">
                                                                <CheckCircle className="h-4 w-4" />
                                                                Mark as Paid
                                                            </DropdownMenuItem>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {filteredInvoices.length === 0 && (
                        <div className="text-center py-12">
                            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">No invoices found matching your criteria</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
