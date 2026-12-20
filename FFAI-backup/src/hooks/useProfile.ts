import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import type { Profile, UpdateProfileInput } from '@/services/profileService'
import {
  getProfile,
  getOrCreateProfile,
  updateProfile as updateProfileService,
  updateProfileSettings,
  updateLastLogin,
  completeOnboarding as completeOnboardingService,
  setOnboardingStep,
  uploadAvatar,
  deleteAvatar,
} from '@/services/profileService'

// Re-export Profile type for convenience
export type { Profile }

// Legacy interface for backward compatibility
export interface UserProfile extends Profile {}

interface UseProfileReturn {
  profile: Profile | null
  isLoading: boolean
  error: Error | null
  updateProfile: (updates: UpdateProfileInput) => Promise<void>
  updatePreferences: (preferences: Partial<NonNullable<Profile['preferences']>>) => Promise<void>
  updateNotificationSettings: (settings: Partial<NonNullable<Profile['notification_settings']>>) => Promise<void>
  updateLLMSettings: (settings: Partial<NonNullable<Profile['llm_settings']>>) => Promise<void>
  updateEmailSettings: (settings: Partial<NonNullable<Profile['email_settings']>>) => Promise<void>
  updateWorkflowSettings: (settings: Partial<NonNullable<Profile['workflow_settings']>>) => Promise<void>
  refreshProfile: () => Promise<void>
  completeOnboarding: () => Promise<void>
  setOnboardingStep: (step: number) => Promise<void>
  uploadAvatar: (file: File) => Promise<string>
  deleteAvatar: () => Promise<void>
}

export function useProfile(): UseProfileReturn {
  const { user, isAuthenticated } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const fetchProfile = useCallback(async () => {
    if (!user?.id) {
      setProfile(null)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Get or create profile - this ensures user always has a profile
      const profileData = await getOrCreateProfile(
        user.id,
        user.email || null,
        {
          full_name: user.user_metadata?.full_name || user.user_metadata?.name,
          avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture,
        }
      )

      setProfile(profileData)

      // Update last login in background
      updateLastLogin(user.id).catch(console.error)

    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch profile'))
      console.error('Profile fetch error:', err)
    } finally {
      setIsLoading(false)
    }
  }, [user?.id, user?.email, user?.user_metadata])

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchProfile()
    } else {
      setProfile(null)
      setIsLoading(false)
    }
  }, [isAuthenticated, user, fetchProfile])

  const handleUpdateProfile = useCallback(async (updates: UpdateProfileInput) => {
    if (!user?.id) throw new Error('Not authenticated')

    const updatedProfile = await updateProfileService(user.id, updates)
    setProfile(updatedProfile)
  }, [user?.id])

  const handleUpdatePreferences = useCallback(async (preferences: Partial<NonNullable<Profile['preferences']>>) => {
    if (!user?.id) throw new Error('Not authenticated')

    const updatedProfile = await updateProfileSettings(user.id, 'preferences', preferences)
    setProfile(updatedProfile)
  }, [user?.id])

  const handleUpdateNotificationSettings = useCallback(async (settings: Partial<NonNullable<Profile['notification_settings']>>) => {
    if (!user?.id) throw new Error('Not authenticated')

    const updatedProfile = await updateProfileSettings(user.id, 'notification_settings', settings)
    setProfile(updatedProfile)
  }, [user?.id])

  const handleUpdateLLMSettings = useCallback(async (settings: Partial<NonNullable<Profile['llm_settings']>>) => {
    if (!user?.id) throw new Error('Not authenticated')

    const updatedProfile = await updateProfileSettings(user.id, 'llm_settings', settings)
    setProfile(updatedProfile)
  }, [user?.id])

  const handleUpdateEmailSettings = useCallback(async (settings: Partial<NonNullable<Profile['email_settings']>>) => {
    if (!user?.id) throw new Error('Not authenticated')

    const updatedProfile = await updateProfileSettings(user.id, 'email_settings', settings)
    setProfile(updatedProfile)
  }, [user?.id])

  const handleUpdateWorkflowSettings = useCallback(async (settings: Partial<NonNullable<Profile['workflow_settings']>>) => {
    if (!user?.id) throw new Error('Not authenticated')

    const updatedProfile = await updateProfileSettings(user.id, 'workflow_settings', settings)
    setProfile(updatedProfile)
  }, [user?.id])

  const refreshProfile = useCallback(async () => {
    await fetchProfile()
  }, [fetchProfile])

  const handleCompleteOnboarding = useCallback(async () => {
    if (!user?.id) throw new Error('Not authenticated')

    const updatedProfile = await completeOnboardingService(user.id)
    setProfile(updatedProfile)
  }, [user?.id])

  const handleSetOnboardingStep = useCallback(async (step: number) => {
    if (!user?.id) throw new Error('Not authenticated')

    const updatedProfile = await setOnboardingStep(user.id, step)
    setProfile(updatedProfile)
  }, [user?.id])

  const handleUploadAvatar = useCallback(async (file: File): Promise<string> => {
    if (!user?.id) throw new Error('Not authenticated')

    const avatarUrl = await uploadAvatar(user.id, file)

    // Refresh profile to get updated avatar_url
    const updatedProfile = await getProfile(user.id)
    if (updatedProfile) setProfile(updatedProfile)

    return avatarUrl
  }, [user?.id])

  const handleDeleteAvatar = useCallback(async () => {
    if (!user?.id) throw new Error('Not authenticated')

    await deleteAvatar(user.id)

    // Refresh profile
    const updatedProfile = await getProfile(user.id)
    if (updatedProfile) setProfile(updatedProfile)
  }, [user?.id])

  return {
    profile,
    isLoading,
    error,
    updateProfile: handleUpdateProfile,
    updatePreferences: handleUpdatePreferences,
    updateNotificationSettings: handleUpdateNotificationSettings,
    updateLLMSettings: handleUpdateLLMSettings,
    updateEmailSettings: handleUpdateEmailSettings,
    updateWorkflowSettings: handleUpdateWorkflowSettings,
    refreshProfile,
    completeOnboarding: handleCompleteOnboarding,
    setOnboardingStep: handleSetOnboardingStep,
    uploadAvatar: handleUploadAvatar,
    deleteAvatar: handleDeleteAvatar,
  }
}

export default useProfile
