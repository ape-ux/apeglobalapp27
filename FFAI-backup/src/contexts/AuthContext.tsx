import React, { createContext, useContext, useEffect, useState } from 'react'
import type { User, Session, AuthError } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

// Profile type matching our Supabase profiles table
export interface Profile {
  id: string
  email: string | null
  full_name: string | null
  avatar_url: string | null
  job_title: string | null
  department: string | null
  phone: string | null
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
  created_at: string
  updated_at: string
}

interface AuthContextType {
  user: User | null
  session: Session | null
  profile: Profile | null
  loading: boolean
  isAuthenticated: boolean
  isSuperAdmin: boolean
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signUp: (email: string, password: string) => Promise<{ error: AuthError | null }>
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

interface AuthProviderProps {
  children: React.ReactNode
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  // Fetch user profile from Supabase
  const fetchProfile = async (userId: string): Promise<Profile | null> => {
    console.log('fetchProfile - Starting for userId:', userId)
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      console.log('fetchProfile - Response:', { data, error })

      if (error) {
        console.error('Error fetching profile:', error)
        return null
      }

      return data as Profile
    } catch (err) {
      console.error('fetchProfile - Exception:', err)
      return null
    }
  }

  // Refresh profile data
  const refreshProfile = async () => {
    if (user?.id) {
      const profileData = await fetchProfile(user.id)
      setProfile(profileData)
    }
  }

  useEffect(() => {
    console.log('AuthContext - Initializing...')
    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      console.log('AuthContext - Got session:', session?.user?.email)
      setSession(session)
      setUser(session?.user ?? null)

      // Fetch profile if user exists
      if (session?.user?.id) {
        console.log('AuthContext - Fetching profile...')
        const profileData = await fetchProfile(session.user.id)
        console.log('AuthContext - Profile fetched:', profileData?.email, 'isSuperAdmin:', profileData?.is_super_admin)
        setProfile(profileData)
      }

      console.log('AuthContext - Setting loading to false')
      setLoading(false)
    }).catch((err) => {
      console.error("Auth initialization error:", err);
      setLoading(false);
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      console.log('onAuthStateChange - event:', _event, 'user:', session?.user?.email)
      setSession(session)
      setUser(session?.user ?? null)

      // Set loading to false IMMEDIATELY - don't wait for profile
      console.log('onAuthStateChange - Setting loading to false (immediate)')
      setLoading(false)

      // Fetch profile in background (non-blocking)
      if (session?.user?.id) {
        fetchProfile(session.user.id)
          .then(profileData => {
            console.log('onAuthStateChange - Profile fetched in background')
            setProfile(profileData)
          })
          .catch(e => {
            console.error('onAuthStateChange - profile fetch error:', e)
          })
      } else {
        setProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { error }
  }

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    })
    return { error }
  }

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    return { error }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  // Check if user is super admin (either from profile flag or email check for admin emails)
  const adminEmails = ['ape@apeglobal.io', 'flavio.c@amassgroup.com']
  const isSuperAdmin = profile?.is_super_admin === true || (user?.email && adminEmails.includes(user.email))

  const value = {
    user,
    session,
    profile,
    loading,
    isAuthenticated: !!user,
    isSuperAdmin,
    signIn,
    signUp,
    resetPassword,
    signOut,
    refreshProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}







