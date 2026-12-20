import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useAuth } from './AuthContext'
import { supabase } from '@/integrations/supabase/client'

export interface Organization {
  id: string
  name: string
  slug: string
  subscription_tier: 'free' | 'starter' | 'professional' | 'enterprise'
  subscription_status: 'active' | 'inactive' | 'past_due' | 'canceled'
  settings: {
    features?: Record<string, boolean>
    limits?: Record<string, number>
  }
  created_at: string
  updated_at: string
}

export interface OrganizationMembership {
  id: string
  organization_id: string
  user_id: string
  role: 'owner' | 'admin' | 'member' | 'viewer'
  created_at: string
}

interface OrganizationContextType {
  organization: Organization | null
  membership: OrganizationMembership | null
  loading: boolean
  error: string | null
  refreshOrganization: () => Promise<void>
  setOrganization: (org: Organization | null) => void
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined)

export function OrganizationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [organization, setOrganization] = useState<Organization | null>(null)
  const [membership, setMembership] = useState<OrganizationMembership | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOrganization = async () => {
    if (!user) {
      setOrganization(null)
      setMembership(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      // First, check if the organization_members table exists and get membership
      const { data: membershipData, error: membershipError } = await supabase
        .from('organization_members')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (membershipError) {
        // If table doesn't exist or no membership, create a default organization
        console.log('No organization membership found, using default')

        // Set a default organization for users without one
        const defaultOrg: Organization = {
          id: 'default',
          name: 'My Organization',
          slug: 'default',
          subscription_tier: 'free',
          subscription_status: 'active',
          settings: {
            features: {
              rate_quoting: true,
              shipment_tracking: true,
              document_management: true,
              analytics: true
            },
            limits: {
              shipments_per_month: 100,
              team_members: 5,
              storage_gb: 5
            }
          },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }

        setOrganization(defaultOrg)
        setMembership({
          id: 'default',
          organization_id: 'default',
          user_id: user.id,
          role: 'owner',
          created_at: new Date().toISOString()
        })
        setLoading(false)
        return
      }

      setMembership(membershipData)

      // Then fetch the organization
      const { data: orgData, error: orgError } = await supabase
        .from('organizations')
        .select('*')
        .eq('id', membershipData.organization_id)
        .single()

      if (orgError) {
        console.error('Error fetching organization:', orgError)
        setError('Failed to load organization')
      } else {
        setOrganization(orgData)
      }
    } catch (err) {
      console.error('Organization fetch error:', err)
      setError('Failed to load organization')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrganization()
  }, [user])

  const refreshOrganization = async () => {
    await fetchOrganization()
  }

  return (
    <OrganizationContext.Provider
      value={{
        organization,
        membership,
        loading,
        error,
        refreshOrganization,
        setOrganization
      }}
    >
      {children}
    </OrganizationContext.Provider>
  )
}

export function useOrganization() {
  const context = useContext(OrganizationContext)
  if (context === undefined) {
    throw new Error('useOrganization must be used within an OrganizationProvider')
  }
  return context
}
