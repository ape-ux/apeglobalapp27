import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Plus,
    Search,
    Filter,
    Download,
    MoreVertical,
    Eye,
    Edit,
    Copy,
    Trash2,
    MapPin,
    ArrowRight,
    FileText
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import StatusBadge from '../components/ui/StatusBadge';
import { mockQuotes } from '../data/mockQuotes';
import type { Quote } from '../types';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { format } from 'date-fns';

type QuoteStatus = 'all' | 'draft' | 'pending' | 'accepted' | 'expired';

export default function QuotesPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<QuoteStatus>('all');
    const [quotes] = useState<Quote[]>(mockQuotes);

    const filteredQuotes = quotes.filter((quote) => {
        const matchesSearch =
            quote.quoteNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
            quote.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            quote.origin.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
            quote.destination.city.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || quote.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const statusCounts = {
        all: quotes.length,
        draft: quotes.filter(q => q.status === 'draft').length,
        pending: quotes.filter(q => q.status === 'pending').length,
        accepted: quotes.filter(q => q.status === 'accepted').length,
        expired: quotes.filter(q => q.status === 'expired').length,
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Quotes</h1>
                    <p className="text-gray-500 mt-1">Manage and track all freight quotes</p>
                </div>
                <Button asChild>
                    <Link to="/quotes/new">
                        <Plus className="h-4 w-4 mr-2" />
                        New Quote
                    </Link>
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col lg:flex-row gap-4">
                        {/* Search */}
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                    placeholder="Search by quote #, customer, or location..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>

                        {/* Filter Buttons */}
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm">
                                <Filter className="h-4 w-4 mr-2" />
                                Filters
                            </Button>
                            <Button variant="outline" size="sm">
                                <Download className="h-4 w-4 mr-2" />
                                Export
                            </Button>
                        </div>
                    </div>

                    {/* Status Tabs */}
                    <div className="flex gap-2 mt-4 overflow-x-auto">
                        {(['all', 'draft', 'pending', 'accepted', 'expired'] as QuoteStatus[]).map((status) => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${statusFilter === status
                                        ? 'bg-primary text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                {status.charAt(0).toUpperCase() + status.slice(1)}
                                <span className="ml-2 text-xs opacity-75">
                                    {statusCounts[status]}
                                </span>
                            </button>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Quotes List */}
            <div className="space-y-4">
                {filteredQuotes.length === 0 ? (
                    <Card>
                        <CardContent className="py-12 text-center">
                            <div className="text-gray-400 mb-4">
                                <FileText className="h-12 w-12 mx-auto" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No quotes found</h3>
                            <p className="text-gray-500 mb-4">
                                {searchTerm || statusFilter !== 'all'
                                    ? 'Try adjusting your filters'
                                    : 'Get started by creating your first quote'}
                            </p>
                            {!searchTerm && statusFilter === 'all' && (
                                <Button asChild>
                                    <Link to="/quotes/new">
                                        <Plus className="h-4 w-4 mr-2" />
                                        Create Quote
                                    </Link>
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                ) : (
                    filteredQuotes.map((quote) => (
                        <QuoteCard key={quote.id} quote={quote} />
                    ))
                )}
            </div>
        </div>
    );
}

function QuoteCard({ quote }: { quote: Quote }) {
    const isExpiringSoon = new Date(quote.validUntil) < new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);

    return (
        <Card className="hover:shadow-card-hover transition-shadow">
            <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                    {/* Left Section */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-3">
                            <Link
                                to={`/quotes/${quote.id}`}
                                className="text-lg font-semibold text-gray-900 hover:text-primary transition-colors"
                            >
                                {quote.quoteNumber}
                            </Link>
                            <StatusBadge variant={quote.status as any}>
                                {quote.status}
                            </StatusBadge>
                            {isExpiringSoon && quote.status === 'pending' && (
                                <span className="text-xs text-amber-600 font-medium">
                                    Expiring Soon
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                            {/* Customer */}
                            <div>
                                <p className="text-gray-500 mb-1">Customer</p>
                                <p className="font-medium text-gray-900">{quote.customerName}</p>
                            </div>

                            {/* Route */}
                            <div className="md:col-span-2">
                                <p className="text-gray-500 mb-1">Route</p>
                                <div className="flex items-center gap-2 font-medium text-gray-900">
                                    <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0" />
                                    <span className="truncate">{quote.origin.city}, {quote.origin.state}</span>
                                    <ArrowRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
                                    <span className="truncate">{quote.destination.city}, {quote.destination.state}</span>
                                </div>
                            </div>

                            {/* Service Type */}
                            <div>
                                <p className="text-gray-500 mb-1">Service</p>
                                <p className="font-medium text-gray-900">
                                    {quote.serviceType.replace('_', ' ').toUpperCase()}
                                </p>
                            </div>

                            {/* Container */}
                            <div>
                                <p className="text-gray-500 mb-1">Container</p>
                                <p className="font-medium text-gray-900">
                                    {quote.containerInfo.size}' {quote.containerInfo.type}
                                </p>
                            </div>

                            {/* Pickup Date */}
                            <div>
                                <p className="text-gray-500 mb-1">Pickup Date</p>
                                <p className="font-medium text-gray-900">
                                    {format(new Date(quote.pickupDate), 'MMM dd, yyyy')}
                                </p>
                            </div>

                            {/* Valid Until */}
                            <div>
                                <p className="text-gray-500 mb-1">Valid Until</p>
                                <p className={`font-medium ${isExpiringSoon ? 'text-amber-600' : 'text-gray-900'}`}>
                                    {format(new Date(quote.validUntil), 'MMM dd, yyyy')}
                                </p>
                            </div>

                            {/* Created */}
                            <div>
                                <p className="text-gray-500 mb-1">Created</p>
                                <p className="font-medium text-gray-900">
                                    {format(new Date(quote.createdAt), 'MMM dd, yyyy')}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Right Section - Price & Actions */}
                    <div className="flex flex-col items-end gap-3">
                        <div className="text-right">
                            <p className="text-2xl font-bold text-primary">
                                ${quote.totalRate.toLocaleString()}
                            </p>
                            <p className="text-sm text-gray-500">
                                {quote.marginPercent}% margin
                            </p>
                        </div>

                        <DropdownMenu.Root>
                            <DropdownMenu.Trigger asChild>
                                <Button variant="outline" size="sm">
                                    <MoreVertical className="h-4 w-4" />
                                </Button>
                            </DropdownMenu.Trigger>

                            <DropdownMenu.Portal>
                                <DropdownMenu.Content
                                    className="min-w-[180px] bg-white rounded-lg shadow-lg border border-gray-200 p-1 z-50"
                                    sideOffset={5}
                                    align="end"
                                >
                                    <DropdownMenu.Item
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded cursor-pointer outline-none"
                                        onSelect={() => { }}
                                    >
                                        <Eye className="h-4 w-4" />
                                        <span>View Details</span>
                                    </DropdownMenu.Item>

                                    <DropdownMenu.Item
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded cursor-pointer outline-none"
                                        onSelect={() => { }}
                                    >
                                        <Edit className="h-4 w-4" />
                                        <span>Edit</span>
                                    </DropdownMenu.Item>

                                    <DropdownMenu.Item
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded cursor-pointer outline-none"
                                        onSelect={() => { }}
                                    >
                                        <Copy className="h-4 w-4" />
                                        <span>Duplicate</span>
                                    </DropdownMenu.Item>

                                    <DropdownMenu.Separator className="h-px bg-gray-100 my-1" />

                                    <DropdownMenu.Item
                                        className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded cursor-pointer outline-none"
                                        onSelect={() => { }}
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        <span>Delete</span>
                                    </DropdownMenu.Item>
                                </DropdownMenu.Content>
                            </DropdownMenu.Portal>
                        </DropdownMenu.Root>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
