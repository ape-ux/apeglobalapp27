// Admin Create User Edge Function
// Creates new users via Supabase Auth Admin API (requires service role key)
// Only accessible by super admins

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

// Super admin emails that can create users
const SUPER_ADMIN_EMAILS = ['ape@apeglobal.io', 'flavio.c@amassgroup.com']

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!

    // Create client with anon key to verify the requesting user
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      throw new Error('Missing authorization header')
    }

    const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    })

    // Verify the requesting user
    const { data: { user: requestingUser }, error: authError } = await anonClient.auth.getUser()
    if (authError || !requestingUser) {
      throw new Error('Unauthorized: Invalid token')
    }

    // Check if requesting user is a super admin
    const serviceClient = createClient(supabaseUrl, supabaseServiceKey)

    const { data: adminProfile } = await serviceClient
      .from('profiles')
      .select('is_super_admin, email')
      .eq('id', requestingUser.id)
      .single()

    const isSuperAdmin = adminProfile?.is_super_admin ||
      SUPER_ADMIN_EMAILS.includes(requestingUser.email || '') ||
      SUPER_ADMIN_EMAILS.includes(adminProfile?.email || '')

    if (!isSuperAdmin) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Forbidden: Only super admins can create users'
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 403
      })
    }

    // Parse request body
    const body = await req.json()
    const { email, full_name, job_title, department, phone, company, is_super_admin } = body

    if (!email) {
      throw new Error('Email is required')
    }

    // Create the auth user using admin API
    const { data: authData, error: createError } = await serviceClient.auth.admin.createUser({
      email: email.trim(),
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        full_name: full_name || null,
      }
    })

    if (createError) {
      throw new Error(`Failed to create auth user: ${createError.message}`)
    }

    if (!authData.user) {
      throw new Error('Failed to create auth user: No user returned')
    }

    // Create the profile (the trigger should handle this, but we'll also do it explicitly)
    const { data: profile, error: profileError } = await serviceClient
      .from('profiles')
      .upsert({
        id: authData.user.id,
        email: authData.user.email,
        full_name: full_name || null,
        job_title: job_title || null,
        department: department || null,
        phone: phone || null,
        company: company || null,
        is_super_admin: is_super_admin || false,
        timezone: 'America/Los_Angeles',
        onboarding_completed: false,
        onboarding_step: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (profileError) {
      // If profile creation fails, we should clean up the auth user
      console.error('Profile creation failed:', profileError)
      await serviceClient.auth.admin.deleteUser(authData.user.id)
      throw new Error(`Failed to create profile: ${profileError.message}`)
    }

    // Send password reset email so user can set their password
    const { error: resetError } = await serviceClient.auth.admin.generateLink({
      type: 'recovery',
      email: email.trim(),
    })

    if (resetError) {
      console.warn('Failed to send password reset email:', resetError)
    }

    return new Response(JSON.stringify({
      success: true,
      message: 'User created successfully',
      user: {
        id: authData.user.id,
        email: authData.user.email,
        profile: profile
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200
    })

  } catch (error: any) {
    console.error('Admin create user error:', error)
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: error.message.includes('Unauthorized') ? 401 : 400
    })
  }
})
