import { useState, useEffect } from 'react'
import { supabase } from '@/integrations/supabase/client'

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

// Default STG locations - used as fallback
const DEFAULT_LOCATIONS: STGLocation[] = [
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

interface UseSTGLocationsResult {
  locations: STGLocation[]
  loading: boolean
  error: string | null
  findByCode: (code: string) => STGLocation | undefined
  search: (query: string) => STGLocation[]
  refresh: () => Promise<void>
}

export function useSTGLocations(): UseSTGLocationsResult {
  const [locations, setLocations] = useState<STGLocation[]>(DEFAULT_LOCATIONS)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchLocations = async () => {
    try {
      setLoading(true)
      setError(null)

      // Try to fetch from Supabase edge function
      const { data, error: fetchError } = await supabase.functions.invoke('stg-api', {
        body: { action: 'getLocations' }
      })

      if (fetchError) {
        console.log('Using default locations:', fetchError)
        setLocations(DEFAULT_LOCATIONS)
      } else if (data?.locations) {
        setLocations(data.locations)
      } else {
        setLocations(DEFAULT_LOCATIONS)
      }
    } catch (err) {
      console.error('Error fetching STG locations:', err)
      setError('Failed to fetch locations')
      setLocations(DEFAULT_LOCATIONS)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLocations()
  }, [])

  const findByCode = (code: string): STGLocation | undefined => {
    return locations.find(loc => loc.code.toLowerCase() === code.toLowerCase())
  }

  const search = (query: string): STGLocation[] => {
    if (!query) return locations
    const lowerQuery = query.toLowerCase()
    return locations.filter(loc =>
      loc.code.toLowerCase().includes(lowerQuery) ||
      loc.name.toLowerCase().includes(lowerQuery) ||
      loc.destination.toLowerCase().includes(lowerQuery) ||
      loc.city?.toLowerCase().includes(lowerQuery)
    )
  }

  return {
    locations,
    loading,
    error,
    findByCode,
    search,
    refresh: fetchLocations
  }
}

export default useSTGLocations
