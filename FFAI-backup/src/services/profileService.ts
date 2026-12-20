import { supabase } from '@/lib/supabase'

// Profile type matching our Supabase profiles table
export type Profile = {
  id: string
  email: string | null
  full_name: string | null
  avatar_url: string | null
  job_title: string | null
  department: string | null
  phone: string | null
  company: string | null
  timezone: string
  is_super_admin: boolean
  llm_settings: {
    openai_api_key: string | null
    anthropic_api_key: string | null
    preferred_model: string
    use_org_keys: boolean
  } | null
  email_settings: {
    provider: string | null
    email_connected: boolean
    last_sync: string | null
  } | null
  workflow_settings: {
    zapier_api_key: string | null
    make_api_key: string | null
    n8n_webhook_url: string | null
    workflows_enabled: boolean
  } | null
  notification_settings: {
    email_notifications: boolean
    push_notifications: boolean
    task_reminders: boolean
    shipment_alerts: boolean
    lfd_alerts: boolean
    daily_digest: boolean
  } | null
  preferences: {
    theme: 'light' | 'dark' | 'system'
    notifications_email: boolean
    notifications_sms: boolean
    language: string
    date_format: string
    time_format: '12h' | '24h'
  } | null
  default_organization_id: string | null
  onboarding_completed: boolean
  onboarding_step: number
  last_login_at: string | null
  created_at: string
  updated_at: string
}

export interface CreateProfileInput {
  id: string
  email: string | null
  full_name?: string | null
  avatar_url?: string | null
  job_title?: string | null
  department?: string | null
  phone?: string | null
  company?: string | null
  timezone?: string
  is_super_admin?: boolean
}

export interface UpdateProfileInput {
  full_name?: string | null
  avatar_url?: string | null
  job_title?: string | null
  department?: string | null
  phone?: string | null
  company?: string | null
  timezone?: string
  is_super_admin?: boolean
  llm_settings?: Profile['llm_settings']
  email_settings?: Profile['email_settings']
  workflow_settings?: Profile['workflow_settings']
  notification_settings?: Profile['notification_settings']
  preferences?: Profile['preferences']
  default_organization_id?: string | null
  onboarding_completed?: boolean
  onboarding_step?: number
}

// ==================== CREATE ====================

export async function createProfile(input: CreateProfileInput): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: input.id,
      email: input.email,
      full_name: input.full_name || null,
      avatar_url: input.avatar_url || null,
      job_title: input.job_title || null,
      department: input.department || null,
      phone: input.phone || null,
      company: input.company || null,
      timezone: input.timezone || 'America/Los_Angeles',
      is_super_admin: input.is_super_admin || false,
      onboarding_completed: false,
      onboarding_step: 0,
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating profile:', error)
    throw new Error(`Failed to create profile: ${error.message}`)
  }

  return data as Profile
}

// ==================== READ ====================

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      // No rows returned - profile doesn't exist
      return null
    }
    console.error('Error fetching profile:', error)
    throw new Error(`Failed to fetch profile: ${error.message}`)
  }

  return data as Profile
}

export async function getProfileByEmail(email: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', email)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return null
    }
    console.error('Error fetching profile by email:', error)
    throw new Error(`Failed to fetch profile: ${error.message}`)
  }

  return data as Profile
}

export async function getAllProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching all profiles:', error)
    throw new Error(`Failed to fetch profiles: ${error.message}`)
  }

  return data as Profile[]
}

export async function searchProfiles(query: string): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .or(`full_name.ilike.%${query}%,email.ilike.%${query}%,company.ilike.%${query}%`)
    .order('full_name', { ascending: true })
    .limit(50)

  if (error) {
    console.error('Error searching profiles:', error)
    throw new Error(`Failed to search profiles: ${error.message}`)
  }

  return data as Profile[]
}

// ==================== UPDATE ====================

export async function updateProfile(userId: string, updates: UpdateProfileInput): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating profile:', error)
    throw new Error(`Failed to update profile: ${error.message}`)
  }

  return data as Profile
}

export async function updateProfileSettings(
  userId: string,
  settingType: 'llm_settings' | 'email_settings' | 'workflow_settings' | 'notification_settings' | 'preferences',
  settings: Record<string, unknown>
): Promise<Profile> {
  // First get current profile to merge settings
  const current = await getProfile(userId)
  if (!current) {
    throw new Error('Profile not found')
  }

  const currentSettings = current[settingType] || {}
  const mergedSettings = { ...currentSettings, ...settings }

  const { data, error } = await supabase
    .from('profiles')
    .update({
      [settingType]: mergedSettings,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating profile settings:', error)
    throw new Error(`Failed to update profile settings: ${error.message}`)
  }

  return data as Profile
}

export async function updateLastLogin(userId: string): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update({ last_login_at: new Date().toISOString() })
    .eq('id', userId)

  if (error) {
    console.error('Error updating last login:', error)
  }
}

export async function completeOnboarding(userId: string): Promise<Profile> {
  return updateProfile(userId, {
    onboarding_completed: true,
    onboarding_step: 100,
  })
}

export async function setOnboardingStep(userId: string, step: number): Promise<Profile> {
  return updateProfile(userId, {
    onboarding_step: step,
  })
}

// ==================== DELETE ====================

export async function deleteProfile(userId: string): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('id', userId)

  if (error) {
    console.error('Error deleting profile:', error)
    throw new Error(`Failed to delete profile: ${error.message}`)
  }
}

// ==================== ADMIN FUNCTIONS ====================

export async function setUserAsSuperAdmin(userId: string, isSuperAdmin: boolean): Promise<Profile> {
  return updateProfile(userId, { is_super_admin: isSuperAdmin })
}

export async function getOrCreateProfile(
  userId: string,
  email: string | null,
  metadata?: { full_name?: string; avatar_url?: string }
): Promise<Profile> {
  // Try to get existing profile
  const existing = await getProfile(userId)

  if (existing) {
    return existing
  }

  // Create new profile if doesn't exist
  return createProfile({
    id: userId,
    email: email,
    full_name: metadata?.full_name || null,
    avatar_url: metadata?.avatar_url || null,
  })
}

// ==================== AVATAR ====================

export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const fileExt = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const fileName = `${userId}-${Date.now()}.${fileExt}`

  // First, try to delete any existing avatar for this user
  try {
    const { data: existingFiles } = await supabase.storage
      .from('avatars')
      .list('', {
        search: userId,
      })

    if (existingFiles && existingFiles.length > 0) {
      const filesToDelete = existingFiles
        .filter(f => f.name.startsWith(userId))
        .map(f => f.name)

      if (filesToDelete.length > 0) {
        await supabase.storage.from('avatars').remove(filesToDelete)
      }
    }
  } catch (err) {
    console.warn('Could not clean up existing avatars:', err)
  }

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: true,
    })

  if (uploadError) {
    console.error('Error uploading avatar:', uploadError)
    throw new Error(`Failed to upload avatar: ${uploadError.message}`)
  }

  const { data: urlData } = supabase.storage
    .from('avatars')
    .getPublicUrl(fileName)

  // Update profile with new avatar URL
  await updateProfile(userId, { avatar_url: urlData.publicUrl })

  return urlData.publicUrl
}

export async function deleteAvatar(userId: string): Promise<void> {
  const profile = await getProfile(userId)

  if (profile?.avatar_url) {
    try {
      // Extract file name from URL
      const url = new URL(profile.avatar_url)
      const pathParts = url.pathname.split('/')
      const fileName = pathParts[pathParts.length - 1]

      if (fileName) {
        await supabase.storage
          .from('avatars')
          .remove([fileName])
      }
    } catch (err) {
      console.warn('Error deleting avatar file:', err)
    }
  }

  await updateProfile(userId, { avatar_url: null })
}
