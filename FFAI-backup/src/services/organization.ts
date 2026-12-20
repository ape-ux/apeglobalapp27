import { supabase } from '@/integrations/supabase/client'
import type { Organization } from '@/contexts/OrganizationContext'

export async function updateOrganization(
  organizationId: string,
  updates: Partial<Pick<Organization, 'name' | 'settings'>>
): Promise<Organization> {
  const { data, error } = await supabase
    .from('organizations')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', organizationId)
    .select()
    .single()

  if (error) {
    console.error('Error updating organization:', error)
    throw new Error('Failed to update organization')
  }

  return data
}

export async function getOrganization(organizationId: string): Promise<Organization | null> {
  const { data, error } = await supabase
    .from('organizations')
    .select('*')
    .eq('id', organizationId)
    .single()

  if (error) {
    console.error('Error fetching organization:', error)
    return null
  }

  return data
}

export async function createOrganization(
  name: string,
  ownerId: string
): Promise<Organization> {
  // Generate a slug from the name
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  const { data, error } = await supabase
    .from('organizations')
    .insert({
      name,
      slug,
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
      }
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating organization:', error)
    throw new Error('Failed to create organization')
  }

  // Create the owner membership
  const { error: memberError } = await supabase
    .from('organization_members')
    .insert({
      organization_id: data.id,
      user_id: ownerId,
      role: 'owner'
    })

  if (memberError) {
    console.error('Error creating membership:', memberError)
    // Rollback the organization creation
    await supabase.from('organizations').delete().eq('id', data.id)
    throw new Error('Failed to create organization membership')
  }

  return data
}

export async function inviteMember(
  organizationId: string,
  email: string,
  role: 'admin' | 'member' | 'viewer' = 'member'
): Promise<void> {
  // This would typically send an invitation email
  // For now, we'll just create a pending invitation record
  const { error } = await supabase
    .from('organization_invitations')
    .insert({
      organization_id: organizationId,
      email,
      role,
      status: 'pending'
    })

  if (error) {
    console.error('Error creating invitation:', error)
    throw new Error('Failed to send invitation')
  }
}

export async function removeMember(
  organizationId: string,
  userId: string
): Promise<void> {
  const { error } = await supabase
    .from('organization_members')
    .delete()
    .eq('organization_id', organizationId)
    .eq('user_id', userId)

  if (error) {
    console.error('Error removing member:', error)
    throw new Error('Failed to remove member')
  }
}

export async function updateMemberRole(
  organizationId: string,
  userId: string,
  role: 'admin' | 'member' | 'viewer'
): Promise<void> {
  const { error } = await supabase
    .from('organization_members')
    .update({ role })
    .eq('organization_id', organizationId)
    .eq('user_id', userId)

  if (error) {
    console.error('Error updating member role:', error)
    throw new Error('Failed to update member role')
  }
}
