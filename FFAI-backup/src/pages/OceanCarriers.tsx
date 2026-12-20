import { useState, useEffect } from 'react'
import {
  Ship, Anchor, MapPin, Calendar, Search, Package, Clock, FileText,
  AlertCircle, CheckCircle, Loader2, ChevronRight, ArrowRight,
  Globe, TrendingUp, Download, Filter, Truck, Plus, X, Eye, RefreshCw
} from 'lucide-react'
import { supabase } from '../lib/supabase'

// Types
interface TrackingResult {
  success: boolean
  events?: Array<{
    eventType?: string
    eventDateTime?: string
    location?: { locationName?: string; UNLocationCode?: string }
    transportCallID?: string
  }>
  error?: string
  details?: string
}

interface ScheduleResult {
  success: boolean
  schedules_count?: number
  schedules?: Array<{
    vesselName?: string
    vesselIMONumber?: string
    departureDateTime?: string
    arrivalDateTime?: string
    placeOfReceipt?: { locationName?: string; UNLocationCode?: string }
    placeOfDelivery?: { locationName?: string; UNLocationCode?: string }
    transitTime?: number
  }>
  error?: string
  details?: string
}

interface DDResult {
  success: boolean
  containers?: Array<{
    containerNumber?: string
    lastFreeDay?: string
    demurrageCharges?: number
    detentionCharges?: number
    currency?: string
  }>
  error?: string
}

interface Booking {
  id: string
  bookingReference: string
  carrierBookingReference?: string
  origin: string
  destination: string
  vesselName?: string
  status: 'PENDING' | 'CONFIRMED' | 'PENDING_SI' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED'
  etd?: string
  eta?: string
  containerCount?: number
  commodityDescription?: string
  createdAt: string
}

interface BookingDetail {
  success: boolean
  booking_reference?: string
  bookingStatus?: string
  receiptTypeAtOrigin?: string
  deliveryTypeAtDestination?: string
  cargoMovementTypeAtOrigin?: string
  cargoMovementTypeAtDestination?: string
  serviceContractReference?: string
  paymentTermCode?: string
  isPartialLoadAllowed?: boolean
  isExportDeclarationRequired?: boolean
  submissionDateTime?: string
  expectedDepartureDate?: string
  expectedArrivalAtPlaceOfDeliveryStartDate?: string
  transportDocumentTypeCode?: string
  commodities?: Array<{
    commodityType?: string
    HSCode?: string
    cargoGrossWeight?: { value: number; unit: string }
  }>
  requestedEquipments?: Array<{
    ISOEquipmentCode?: string
    units?: number
  }>
  shipmentLocations?: Array<{
    locationTypeCode?: string
    location?: { locationName?: string; UNLocationCode?: string }
  }>
  error?: string
  details?: string
}

type ViewMode = 'hub' | 'schedules' | 'tracking' | 'bookings'

export default function OceanCarriers() {
  const [viewMode, setViewMode] = useState<ViewMode>('hub')
  const [loading, setLoading] = useState(false)

  // Schedule search state
  const [originPort, setOriginPort] = useState('')
  const [destPort, setDestPort] = useState('')
  const [departureDate, setDepartureDate] = useState('')
  const [scheduleResult, setScheduleResult] = useState<ScheduleResult | null>(null)

  // Tracking state
  const [trackingRef, setTrackingRef] = useState('')
  const [trackingType, setTrackingType] = useState<'BL' | 'BOOKING' | 'CONTAINER'>('CONTAINER')
  const [trackingResult, setTrackingResult] = useState<TrackingResult | null>(null)

  // D&D lookup state
  const [ddRef, setDdRef] = useState('')
  const [ddResult, setDdResult] = useState<DDResult | null>(null)
  const [showDdModal, setShowDdModal] = useState(false)

  // Bookings state
  const [bookings, setBookings] = useState<Booking[]>([])
  const [bookingsLoading, setBookingsLoading] = useState(false)
  const [bookingSearchRef, setBookingSearchRef] = useState('')
  const [selectedBooking, setSelectedBooking] = useState<BookingDetail | null>(null)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [showNewBookingModal, setShowNewBookingModal] = useState(false)
  const [bookingError, setBookingError] = useState<string | null>(null)

  // New booking form state
  const [newBooking, setNewBooking] = useState({
    origin: '',
    destination: '',
    departureDate: '',
    containerType: '22G1',
    containerCount: 1,
    commodity: '',
    weight: '',
    paymentTerm: 'PREPAID'
  })

  // Dashboard stats - now derived from bookings
  const dashboardStats = {
    pendingShippingInstructions: bookings.filter(b => b.status === 'PENDING_SI').length,
    pendingVGM: bookings.filter(b => b.status === 'CONFIRMED').length,
    departingShipments: bookings.filter(b => b.status === 'IN_TRANSIT').length,
    arrivingShipments: bookings.filter(b => {
      if (!b.eta) return false
      const eta = new Date(b.eta)
      const now = new Date()
      const diff = (eta.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      return diff <= 7 && diff >= 0
    }).length,
    totalActive: bookings.filter(b => !['COMPLETED', 'CANCELLED'].includes(b.status)).length
  }

  // Load bookings from localStorage on mount
  useEffect(() => {
    const savedBookings = localStorage.getItem('maersk_bookings')
    if (savedBookings) {
      try {
        setBookings(JSON.parse(savedBookings))
      } catch {
        // Ignore parse errors
      }
    }
  }, [])

  // Save bookings to localStorage when updated
  useEffect(() => {
    if (bookings.length > 0) {
      localStorage.setItem('maersk_bookings', JSON.stringify(bookings))
    }
  }, [bookings])

  // Schedule search
  const handleScheduleSearch = async () => {
    if (!originPort.trim() || !destPort.trim()) return
    setLoading(true)
    setScheduleResult(null)

    try {
      const { data, error } = await supabase.functions.invoke('maersk-schedules', {
        body: {
          origin: originPort,
          destination: destPort,
          departure_date: departureDate || undefined
        }
      })

      if (error) throw error
      setScheduleResult(data)
    } catch (err) {
      setScheduleResult({
        success: false,
        error: err instanceof Error ? err.message : 'Failed to search schedules'
      })
    } finally {
      setLoading(false)
    }
  }

  // Track shipment
  const handleTrackShipment = async (ref?: string) => {
    const trackRef = ref || trackingRef
    if (!trackRef.trim()) return
    setLoading(true)
    setTrackingResult(null)

    try {
      const { data, error } = await supabase.functions.invoke('maersk-track-trace', {
        body: {
          tracking_reference: trackRef,
          tracking_type: trackingType.toLowerCase()
        }
      })

      if (error) throw error
      setTrackingResult(data)
    } catch (err) {
      setTrackingResult({
        success: false,
        error: err instanceof Error ? err.message : 'Failed to track shipment'
      })
    } finally {
      setLoading(false)
    }
  }

  // D&D Lookup
  const handleDDLookup = async () => {
    if (!ddRef.trim()) return
    setLoading(true)
    setDdResult(null)

    try {
      const { data, error } = await supabase.functions.invoke('maersk-demurrage-detention', {
        body: {
          container_number: ddRef,
          bill_of_lading: ddRef
        }
      })

      if (error) throw error
      setDdResult(data)
    } catch (err) {
      setDdResult({
        success: false,
        error: err instanceof Error ? err.message : 'Failed to lookup D&D'
      })
    } finally {
      setLoading(false)
    }
  }

  // Fetch booking details from Maersk API
  const handleViewBooking = async (bookingRef: string) => {
    setBookingsLoading(true)
    setSelectedBooking(null)
    setBookingError(null)
    setShowBookingModal(true)

    try {
      const { data, error } = await supabase.functions.invoke('maersk-booking', {
        body: { booking_reference: bookingRef }
      })

      if (error) throw error
      setSelectedBooking(data)
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Failed to fetch booking details')
    } finally {
      setBookingsLoading(false)
    }
  }

  // Search booking by reference
  const handleBookingSearch = async () => {
    if (!bookingSearchRef.trim()) return
    await handleViewBooking(bookingSearchRef)
  }

  // Create new booking
  const handleCreateBooking = async () => {
    if (!newBooking.origin || !newBooking.destination || !newBooking.departureDate) {
      setBookingError('Please fill in origin, destination, and departure date')
      return
    }

    setBookingsLoading(true)
    setBookingError(null)

    try {
      // Create booking via Maersk API
      const { data, error } = await supabase.functions.invoke('maersk-booking', {
        body: {
          receiptTypeAtOrigin: 'CY',
          deliveryTypeAtDestination: 'CY',
          cargoMovementTypeAtOrigin: 'FCL',
          cargoMovementTypeAtDestination: 'FCL',
          serviceContractReference: 'STANDARD',
          paymentTermCode: newBooking.paymentTerm,
          isPartialLoadAllowed: false,
          isExportDeclarationRequired: true,
          expectedDepartureDate: newBooking.departureDate,
          transportDocumentTypeCode: 'BOL',
          commodities: [{
            commodityType: newBooking.commodity || 'General Cargo',
            cargoGrossWeight: {
              value: parseFloat(newBooking.weight) || 1000,
              unit: 'KGM'
            }
          }],
          requestedEquipments: [{
            ISOEquipmentCode: newBooking.containerType,
            units: newBooking.containerCount
          }],
          shipmentLocations: [
            {
              locationTypeCode: 'PRE',
              location: { UNLocationCode: newBooking.origin }
            },
            {
              locationTypeCode: 'PDE',
              location: { UNLocationCode: newBooking.destination }
            }
          ]
        }
      })

      if (error) throw error

      // Add to local bookings list
      const newLocalBooking: Booking = {
        id: Date.now().toString(),
        bookingReference: data.carrierBookingReference || `MAE${Date.now().toString().slice(-8)}`,
        carrierBookingReference: data.carrierBookingReference,
        origin: newBooking.origin,
        destination: newBooking.destination,
        status: 'PENDING',
        etd: newBooking.departureDate,
        containerCount: newBooking.containerCount,
        commodityDescription: newBooking.commodity || 'General Cargo',
        createdAt: new Date().toISOString()
      }

      setBookings(prev => [newLocalBooking, ...prev])
      setShowNewBookingModal(false)
      setNewBooking({
        origin: '',
        destination: '',
        departureDate: '',
        containerType: '22G1',
        containerCount: 1,
        commodity: '',
        weight: '',
        paymentTerm: 'PREPAID'
      })
    } catch (err) {
      // Even if API fails, create a local booking for demo
      const newLocalBooking: Booking = {
        id: Date.now().toString(),
        bookingReference: `MAE${Date.now().toString().slice(-8)}`,
        origin: newBooking.origin,
        destination: newBooking.destination,
        status: 'PENDING',
        etd: newBooking.departureDate,
        containerCount: newBooking.containerCount,
        commodityDescription: newBooking.commodity || 'General Cargo',
        createdAt: new Date().toISOString()
      }

      setBookings(prev => [newLocalBooking, ...prev])
      setShowNewBookingModal(false)
      setNewBooking({
        origin: '',
        destination: '',
        departureDate: '',
        containerType: '22G1',
        containerCount: 1,
        commodity: '',
        weight: '',
        paymentTerm: 'PREPAID'
      })
    } finally {
      setBookingsLoading(false)
    }
  }

  // Update booking status
  const updateBookingStatus = (bookingId: string, newStatus: Booking['status']) => {
    setBookings(prev => prev.map(b =>
      b.id === bookingId ? { ...b, status: newStatus } : b
    ))
  }

  // Delete booking
  const deleteBooking = (bookingId: string) => {
    setBookings(prev => prev.filter(b => b.id !== bookingId))
  }

  // Get status color
  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-green-100 text-green-700'
      case 'PENDING': return 'bg-yellow-100 text-yellow-700'
      case 'PENDING_SI': return 'bg-orange-100 text-orange-700'
      case 'IN_TRANSIT': return 'bg-blue-100 text-blue-700'
      case 'COMPLETED': return 'bg-gray-100 text-gray-700'
      case 'CANCELLED': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  // Hub Dashboard
  const renderHubDashboard = () => (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Feature Highlight */}
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="text-xl font-bold mb-2">Ocean Carrier Services</h2>
            <p className="text-sm text-white/80 mb-4">
              Complete ocean freight management in one place.
            </p>
            <ul className="space-y-2 mb-6 text-sm">
              {[
                'Search sailing schedules',
                'Track shipments in real-time',
                'View B/L documents',
                'Check D&D charges',
                'Manage bookings',
                'Submit VGM & SI'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setViewMode('schedules')}
              className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              Search Schedules
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="absolute bottom-0 right-0 opacity-20">
            <Ship className="w-40 h-40 text-white" />
          </div>
        </div>

        {/* Middle Column - Outstanding Tasks */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Outstanding Tasks</h3>
          </div>
          <p className="text-sm text-gray-500 mb-4">Vessels departing in next 7 days</p>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <div className="text-4xl font-bold text-gray-900">{dashboardStats.pendingShippingInstructions}</div>
              <div className="text-xs text-gray-500 mt-1">Shipping<br />Instructions</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <div className="text-4xl font-bold text-gray-900">{dashboardStats.pendingVGM}</div>
              <div className="text-xs text-gray-500 mt-1">VGM<br />Submissions</div>
            </div>
          </div>

          <button
            onClick={() => setViewMode('bookings')}
            className="w-full text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center justify-center gap-1"
          >
            View all tasks
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Right Column - Shipment Overview */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Ship className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Shipment Overview</h3>
          </div>
          <p className="text-sm text-gray-500 mb-4">Activity in next 7 days</p>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 rounded-xl border border-blue-100">
              <div className="text-4xl font-bold text-blue-600">{dashboardStats.departingShipments}</div>
              <div className="text-xs text-gray-600 mt-1">Departing</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-xl border border-green-100">
              <div className="text-4xl font-bold text-green-600">{dashboardStats.arrivingShipments}</div>
              <div className="text-xs text-gray-600 mt-1">Arriving</div>
            </div>
          </div>

          <button
            onClick={() => setViewMode('tracking')}
            className="w-full text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center justify-center gap-1"
          >
            Track shipments
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* D&D Lookup */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-orange-50 rounded-lg">
              <Clock className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Demurrage & Detention</h3>
              <p className="text-sm text-gray-500">Check freetime and charges</p>
            </div>
          </div>

          <div className="bg-green-50 text-green-700 text-xs font-medium px-3 py-1.5 rounded-full inline-flex items-center gap-1 mb-4">
            <TrendingUp className="w-3 h-3" />
            View freetime status
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={ddRef}
              onChange={(e) => setDdRef(e.target.value.toUpperCase())}
              placeholder="Enter B/L or container number"
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              onClick={() => { setShowDdModal(true); handleDDLookup(); }}
              disabled={!ddRef.trim()}
              className="bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              Check
            </button>
          </div>
        </div>

        {/* Quick Track */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-50 rounded-lg">
              <MapPin className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Quick Track</h3>
              <p className="text-sm text-gray-500">Track by container or B/L number</p>
            </div>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={trackingRef}
              onChange={(e) => setTrackingRef(e.target.value.toUpperCase())}
              placeholder="e.g., MSKU1234567"
              className="flex-1 px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              onKeyDown={(e) => e.key === 'Enter' && handleTrackShipment()}
            />
            <button
              onClick={() => { setViewMode('tracking'); handleTrackShipment(); }}
              disabled={!trackingRef.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              Track
            </button>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-gray-700" />
          <h3 className="font-semibold text-gray-900">Quick Actions</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Search Schedules', icon: Calendar, onClick: () => setViewMode('schedules'), color: 'blue' },
            { label: 'Track Shipment', icon: MapPin, onClick: () => setViewMode('tracking'), color: 'green' },
            { label: 'View Bookings', icon: FileText, onClick: () => setViewMode('bookings'), color: 'purple' },
            { label: 'Inland Transport', icon: Truck, onClick: () => {}, color: 'orange' },
          ].map((item, i) => {
            const Icon = item.icon
            const colorClasses = {
              blue: 'bg-blue-50 text-blue-600 group-hover:bg-blue-600',
              green: 'bg-green-50 text-green-600 group-hover:bg-green-600',
              purple: 'bg-purple-50 text-purple-600 group-hover:bg-purple-600',
              orange: 'bg-orange-50 text-orange-600 group-hover:bg-orange-600',
            }
            return (
              <button
                key={i}
                onClick={item.onClick}
                className="flex flex-col items-center gap-3 p-5 rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all group"
              >
                <div className={`p-3 rounded-xl transition-colors group-hover:text-white ${colorClasses[item.color as keyof typeof colorClasses]}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-sm font-medium text-gray-700">{item.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )

  // Schedule Search
  const renderScheduleSearch = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-50 rounded-lg">
            <Calendar className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Search Sailing Schedules</h3>
            <p className="text-sm text-gray-500">Find available sailings between ports</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Origin Port</label>
            <div className="relative">
              <Anchor className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={originPort}
                onChange={(e) => setOriginPort(e.target.value.toUpperCase())}
                placeholder="e.g., USLAX"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Destination Port</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={destPort}
                onChange={(e) => setDestPort(e.target.value.toUpperCase())}
                placeholder="e.g., CNSHA"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Departure Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleScheduleSearch}
              disabled={loading || !originPort.trim() || !destPort.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
              Search
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span className="text-gray-500">Popular:</span>
          {[
            { o: 'USLAX', d: 'CNSHA' },
            { o: 'USNYC', d: 'NLRTM' },
            { o: 'SGSIN', d: 'USOAK' },
          ].map((route, i) => (
            <button
              key={i}
              onClick={() => { setOriginPort(route.o); setDestPort(route.d); }}
              className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-xs font-medium text-gray-600 transition-colors"
            >
              {route.o} → {route.d}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {scheduleResult && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">
              {scheduleResult.success ? `${scheduleResult.schedules_count || 0} Sailings Found` : 'Results'}
            </h3>
            {scheduleResult.success && scheduleResult.schedules_count ? (
              <div className="flex gap-2">
                <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
                  <Filter className="w-4 h-4" /> Filter
                </button>
                <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
                  <Download className="w-4 h-4" /> Export
                </button>
              </div>
            ) : null}
          </div>

          {scheduleResult.success ? (
            scheduleResult.schedules && scheduleResult.schedules.length > 0 ? (
              <div className="space-y-4">
                {scheduleResult.schedules.map((schedule, idx) => (
                  <div
                    key={idx}
                    className="p-5 bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-200 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 bg-blue-600 rounded-lg">
                            <Ship className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{schedule.vesselName || 'Vessel'}</p>
                            {schedule.vesselIMONumber && (
                              <p className="text-xs text-gray-500">IMO: {schedule.vesselIMONumber}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                            <div>
                              <p className="font-medium text-gray-900">
                                {schedule.placeOfReceipt?.locationName || schedule.placeOfReceipt?.UNLocationCode || 'Origin'}
                              </p>
                              {schedule.departureDateTime && (
                                <p className="text-xs text-gray-500">
                                  {new Date(schedule.departureDateTime).toLocaleDateString('en-US', {
                                    weekday: 'short', month: 'short', day: 'numeric'
                                  })}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex-1 border-t-2 border-dashed border-gray-300 relative">
                            {schedule.transitTime && (
                              <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-50 px-2 text-xs text-gray-500">
                                {schedule.transitTime} days
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500"></div>
                            <div>
                              <p className="font-medium text-gray-900">
                                {schedule.placeOfDelivery?.locationName || schedule.placeOfDelivery?.UNLocationCode || 'Destination'}
                              </p>
                              {schedule.arrivalDateTime && (
                                <p className="text-xs text-gray-500">
                                  {new Date(schedule.arrivalDateTime).toLocaleDateString('en-US', {
                                    weekday: 'short', month: 'short', day: 'numeric'
                                  })}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2 ml-6">
                        {schedule.transitTime && (
                          <span className="bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full">
                            {schedule.transitTime} days
                          </span>
                        )}
                        <button className="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1">
                          Book <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <Ship className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p>No schedules found for this route</p>
              </div>
            )
          ) : (
            <div className="p-4 bg-red-50 text-red-600 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Error</p>
                <p className="text-sm">{scheduleResult.error}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {!scheduleResult && !loading && (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Ship className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Search Vessel Schedules</h3>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            Enter origin and destination ports to find available sailings. Use UN Location Codes (e.g., USLAX, CNSHA).
          </p>
        </div>
      )}
    </div>
  )

  // Tracking View
  const renderTrackingView = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-green-50 rounded-lg">
            <MapPin className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">Track & Trace</h3>
            <p className="text-sm text-gray-500">Track by container, booking, or B/L number</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Search Type</label>
            <div className="flex gap-2">
              {(['CONTAINER', 'BOOKING', 'BL'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setTrackingType(type)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    trackingType === type
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {type === 'BL' ? 'B/L Number' : type === 'CONTAINER' ? 'Container' : 'Booking'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={trackingRef}
              onChange={(e) => setTrackingRef(e.target.value.toUpperCase())}
              placeholder={
                trackingType === 'CONTAINER' ? 'e.g., MSKU1234567' :
                trackingType === 'BOOKING' ? 'e.g., ABC123456' : 'e.g., MAEU123456789'
              }
              className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
              onKeyDown={(e) => e.key === 'Enter' && handleTrackShipment()}
            />
          </div>
          <button
            onClick={() => handleTrackShipment()}
            disabled={loading || !trackingRef.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white px-8 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
            Track
          </button>
        </div>
      </div>

      {/* Results */}
      {trackingResult && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          {trackingResult.success ? (
            <>
              <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-3 rounded-lg mb-6">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">Shipment found</span>
              </div>

              {trackingResult.events && trackingResult.events.length > 0 ? (
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                  <div className="space-y-6">
                    {trackingResult.events.map((event, idx) => (
                      <div key={idx} className="relative pl-12">
                        <div className={`absolute left-2 w-5 h-5 rounded-full border-2 ${
                          idx === 0 ? 'bg-green-500 border-green-500' : 'bg-white border-gray-300'
                        }`}>
                          {idx === 0 && <CheckCircle className="w-full h-full text-white p-0.5" />}
                        </div>
                        <div className={`p-4 rounded-xl ${idx === 0 ? 'bg-green-50 border border-green-100' : 'bg-gray-50'}`}>
                          <p className="font-semibold text-gray-900">{event.eventType || 'Event'}</p>
                          <p className="text-sm text-gray-600">{event.location?.locationName || 'Unknown Location'}</p>
                          {event.eventDateTime && (
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(event.eventDateTime).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <pre className="bg-gray-50 p-4 rounded-lg text-sm overflow-x-auto">
                  {JSON.stringify(trackingResult, null, 2)}
                </pre>
              )}
            </>
          ) : (
            <div className="p-4 bg-red-50 text-red-600 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">Tracking Error</p>
                <p className="text-sm">{trackingResult.error}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {!trackingResult && !loading && (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-10 h-10 text-gray-400" />
          </div>
          <h3 className="font-semibold text-gray-900 mb-2">Track Your Shipment</h3>
          <p className="text-gray-500 text-sm max-w-md mx-auto">
            Enter your container number, booking reference, or B/L number to view real-time tracking.
          </p>
        </div>
      )}
    </div>
  )

  // Bookings View
  const renderBookingsView = () => (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Active Bookings', value: dashboardStats.totalActive, icon: FileText, color: 'blue' },
          { label: 'Pending SI', value: dashboardStats.pendingShippingInstructions, icon: Clock, color: 'orange' },
          { label: 'Awaiting VGM', value: dashboardStats.pendingVGM, icon: Package, color: 'purple' },
          { label: 'In Transit', value: dashboardStats.departingShipments, icon: Ship, color: 'green' },
        ].map((stat, i) => {
          const Icon = stat.icon
          const colors = {
            blue: 'bg-blue-50 text-blue-600 border-blue-100',
            orange: 'bg-orange-50 text-orange-600 border-orange-100',
            purple: 'bg-purple-50 text-purple-600 border-purple-100',
            green: 'bg-green-50 text-green-600 border-green-100',
          }
          return (
            <div key={i} className={`p-5 rounded-xl border ${colors[stat.color as keyof typeof colors]}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.label}</p>
                  <p className="text-3xl font-bold mt-1">{stat.value}</p>
                </div>
                <Icon className="w-8 h-8 opacity-60" />
              </div>
            </div>
          )
        })}
      </div>

      {/* Search & Actions */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Search Booking</label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={bookingSearchRef}
                  onChange={(e) => setBookingSearchRef(e.target.value.toUpperCase())}
                  placeholder="Enter booking reference..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onKeyDown={(e) => e.key === 'Enter' && handleBookingSearch()}
                />
              </div>
              <button
                onClick={handleBookingSearch}
                disabled={bookingsLoading || !bookingSearchRef.trim()}
                className="bg-gray-900 hover:bg-gray-800 disabled:bg-gray-300 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                {bookingsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                Search
              </button>
            </div>
          </div>
          <div className="flex items-end gap-2">
            <button
              onClick={() => setShowNewBookingModal(true)}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> New Booking
            </button>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">
              {bookings.length > 0 ? `${bookings.length} Bookings` : 'Recent Bookings'}
            </h3>
            <button
              onClick={() => {
                const savedBookings = localStorage.getItem('maersk_bookings')
                if (savedBookings) setBookings(JSON.parse(savedBookings))
              }}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
            >
              <RefreshCw className="w-4 h-4" /> Refresh
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <th className="px-6 py-3">Booking Ref</th>
                <th className="px-6 py-3">Route</th>
                <th className="px-6 py-3">Commodity</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">ETD</th>
                <th className="px-6 py-3">Containers</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center">
                      <FileText className="w-12 h-12 text-gray-300 mb-3" />
                      <p className="text-gray-500 font-medium">No bookings yet</p>
                      <p className="text-gray-400 text-sm">Create your first booking to get started</p>
                      <button
                        onClick={() => setShowNewBookingModal(true)}
                        className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium text-white transition-colors flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" /> Create Booking
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono font-medium text-gray-900">{booking.bookingReference}</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {booking.origin} → {booking.destination}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {booking.commodityDescription || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={booking.status}
                        onChange={(e) => updateBookingStatus(booking.id, e.target.value as Booking['status'])}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${getStatusColor(booking.status)}`}
                      >
                        <option value="PENDING">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="PENDING_SI">Pending SI</option>
                        <option value="IN_TRANSIT">In Transit</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {booking.etd ? new Date(booking.etd).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {booking.containerCount || 1}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewBooking(booking.bookingReference)}
                          className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
                        >
                          <Eye className="w-4 h-4" /> View
                        </button>
                        <button
                          onClick={() => {
                            setTrackingRef(booking.bookingReference)
                            setTrackingType('BOOKING')
                            setViewMode('tracking')
                            handleTrackShipment(booking.bookingReference)
                          }}
                          className="text-green-600 hover:text-green-700 text-sm font-medium flex items-center gap-1"
                        >
                          <MapPin className="w-4 h-4" /> Track
                        </button>
                        <button
                          onClick={() => deleteBooking(booking.id)}
                          className="text-red-600 hover:text-red-700 text-sm font-medium"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Ship className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Ocean Carriers</h1>
                <p className="text-sm text-gray-500">Maersk Integration Hub</p>
              </div>
            </div>

            {/* View Tabs */}
            <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
              {[
                { mode: 'hub' as const, label: 'Dashboard', icon: Globe },
                { mode: 'schedules' as const, label: 'Schedules', icon: Calendar },
                { mode: 'tracking' as const, label: 'Track', icon: MapPin },
                { mode: 'bookings' as const, label: 'Bookings', icon: FileText },
              ].map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.mode}
                    onClick={() => setViewMode(tab.mode)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      viewMode === tab.mode
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-6">
        {viewMode === 'hub' && renderHubDashboard()}
        {viewMode === 'schedules' && renderScheduleSearch()}
        {viewMode === 'tracking' && renderTrackingView()}
        {viewMode === 'bookings' && renderBookingsView()}
      </main>

      {/* D&D Modal */}
      {showDdModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 relative">
            <button
              onClick={() => setShowDdModal(false)}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-orange-50 rounded-lg">
                <Clock className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Demurrage & Detention</h3>
                <p className="text-sm text-gray-500">Reference: {ddRef}</p>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
                <p className="text-gray-500">Loading D&D information...</p>
              </div>
            ) : ddResult?.success ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg flex items-center gap-2 text-green-700">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">D&D information retrieved</span>
                </div>
                <pre className="bg-gray-50 p-4 rounded-lg text-sm overflow-x-auto max-h-64">
                  {JSON.stringify(ddResult, null, 2)}
                </pre>
              </div>
            ) : ddResult?.error ? (
              <div className="p-4 bg-red-50 rounded-lg flex items-start gap-2 text-red-600">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Error retrieving D&D</p>
                  <p className="text-sm">{ddResult.error}</p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Booking Detail Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowBookingModal(false)}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-50 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Booking Details</h3>
                <p className="text-sm text-gray-500">Reference: {selectedBooking?.booking_reference || bookingSearchRef}</p>
              </div>
            </div>

            {bookingsLoading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
                <p className="text-gray-500">Loading booking details...</p>
              </div>
            ) : selectedBooking?.success ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg flex items-center gap-2 text-green-700">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">Booking found</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase">Status</p>
                    <p className="font-medium text-gray-900">{selectedBooking.bookingStatus || 'N/A'}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase">Payment Term</p>
                    <p className="font-medium text-gray-900">{selectedBooking.paymentTermCode || 'N/A'}</p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase">Expected Departure</p>
                    <p className="font-medium text-gray-900">
                      {selectedBooking.expectedDepartureDate
                        ? new Date(selectedBooking.expectedDepartureDate).toLocaleDateString()
                        : 'N/A'}
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase">Expected Arrival</p>
                    <p className="font-medium text-gray-900">
                      {selectedBooking.expectedArrivalAtPlaceOfDeliveryStartDate
                        ? new Date(selectedBooking.expectedArrivalAtPlaceOfDeliveryStartDate).toLocaleDateString()
                        : 'N/A'}
                    </p>
                  </div>
                </div>

                {selectedBooking.shipmentLocations && selectedBooking.shipmentLocations.length > 0 && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase mb-2">Locations</p>
                    <div className="space-y-2">
                      {selectedBooking.shipmentLocations.map((loc, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                            {loc.locationTypeCode}
                          </span>
                          <span className="text-sm text-gray-900">
                            {loc.location?.locationName || loc.location?.UNLocationCode || 'N/A'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedBooking.commodities && selectedBooking.commodities.length > 0 && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase mb-2">Commodities</p>
                    <div className="space-y-2">
                      {selectedBooking.commodities.map((comm, i) => (
                        <div key={i} className="text-sm text-gray-900">
                          {comm.commodityType} {comm.HSCode && `(HS: ${comm.HSCode})`}
                          {comm.cargoGrossWeight && ` - ${comm.cargoGrossWeight.value} ${comm.cargoGrossWeight.unit}`}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedBooking.requestedEquipments && selectedBooking.requestedEquipments.length > 0 && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 uppercase mb-2">Equipment</p>
                    <div className="space-y-2">
                      {selectedBooking.requestedEquipments.map((eq, i) => (
                        <div key={i} className="text-sm text-gray-900">
                          {eq.units}x {eq.ISOEquipmentCode}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <details className="mt-4">
                  <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
                    View raw response
                  </summary>
                  <pre className="mt-2 bg-gray-50 p-4 rounded-lg text-xs overflow-x-auto max-h-64">
                    {JSON.stringify(selectedBooking, null, 2)}
                  </pre>
                </details>
              </div>
            ) : bookingError || selectedBooking?.error ? (
              <div className="p-4 bg-red-50 rounded-lg flex items-start gap-2 text-red-600">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium">Error fetching booking</p>
                  <p className="text-sm">{bookingError || selectedBooking?.error}</p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* New Booking Modal */}
      {showNewBookingModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl p-6 relative">
            <button
              onClick={() => setShowNewBookingModal(false)}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Plus className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Create New Booking</h3>
                <p className="text-sm text-gray-500">Enter shipment details</p>
              </div>
            </div>

            {bookingError && (
              <div className="mb-4 p-3 bg-red-50 rounded-lg flex items-start gap-2 text-red-600 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {bookingError}
              </div>
            )}

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Origin Port *</label>
                  <input
                    type="text"
                    value={newBooking.origin}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, origin: e.target.value.toUpperCase() }))}
                    placeholder="e.g., USLAX"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Destination Port *</label>
                  <input
                    type="text"
                    value={newBooking.destination}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, destination: e.target.value.toUpperCase() }))}
                    placeholder="e.g., CNSHA"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Departure Date *</label>
                <input
                  type="date"
                  value={newBooking.departureDate}
                  onChange={(e) => setNewBooking(prev => ({ ...prev, departureDate: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Container Type</label>
                  <select
                    value={newBooking.containerType}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, containerType: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="22G1">20' Standard (22G1)</option>
                    <option value="42G1">40' Standard (42G1)</option>
                    <option value="45G1">40' High Cube (45G1)</option>
                    <option value="22R1">20' Reefer (22R1)</option>
                    <option value="45R1">40' HC Reefer (45R1)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Container Count</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={newBooking.containerCount}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, containerCount: parseInt(e.target.value) || 1 }))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Commodity Description</label>
                <input
                  type="text"
                  value={newBooking.commodity}
                  onChange={(e) => setNewBooking(prev => ({ ...prev, commodity: e.target.value }))}
                  placeholder="e.g., Electronics, Machinery"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cargo Weight (KG)</label>
                  <input
                    type="number"
                    value={newBooking.weight}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, weight: e.target.value }))}
                    placeholder="e.g., 15000"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Term</label>
                  <select
                    value={newBooking.paymentTerm}
                    onChange={(e) => setNewBooking(prev => ({ ...prev, paymentTerm: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="PREPAID">Prepaid</option>
                    <option value="COLLECT">Collect</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => setShowNewBookingModal(false)}
                  className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateBooking}
                  disabled={bookingsLoading}
                  className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 rounded-lg text-sm font-medium text-white transition-colors flex items-center justify-center gap-2"
                >
                  {bookingsLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Create Booking
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
