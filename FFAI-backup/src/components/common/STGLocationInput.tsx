import { useState, useEffect, useRef } from 'react'
import { MapPin, Search, Loader2, Building2 } from 'lucide-react'

export interface STGLocation {
  code: string
  name: string
  destination: string
  address?: string
  city?: string
  state?: string
  zip_code?: string
  telephone?: string
  email?: string
  free_time_days?: number
  free_time_type?: 'BUSINESS_DAYS' | 'CALENDAR_DAYS'
}

// Mock STG locations data - replace with actual API call
const STG_LOCATIONS: STGLocation[] = [
  { code: 'LAX', name: 'STG Los Angeles', destination: 'Los Angeles, CA', address: '1234 Port Blvd', city: 'Los Angeles', state: 'CA', zip_code: '90731', telephone: '(310) 555-0100', email: 'lax@stgusa.com', free_time_days: 5, free_time_type: 'BUSINESS_DAYS' },
  { code: 'NYC', name: 'STG New York', destination: 'Newark, NJ', address: '100 Port Newark', city: 'Newark', state: 'NJ', zip_code: '07114', telephone: '(973) 555-0200', email: 'nyc@stgusa.com', free_time_days: 5, free_time_type: 'BUSINESS_DAYS' },
  { code: 'CHI', name: 'STG Chicago', destination: 'Chicago, IL', address: '500 Industrial Dr', city: 'Chicago', state: 'IL', zip_code: '60632', telephone: '(312) 555-0300', email: 'chi@stgusa.com', free_time_days: 7, free_time_type: 'CALENDAR_DAYS' },
  { code: 'HOU', name: 'STG Houston', destination: 'Houston, TX', address: '2000 Port Houston', city: 'Houston', state: 'TX', zip_code: '77029', telephone: '(713) 555-0400', email: 'hou@stgusa.com', free_time_days: 5, free_time_type: 'BUSINESS_DAYS' },
  { code: 'SAV', name: 'STG Savannah', destination: 'Savannah, GA', address: '1500 Gateway Blvd', city: 'Savannah', state: 'GA', zip_code: '31402', telephone: '(912) 555-0500', email: 'sav@stgusa.com', free_time_days: 7, free_time_type: 'CALENDAR_DAYS' },
  { code: 'SEA', name: 'STG Seattle', destination: 'Seattle, WA', address: '800 Harbor Island', city: 'Seattle', state: 'WA', zip_code: '98134', telephone: '(206) 555-0600', email: 'sea@stgusa.com', free_time_days: 5, free_time_type: 'BUSINESS_DAYS' },
  { code: 'MIA', name: 'STG Miami', destination: 'Miami, FL', address: '3000 NW 74th Ave', city: 'Miami', state: 'FL', zip_code: '33166', telephone: '(305) 555-0700', email: 'mia@stgusa.com', free_time_days: 5, free_time_type: 'BUSINESS_DAYS' },
  { code: 'ATL', name: 'STG Atlanta', destination: 'Atlanta, GA', address: '600 Logistics Way', city: 'Atlanta', state: 'GA', zip_code: '30354', telephone: '(404) 555-0800', email: 'atl@stgusa.com', free_time_days: 7, free_time_type: 'CALENDAR_DAYS' },
  { code: 'DFW', name: 'STG Dallas', destination: 'Dallas, TX', address: '1000 Commerce St', city: 'Dallas', state: 'TX', zip_code: '75247', telephone: '(214) 555-0900', email: 'dfw@stgusa.com', free_time_days: 5, free_time_type: 'BUSINESS_DAYS' },
  { code: 'OAK', name: 'STG Oakland', destination: 'Oakland, CA', address: '200 Maritime St', city: 'Oakland', state: 'CA', zip_code: '94607', telephone: '(510) 555-1000', email: 'oak@stgusa.com', free_time_days: 5, free_time_type: 'BUSINESS_DAYS' },
]

interface STGLocationInputProps {
  value: string
  onChange: (value: string, location: STGLocation | null) => void
  onLocationSelect?: (location: STGLocation) => void
  label?: string
  placeholder?: string
  disabled?: boolean
}

export function STGLocationInput({
  value,
  onChange,
  onLocationSelect,
  label = 'STG Location',
  placeholder = 'Search by code or name...',
  disabled = false
}: STGLocationInputProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState(value)
  const [isLoading, setIsLoading] = useState(false)
  const [filteredLocations, setFilteredLocations] = useState<STGLocation[]>([])
  const [selectedLocation, setSelectedLocation] = useState<STGLocation | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Filter locations based on search
  useEffect(() => {
    if (!search) {
      setFilteredLocations(STG_LOCATIONS)
      return
    }

    setIsLoading(true)
    const timer = setTimeout(() => {
      const filtered = STG_LOCATIONS.filter(loc =>
        loc.code.toLowerCase().includes(search.toLowerCase()) ||
        loc.name.toLowerCase().includes(search.toLowerCase()) ||
        loc.destination.toLowerCase().includes(search.toLowerCase()) ||
        loc.city?.toLowerCase().includes(search.toLowerCase())
      )
      setFilteredLocations(filtered)
      setIsLoading(false)
    }, 150)

    return () => clearTimeout(timer)
  }, [search])

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (location: STGLocation) => {
    setSelectedLocation(location)
    setSearch(location.code)
    onChange(location.code, location)
    onLocationSelect?.(location)
    setIsOpen(false)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value.toUpperCase()
    setSearch(newValue)
    onChange(newValue, null)
    setIsOpen(true)
  }

  return (
    <div style={{ position: 'relative' }}>
      {label && (
        <label style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '12px',
          fontWeight: 500,
          color: '#6B7280',
          marginBottom: '6px'
        }}>
          <MapPin size={14} />
          {label}
        </label>
      )}

      <div style={{ position: 'relative' }}>
        <Search style={{
          position: 'absolute',
          left: '12px',
          top: '50%',
          transform: 'translateY(-50%)',
          width: '16px',
          height: '16px',
          color: '#9CA3AF'
        }} />
        <input
          ref={inputRef}
          type="text"
          value={search}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          style={{
            width: '100%',
            height: '48px',
            padding: '0 12px 0 40px',
            border: selectedLocation ? '2px solid #22C55E' : '1px solid #E5E7EB',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 600,
            fontFamily: 'monospace',
            outline: 'none',
            backgroundColor: selectedLocation ? '#F0FDF4' : '#ffffff'
          }}
        />
        {isLoading && (
          <Loader2 style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '16px',
            height: '16px',
            color: '#9CA3AF',
            animation: 'spin 1s linear infinite'
          }} />
        )}
      </div>

      {/* Selected Location Display */}
      {selectedLocation && (
        <div style={{
          marginTop: '8px',
          padding: '12px',
          backgroundColor: '#F0FDF4',
          borderRadius: '8px',
          border: '1px solid #BBF7D0'
        }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '8px',
              backgroundColor: '#22C55E',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Building2 style={{ width: '20px', height: '20px', color: '#ffffff' }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '14px', color: '#166534' }}>
                {selectedLocation.code} - {selectedLocation.name}
              </div>
              <div style={{ fontSize: '13px', color: '#15803D', marginTop: '2px' }}>
                {selectedLocation.destination}
              </div>
              {selectedLocation.address && (
                <div style={{ fontSize: '12px', color: '#6B7280', marginTop: '4px' }}>
                  {selectedLocation.address}, {selectedLocation.city}, {selectedLocation.state} {selectedLocation.zip_code}
                </div>
              )}
              {selectedLocation.free_time_days && (
                <div style={{
                  marginTop: '6px',
                  display: 'inline-block',
                  padding: '2px 8px',
                  backgroundColor: '#FEF3C7',
                  borderRadius: '4px',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#92400E'
                }}>
                  {selectedLocation.free_time_days} {selectedLocation.free_time_type === 'BUSINESS_DAYS' ? 'Business' : 'Calendar'} Days Free Time
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Dropdown */}
      {isOpen && (
        <div
          ref={dropdownRef}
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            marginTop: '4px',
            backgroundColor: '#ffffff',
            border: '1px solid #E5E7EB',
            borderRadius: '8px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            maxHeight: '300px',
            overflowY: 'auto',
            zIndex: 50
          }}
        >
          {filteredLocations.length === 0 ? (
            <div style={{
              padding: '20px',
              textAlign: 'center',
              color: '#9CA3AF',
              fontSize: '14px'
            }}>
              No locations found
            </div>
          ) : (
            filteredLocations.map((location) => (
              <button
                key={location.code}
                onClick={() => handleSelect(location)}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  border: 'none',
                  backgroundColor: selectedLocation?.code === location.code ? '#F0FDF4' : 'transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  borderBottom: '1px solid #F3F4F6'
                }}
                onMouseEnter={(e) => {
                  if (selectedLocation?.code !== location.code) {
                    e.currentTarget.style.backgroundColor = '#F9FAFB'
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedLocation?.code !== location.code) {
                    e.currentTarget.style.backgroundColor = 'transparent'
                  }
                }}
              >
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '6px',
                  backgroundColor: '#003366',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <span style={{ color: '#ffffff', fontWeight: 700, fontSize: '11px' }}>
                    {location.code}
                  </span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '13px', color: '#111827' }}>
                    {location.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6B7280' }}>
                    {location.destination}
                  </div>
                </div>
                {location.free_time_days && (
                  <span style={{
                    padding: '2px 6px',
                    backgroundColor: '#FEF3C7',
                    borderRadius: '4px',
                    fontSize: '10px',
                    fontWeight: 600,
                    color: '#92400E'
                  }}>
                    {location.free_time_days}d
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: translateY(-50%) rotate(0deg); }
          to { transform: translateY(-50%) rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

export default STGLocationInput
