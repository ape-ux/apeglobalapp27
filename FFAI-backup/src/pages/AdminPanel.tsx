import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
import { AppLayout } from '@/components/layout'
import type { Profile } from '@/services/profileService'
import {
  getAllProfiles,
  updateProfile,
  deleteProfile,
  setUserAsSuperAdmin,
  searchProfiles,
} from '@/services/profileService'
import { toast } from 'sonner'
import {
  Users,
  Key,
  Workflow,
  Mail,
  Cloud,
  Bot,
  Shield,
  RefreshCw,
  Search,
  MoreVertical,
  Check,
  X,
  AlertCircle,
  Plus,
  Edit2,
  Trash2,
  Save,
  XCircle,
  Eye,
  UserCog,
  Phone,
  Building2,
  Briefcase,
} from 'lucide-react'

// Types for admin data
interface Integration {
  id: string
  user_id: string
  integration_type: string
  name: string
  is_active: boolean
  created_at: string
}

interface WorkflowItem {
  id: string
  name: string
  workflow_type: string
  trigger_type: string
  status: string
  run_count: number
  last_run_at: string | null
}

// Tab definitions
const tabs = [
  { id: 'users', label: 'Users', icon: Users },
  { id: 'integrations', label: 'Integrations', icon: Key },
  { id: 'workflows', label: 'Workflows', icon: Workflow },
  { id: 'llm', label: 'LLM Keys', icon: Bot },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'storage', label: 'Cloud Storage', icon: Cloud },
]

// User Edit Modal Component
function UserEditModal({
  user,
  onClose,
  onSave,
}: {
  user: Profile
  onClose: () => void
  onSave: (updates: Partial<Profile>) => Promise<void>
}) {
  const [fullName, setFullName] = useState(user.full_name || '')
  const [jobTitle, setJobTitle] = useState(user.job_title || '')
  const [department, setDepartment] = useState(user.department || '')
  const [phone, setPhone] = useState(user.phone || '')
  const [company, setCompany] = useState(user.company || '')
  const [isSuperAdmin, setIsSuperAdmin] = useState(user.is_super_admin || false)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await onSave({
        full_name: fullName || null,
        job_title: jobTitle || null,
        department: department || null,
        phone: phone || null,
        company: company || null,
        is_super_admin: isSuperAdmin,
      })
      onClose()
    } catch (err) {
      console.error('Error saving user:', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '500px',
          maxHeight: '90vh',
          overflow: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid #E5E7EB',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <UserCog style={{ width: 20, height: 20, color: '#003366' }} />
            <span style={{ fontWeight: 600, fontSize: '16px' }}>Edit User Profile</span>
          </div>
          <button
            onClick={onClose}
            style={{
              padding: '4px',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            <XCircle style={{ width: 20, height: 20, color: '#6B7280' }} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px' }}>
          {/* User Avatar and Email */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              marginBottom: '24px',
              padding: '16px',
              backgroundColor: '#F9FAFB',
              borderRadius: '8px',
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                backgroundColor: '#E5E7EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: '20px',
                color: '#6B7280',
                backgroundImage: user.avatar_url ? `url(${user.avatar_url})` : undefined,
                backgroundSize: 'cover',
              }}
            >
              {!user.avatar_url && (user.full_name?.[0] || user.email?.[0] || 'U').toUpperCase()}
            </div>
            <div>
              <div style={{ fontWeight: 500, marginBottom: '4px' }}>{user.email}</div>
              <div style={{ fontSize: '13px', color: '#6B7280' }}>User ID: {user.id.slice(0, 8)}...</div>
            </div>
          </div>

          {/* Form Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Full Name */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: 500,
                  marginBottom: '6px',
                  color: '#374151',
                }}
              >
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter full name"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>

            {/* Job Title & Department */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  <Briefcase style={{ width: 14, height: 14 }} />
                  Job Title
                </label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g., Operations Manager"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  <Building2 style={{ width: 14, height: 14 }} />
                  Department
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g., Operations"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            {/* Phone & Company */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  <Phone style={{ width: 14, height: 14 }} />
                  Phone
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  <Building2 style={{ width: 14, height: 14 }} />
                  Company
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company name"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            {/* Super Admin Toggle */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                backgroundColor: isSuperAdmin ? '#FEF3C7' : '#F9FAFB',
                borderRadius: '8px',
                border: isSuperAdmin ? '1px solid #F59E0B' : '1px solid #E5E7EB',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Shield style={{ width: 20, height: 20, color: isSuperAdmin ? '#D97706' : '#6B7280' }} />
                <div>
                  <div style={{ fontWeight: 500, color: isSuperAdmin ? '#92400E' : '#374151' }}>
                    Super Admin
                  </div>
                  <div style={{ fontSize: '13px', color: isSuperAdmin ? '#B45309' : '#6B7280' }}>
                    Full administrative access
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsSuperAdmin(!isSuperAdmin)}
                style={{
                  width: '48px',
                  height: '24px',
                  borderRadius: '12px',
                  backgroundColor: isSuperAdmin ? '#16A34A' : '#D1D5DB',
                  border: 'none',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'background-color 0.2s',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '2px',
                    left: isSuperAdmin ? '26px' : '2px',
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: 'white',
                    transition: 'left 0.2s',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                  }}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '12px',
            padding: '16px 20px',
            borderTop: '1px solid #E5E7EB',
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: '10px 16px',
              backgroundColor: 'white',
              color: '#374151',
              border: '1px solid #D1D5DB',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              backgroundColor: '#003366',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? (
              <>
                <RefreshCw style={{ width: 16, height: 16 }} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save style={{ width: 16, height: 16 }} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

// User Create Modal Component
function UserCreateModal({
  onClose,
  onSave,
}: {
  onClose: () => void
  onSave: () => Promise<void>
}) {
  const [email, setEmail] = useState('')
  const [fullName, setFullName] = useState('')
  const [jobTitle, setJobTitle] = useState('')
  const [department, setDepartment] = useState('')
  const [phone, setPhone] = useState('')
  const [company, setCompany] = useState('')
  const [isSuperAdmin, setIsSuperAdmin] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    if (!email.trim()) {
      setError('Email is required')
      return
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address')
      return
    }

    setSaving(true)
    setError('')

    try {
      // Get current session for auth header
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.access_token) {
        throw new Error('Not authenticated')
      }

      // Call the Edge Function to create user (uses service role key server-side)
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/admin-create-user`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            email: email.trim(),
            full_name: fullName || null,
            job_title: jobTitle || null,
            department: department || null,
            phone: phone || null,
            company: company || null,
            is_super_admin: isSuperAdmin,
          }),
        }
      )

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to create user')
      }

      toast.success('User created successfully')
      await onSave()
      onClose()
    } catch (err: unknown) {
      console.error('Error creating user:', err)
      const errorMessage = err instanceof Error ? err.message : 'Failed to create user'
      setError(errorMessage)
      toast.error(errorMessage)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '500px',
          maxHeight: '90vh',
          overflow: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid #E5E7EB',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Plus style={{ width: 20, height: 20, color: '#16A34A' }} />
            <span style={{ fontWeight: 600, fontSize: '16px' }}>Create New User</span>
          </div>
          <button
            onClick={onClose}
            style={{
              padding: '4px',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            <XCircle style={{ width: 20, height: 20, color: '#6B7280' }} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px' }}>
          {error && (
            <div
              style={{
                padding: '12px',
                marginBottom: '16px',
                backgroundColor: '#FEE2E2',
                border: '1px solid #EF4444',
                borderRadius: '8px',
                color: '#DC2626',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <AlertCircle style={{ width: 16, height: 16 }} />
              {error}
            </div>
          )}

          {/* Form Fields */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Email (Required) */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: 500,
                  marginBottom: '6px',
                  color: '#374151',
                }}
              >
                Email <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>

            {/* Full Name */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: 500,
                  marginBottom: '6px',
                  color: '#374151',
                }}
              >
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter full name"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1px solid #D1D5DB',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                }}
              />
            </div>

            {/* Job Title & Department */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  <Briefcase style={{ width: 14, height: 14 }} />
                  Job Title
                </label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g., Operations Manager"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  <Building2 style={{ width: 14, height: 14 }} />
                  Department
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g., Operations"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            {/* Phone & Company */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  <Phone style={{ width: 14, height: 14 }} />
                  Phone
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>
              <div>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '14px',
                    fontWeight: 500,
                    marginBottom: '6px',
                    color: '#374151',
                  }}
                >
                  <Building2 style={{ width: 14, height: 14 }} />
                  Company
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company name"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #D1D5DB',
                    borderRadius: '8px',
                    fontSize: '14px',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            {/* Super Admin Toggle */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px',
                backgroundColor: isSuperAdmin ? '#FEF3C7' : '#F9FAFB',
                borderRadius: '8px',
                border: isSuperAdmin ? '1px solid #F59E0B' : '1px solid #E5E7EB',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Shield style={{ width: 20, height: 20, color: isSuperAdmin ? '#D97706' : '#6B7280' }} />
                <div>
                  <div style={{ fontWeight: 500, color: isSuperAdmin ? '#92400E' : '#374151' }}>
                    Super Admin
                  </div>
                  <div style={{ fontSize: '13px', color: isSuperAdmin ? '#B45309' : '#6B7280' }}>
                    Grant full administrative access
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsSuperAdmin(!isSuperAdmin)}
                style={{
                  width: '48px',
                  height: '24px',
                  borderRadius: '12px',
                  backgroundColor: isSuperAdmin ? '#16A34A' : '#D1D5DB',
                  border: 'none',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'background-color 0.2s',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '2px',
                    left: isSuperAdmin ? '26px' : '2px',
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: 'white',
                    transition: 'left 0.2s',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                  }}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '12px',
            padding: '16px 20px',
            borderTop: '1px solid #E5E7EB',
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: '10px 16px',
              backgroundColor: 'white',
              color: '#374151',
              border: '1px solid #D1D5DB',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              backgroundColor: '#16A34A',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? (
              <>
                <RefreshCw style={{ width: 16, height: 16 }} className="animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Plus style={{ width: 16, height: 16 }} />
                Create User
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

// User Details Modal Component
function UserDetailsModal({ user, onClose }: { user: Profile; onClose: () => void }) {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '500px',
          maxHeight: '90vh',
          overflow: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 20px',
            borderBottom: '1px solid #E5E7EB',
          }}
        >
          <span style={{ fontWeight: 600, fontSize: '16px' }}>User Details</span>
          <button
            onClick={onClose}
            style={{
              padding: '4px',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            <XCircle style={{ width: 20, height: 20, color: '#6B7280' }} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px' }}>
          {/* User Avatar and Basic Info */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              marginBottom: '24px',
            }}
          >
            <div
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '50%',
                backgroundColor: '#E5E7EB',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 600,
                fontSize: '28px',
                color: '#6B7280',
                backgroundImage: user.avatar_url ? `url(${user.avatar_url})` : undefined,
                backgroundSize: 'cover',
                marginBottom: '16px',
              }}
            >
              {!user.avatar_url && (user.full_name?.[0] || user.email?.[0] || 'U').toUpperCase()}
            </div>
            <div style={{ fontWeight: 600, fontSize: '18px', marginBottom: '4px' }}>
              {user.full_name || 'No name set'}
            </div>
            <div style={{ fontSize: '14px', color: '#6B7280' }}>{user.email}</div>
            {user.is_super_admin && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  marginTop: '8px',
                  padding: '4px 12px',
                  backgroundColor: '#FEF3C7',
                  color: '#92400E',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 500,
                }}
              >
                <Shield style={{ width: 12, height: 12 }} />
                Super Admin
              </span>
            )}
          </div>

          {/* Details Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '16px',
            }}
          >
            <DetailItem label="Job Title" value={user.job_title} />
            <DetailItem label="Department" value={user.department} />
            <DetailItem label="Phone" value={user.phone} />
            <DetailItem label="Company" value={user.company} />
            <DetailItem label="Timezone" value={user.timezone} />
            <DetailItem label="User ID" value={user.id.slice(0, 12) + '...'} />
            <DetailItem
              label="Created"
              value={user.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}
            />
            <DetailItem
              label="Last Login"
              value={user.last_login_at ? new Date(user.last_login_at).toLocaleDateString() : 'Never'}
            />
          </div>

          {/* Settings Summary */}
          <div style={{ marginTop: '24px' }}>
            <div style={{ fontWeight: 500, marginBottom: '12px', color: '#374151' }}>Settings</div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
              }}
            >
              <SettingBadge
                label="Email Notifications"
                enabled={user.notification_settings?.email_notifications}
              />
              <SettingBadge
                label="Push Notifications"
                enabled={user.notification_settings?.push_notifications}
              />
              <SettingBadge label="LFD Alerts" enabled={user.notification_settings?.lfd_alerts} />
              <SettingBadge label="Daily Digest" enabled={user.notification_settings?.daily_digest} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '16px 20px',
            borderTop: '1px solid #E5E7EB',
          }}
        >
          <button
            onClick={onClose}
            style={{
              width: '100%',
              padding: '10px 16px',
              backgroundColor: '#F3F4F6',
              color: '#374151',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

function DetailItem({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div>
      <div style={{ fontSize: '12px', color: '#6B7280', marginBottom: '4px' }}>{label}</div>
      <div style={{ fontSize: '14px', fontWeight: 500, color: value ? '#111827' : '#9CA3AF' }}>
        {value || '-'}
      </div>
    </div>
  )
}

function SettingBadge({ label, enabled }: { label: string; enabled?: boolean }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 12px',
        backgroundColor: '#F9FAFB',
        borderRadius: '6px',
        fontSize: '13px',
      }}
    >
      {enabled ? (
        <Check style={{ width: 14, height: 14, color: '#16A34A' }} />
      ) : (
        <X style={{ width: 14, height: 14, color: '#DC2626' }} />
      )}
      <span style={{ color: '#374151' }}>{label}</span>
    </div>
  )
}

// Delete Confirmation Modal
function DeleteConfirmModal({
  user,
  onClose,
  onConfirm,
}: {
  user: Profile
  onClose: () => void
  onConfirm: () => Promise<void>
}) {
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await onConfirm()
      onClose()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          width: '100%',
          maxWidth: '400px',
          padding: '24px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            backgroundColor: '#FEE2E2',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
          }}
        >
          <Trash2 style={{ width: 24, height: 24, color: '#DC2626' }} />
        </div>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ fontWeight: 600, fontSize: '18px', marginBottom: '8px' }}>Delete User Profile</div>
          <div style={{ color: '#6B7280', fontSize: '14px' }}>
            Are you sure you want to delete the profile for{' '}
            <strong>{user.full_name || user.email}</strong>? This action cannot be undone.
          </div>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '10px 16px',
              backgroundColor: 'white',
              color: '#374151',
              border: '1px solid #D1D5DB',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '10px 16px',
              backgroundColor: '#DC2626',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: 500,
              cursor: deleting ? 'not-allowed' : 'pointer',
              opacity: deleting ? 0.7 : 1,
            }}
          >
            {deleting ? (
              <>
                <RefreshCw style={{ width: 16, height: 16 }} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 style={{ width: 16, height: 16 }} />
                Delete
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminPanel() {
  const { isSuperAdmin, loading, user } = useAuth()
  const [activeTab, setActiveTab] = useState('users')
  const [users, setUsers] = useState<Profile[]>([])
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([])
  const [loadingData, setLoadingData] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Modal states
  const [editingUser, setEditingUser] = useState<Profile | null>(null)
  const [viewingUser, setViewingUser] = useState<Profile | null>(null)
  const [deletingUser, setDeletingUser] = useState<Profile | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Debug log
  console.log('AdminPanel - loading:', loading, 'isSuperAdmin:', isSuperAdmin, 'user:', user?.email)

  // Redirect if not super admin (but wait for auth to load first)
  if (loading) {
    return (
      <AppLayout title="Admin Panel" subtitle="Loading...">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '400px' }}>
          <RefreshCw className="w-8 h-8 animate-spin" style={{ color: '#003366' }} />
        </div>
      </AppLayout>
    )
  }

  // Check super admin access - allow if email is in admin list or has super admin flag
  const adminEmails = ['ape@apeglobal.io', 'flavio.c@amassgroup.com']
  const hasAccess = isSuperAdmin || (user?.email && adminEmails.includes(user.email))

  if (!hasAccess) {
    return <Navigate to="/lfd" replace />
  }

  // Fetch users with profiles using the profile service
  const fetchUsers = async () => {
    setLoadingData(true)
    try {
      if (searchQuery.trim()) {
        const profiles = await searchProfiles(searchQuery)
        setUsers(profiles)
      } else {
        const profiles = await getAllProfiles()
        setUsers(profiles)
      }
    } catch (err) {
      console.error('Error fetching users:', err)
      toast.error('Failed to load users')
    } finally {
      setLoadingData(false)
    }
  }

  // Fetch integrations
  const fetchIntegrations = async () => {
    setLoadingData(true)
    try {
      const { data, error } = await supabase.from('integrations').select('*').order('created_at', { ascending: false })

      if (error) throw error
      setIntegrations(data || [])
    } catch (err) {
      console.error('Error fetching integrations:', err)
    } finally {
      setLoadingData(false)
    }
  }

  // Fetch workflows
  const fetchWorkflows = async () => {
    setLoadingData(true)
    try {
      const { data, error } = await supabase.from('workflows').select('*').order('created_at', { ascending: false })

      if (error) throw error
      setWorkflows(data || [])
    } catch (err) {
      console.error('Error fetching workflows:', err)
    } finally {
      setLoadingData(false)
    }
  }

  // Handle user update
  const handleUpdateUser = async (userId: string, updates: Partial<Profile>) => {
    try {
      await updateProfile(userId, updates)
      toast.success('User updated successfully')
      fetchUsers()
    } catch (err) {
      console.error('Error updating user:', err)
      toast.error('Failed to update user')
      throw err
    }
  }

  // Handle user delete
  const handleDeleteUser = async (userId: string) => {
    try {
      await deleteProfile(userId)
      toast.success('User profile deleted')
      fetchUsers()
    } catch (err) {
      console.error('Error deleting user:', err)
      toast.error('Failed to delete user')
      throw err
    }
  }

  // Handle toggle super admin
  const handleToggleSuperAdmin = async (userId: string, currentStatus: boolean) => {
    try {
      await setUserAsSuperAdmin(userId, !currentStatus)
      toast.success(currentStatus ? 'Admin privileges removed' : 'Admin privileges granted')
      fetchUsers()
    } catch (err) {
      console.error('Error toggling super admin:', err)
      toast.error('Failed to update admin status')
    }
  }

  // Load data based on active tab
  useEffect(() => {
    if (activeTab === 'users') fetchUsers()
    else if (activeTab === 'integrations' || activeTab === 'llm' || activeTab === 'email' || activeTab === 'storage')
      fetchIntegrations()
    else if (activeTab === 'workflows') fetchWorkflows()
  }, [activeTab])

  // Search effect for users
  useEffect(() => {
    if (activeTab === 'users') {
      const debounce = setTimeout(() => {
        fetchUsers()
      }, 300)
      return () => clearTimeout(debounce)
    }
  }, [searchQuery, activeTab])

  // Filter integrations based on tab and search
  const filteredIntegrations = integrations.filter((i) => {
    const matchesSearch = i.name.toLowerCase().includes(searchQuery.toLowerCase())
    if (activeTab === 'llm') return matchesSearch && ['openai', 'anthropic'].includes(i.integration_type)
    if (activeTab === 'email') return matchesSearch && ['microsoft_email', 'gmail'].includes(i.integration_type)
    if (activeTab === 'storage') return matchesSearch && ['google_drive', 'onedrive'].includes(i.integration_type)
    return matchesSearch
  })

  const filteredWorkflows = workflows.filter((w) => w.name.toLowerCase().includes(searchQuery.toLowerCase()))

  return (
    <AppLayout title="Admin Panel" subtitle="System administration for super admins">
      <div style={{ padding: '24px' }}>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '24px',
            padding: '16px',
            backgroundColor: '#FEF3C7',
            borderRadius: '8px',
            border: '1px solid #F59E0B',
          }}
        >
          <Shield style={{ width: 24, height: 24, color: '#D97706' }} />
          <div>
            <div style={{ fontWeight: 600, color: '#92400E' }}>Super Admin Access</div>
            <div style={{ fontSize: '14px', color: '#B45309' }}>
              You have full administrative privileges. Handle with care.
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '4px',
            borderBottom: '1px solid #E5E7EB',
            marginBottom: '24px',
          }}
        >
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 16px',
                  backgroundColor: 'transparent',
                  border: 'none',
                  borderBottom: isActive ? '2px solid #003366' : '2px solid transparent',
                  color: isActive ? '#003366' : '#6B7280',
                  fontWeight: isActive ? 600 : 400,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <Icon style={{ width: 16, height: 16 }} />
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Search Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '24px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              backgroundColor: '#F9FAFB',
              border: '1px solid #E5E7EB',
              borderRadius: '8px',
              flex: 1,
              maxWidth: '400px',
            }}
          >
            <Search style={{ width: 18, height: 18, color: '#9CA3AF' }} />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                border: 'none',
                backgroundColor: 'transparent',
                outline: 'none',
                fontSize: '14px',
                width: '100%',
              }}
            />
          </div>
          <button
            onClick={() => {
              if (activeTab === 'users') fetchUsers()
              else if (activeTab === 'integrations' || activeTab === 'llm' || activeTab === 'email' || activeTab === 'storage')
                fetchIntegrations()
              else if (activeTab === 'workflows') fetchWorkflows()
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 16px',
              backgroundColor: '#003366',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            <RefreshCw style={{ width: 16, height: 16 }} />
            Refresh
          </button>
          {activeTab === 'users' && (
            <button
              onClick={() => setShowCreateModal(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                backgroundColor: '#16A34A',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              <Plus style={{ width: 16, height: 16 }} />
              Add User
            </button>
          )}
        </div>

        {/* Content Area */}
        <div
          style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            border: '1px solid #E5E7EB',
            overflow: 'hidden',
          }}
        >
          {loadingData ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px',
              }}
            >
              <RefreshCw className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {/* Users Tab */}
              {activeTab === 'users' && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F9FAFB' }}>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        User
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Role
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Department
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Admin
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Created
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'right',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ padding: '48px', textAlign: 'center', color: '#6B7280' }}>
                          No users found
                        </td>
                      </tr>
                    ) : (
                      users.map((profile) => (
                        <tr key={profile.id} style={{ borderTop: '1px solid #E5E7EB' }}>
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <div
                                style={{
                                  width: '36px',
                                  height: '36px',
                                  borderRadius: '50%',
                                  backgroundColor: '#E5E7EB',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontWeight: 600,
                                  color: '#6B7280',
                                  backgroundImage: profile.avatar_url ? `url(${profile.avatar_url})` : undefined,
                                  backgroundSize: 'cover',
                                }}
                              >
                                {!profile.avatar_url &&
                                  (profile.full_name?.[0] || profile.email?.[0] || 'U').toUpperCase()}
                              </div>
                              <div>
                                <div style={{ fontWeight: 500 }}>{profile.full_name || 'No name'}</div>
                                <div style={{ fontSize: '13px', color: '#6B7280' }}>{profile.email}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ padding: '12px 16px', color: '#6B7280' }}>{profile.job_title || '-'}</td>
                          <td style={{ padding: '12px 16px', color: '#6B7280' }}>{profile.department || '-'}</td>
                          <td style={{ padding: '12px 16px' }}>
                            {profile.is_super_admin ? (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '4px 8px',
                                  backgroundColor: '#DCFCE7',
                                  color: '#166534',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                  fontWeight: 500,
                                }}
                              >
                                <Check style={{ width: 12, height: 12 }} /> Super Admin
                              </span>
                            ) : (
                              <span style={{ color: '#9CA3AF', fontSize: '13px' }}>-</span>
                            )}
                          </td>
                          <td style={{ padding: '12px 16px', color: '#6B7280', fontSize: '13px' }}>
                            {new Date(profile.created_at).toLocaleDateString()}
                          </td>
                          <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                              <button
                                onClick={() => setViewingUser(profile)}
                                title="View Details"
                                style={{
                                  padding: '6px',
                                  backgroundColor: 'transparent',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                }}
                              >
                                <Eye style={{ width: 16, height: 16, color: '#6B7280' }} />
                              </button>
                              <button
                                onClick={() => setEditingUser(profile)}
                                title="Edit User"
                                style={{
                                  padding: '6px',
                                  backgroundColor: 'transparent',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                }}
                              >
                                <Edit2 style={{ width: 16, height: 16, color: '#6B7280' }} />
                              </button>
                              <button
                                onClick={() => handleToggleSuperAdmin(profile.id, profile.is_super_admin)}
                                title={profile.is_super_admin ? 'Remove Admin' : 'Make Admin'}
                                style={{
                                  padding: '6px',
                                  backgroundColor: 'transparent',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                }}
                              >
                                <Shield
                                  style={{
                                    width: 16,
                                    height: 16,
                                    color: profile.is_super_admin ? '#16A34A' : '#9CA3AF',
                                  }}
                                />
                              </button>
                              <button
                                onClick={() => setDeletingUser(profile)}
                                title="Delete User"
                                style={{
                                  padding: '6px',
                                  backgroundColor: 'transparent',
                                  border: 'none',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                }}
                              >
                                <Trash2 style={{ width: 16, height: 16, color: '#DC2626' }} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {/* Integrations Tab */}
              {(activeTab === 'integrations' ||
                activeTab === 'llm' ||
                activeTab === 'email' ||
                activeTab === 'storage') && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F9FAFB' }}>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Integration
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Type
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Status
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Created
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'right',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredIntegrations.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: '48px', textAlign: 'center', color: '#6B7280' }}>
                          <div
                            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}
                          >
                            <AlertCircle style={{ width: 32, height: 32, color: '#9CA3AF' }} />
                            <div>No integrations found</div>
                            <div style={{ fontSize: '13px' }}>Run migrations to create the integrations table</div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredIntegrations.map((integration) => (
                        <tr key={integration.id} style={{ borderTop: '1px solid #E5E7EB' }}>
                          <td style={{ padding: '12px 16px', fontWeight: 500 }}>{integration.name}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span
                              style={{
                                padding: '4px 8px',
                                backgroundColor: '#F3F4F6',
                                borderRadius: '4px',
                                fontSize: '12px',
                                fontWeight: 500,
                              }}
                            >
                              {integration.integration_type}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            {integration.is_active ? (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '4px 8px',
                                  backgroundColor: '#DCFCE7',
                                  color: '#166534',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                }}
                              >
                                <Check style={{ width: 12, height: 12 }} /> Active
                              </span>
                            ) : (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  padding: '4px 8px',
                                  backgroundColor: '#FEE2E2',
                                  color: '#991B1B',
                                  borderRadius: '4px',
                                  fontSize: '12px',
                                }}
                              >
                                <X style={{ width: 12, height: 12 }} /> Inactive
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '12px 16px', color: '#6B7280', fontSize: '13px' }}>
                            {new Date(integration.created_at).toLocaleDateString()}
                          </td>
                          <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                            <button
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#F3F4F6',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '13px',
                              }}
                            >
                              Configure
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}

              {/* Workflows Tab */}
              {activeTab === 'workflows' && (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#F9FAFB' }}>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Workflow
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Type
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Trigger
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Status
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'left',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Runs
                      </th>
                      <th
                        style={{
                          padding: '12px 16px',
                          textAlign: 'right',
                          fontSize: '12px',
                          fontWeight: 600,
                          color: '#6B7280',
                          textTransform: 'uppercase',
                        }}
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredWorkflows.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ padding: '48px', textAlign: 'center', color: '#6B7280' }}>
                          <div
                            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}
                          >
                            <Workflow style={{ width: 32, height: 32, color: '#9CA3AF' }} />
                            <div>No workflows found</div>
                            <div style={{ fontSize: '13px' }}>Run migrations to create workflow templates</div>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredWorkflows.map((workflow) => (
                        <tr key={workflow.id} style={{ borderTop: '1px solid #E5E7EB' }}>
                          <td style={{ padding: '12px 16px', fontWeight: 500 }}>{workflow.name}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span
                              style={{
                                padding: '4px 8px',
                                backgroundColor: workflow.workflow_type === 'builtin' ? '#DBEAFE' : '#F3F4F6',
                                color: workflow.workflow_type === 'builtin' ? '#1E40AF' : '#374151',
                                borderRadius: '4px',
                                fontSize: '12px',
                                fontWeight: 500,
                              }}
                            >
                              {workflow.workflow_type}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px', color: '#6B7280', fontSize: '13px' }}>
                            {workflow.trigger_type.replace(/_/g, ' ')}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span
                              style={{
                                padding: '4px 8px',
                                backgroundColor:
                                  workflow.status === 'active'
                                    ? '#DCFCE7'
                                    : workflow.status === 'draft'
                                      ? '#FEF3C7'
                                      : '#FEE2E2',
                                color:
                                  workflow.status === 'active'
                                    ? '#166534'
                                    : workflow.status === 'draft'
                                      ? '#92400E'
                                      : '#991B1B',
                                borderRadius: '4px',
                                fontSize: '12px',
                                fontWeight: 500,
                              }}
                            >
                              {workflow.status}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px', color: '#6B7280' }}>{workflow.run_count}</td>
                          <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                            <button
                              style={{
                                padding: '6px 12px',
                                backgroundColor: '#003366',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                fontSize: '13px',
                              }}
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            </>
          )}
        </div>

        {/* Stats Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '16px',
            marginTop: '24px',
          }}
        >
          <div
            style={{
              padding: '20px',
              backgroundColor: 'white',
              borderRadius: '8px',
              border: '1px solid #E5E7EB',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: '#DBEAFE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Users style={{ width: 20, height: 20, color: '#2563EB' }} />
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 600 }}>{users.length}</div>
                <div style={{ fontSize: '13px', color: '#6B7280' }}>Total Users</div>
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '20px',
              backgroundColor: 'white',
              borderRadius: '8px',
              border: '1px solid #E5E7EB',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: '#DCFCE7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Key style={{ width: 20, height: 20, color: '#16A34A' }} />
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 600 }}>
                  {integrations.filter((i) => i.is_active).length}
                </div>
                <div style={{ fontSize: '13px', color: '#6B7280' }}>Active Integrations</div>
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '20px',
              backgroundColor: 'white',
              borderRadius: '8px',
              border: '1px solid #E5E7EB',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: '#FEF3C7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Workflow style={{ width: 20, height: 20, color: '#D97706' }} />
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 600 }}>
                  {workflows.filter((w) => w.status === 'active').length}
                </div>
                <div style={{ fontSize: '13px', color: '#6B7280' }}>Active Workflows</div>
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '20px',
              backgroundColor: 'white',
              borderRadius: '8px',
              border: '1px solid #E5E7EB',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  backgroundColor: '#EDE9FE',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Shield style={{ width: 20, height: 20, color: '#7C3AED' }} />
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 600 }}>
                  {users.filter((u) => u.is_super_admin).length}
                </div>
                <div style={{ fontSize: '13px', color: '#6B7280' }}>Super Admins</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showCreateModal && (
        <UserCreateModal
          onClose={() => setShowCreateModal(false)}
          onSave={async () => {
            await fetchUsers()
          }}
        />
      )}

      {editingUser && (
        <UserEditModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSave={(updates) => handleUpdateUser(editingUser.id, updates)}
        />
      )}

      {viewingUser && <UserDetailsModal user={viewingUser} onClose={() => setViewingUser(null)} />}

      {deletingUser && (
        <DeleteConfirmModal
          user={deletingUser}
          onClose={() => setDeletingUser(null)}
          onConfirm={() => handleDeleteUser(deletingUser.id)}
        />
      )}
    </AppLayout>
  )
}
