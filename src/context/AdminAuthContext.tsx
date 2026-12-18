import React, { createContext, useContext, useState, useEffect } from "react"
import { useLocation } from "react-router-dom"
import {
  AdminUser,
  UserRole,
  RolePermissions,
  ROLE_PERMISSIONS,
} from "../types/adminCms"
import { apiRequest, setApiCsrfToken } from "../services/apiClient"

interface AdminAuthContextType {
  user: AdminUser | null
  role: UserRole | null
  permissions: RolePermissions | null
  isAuthenticated: boolean
  isLoading: boolean
  mfaPending: boolean
  login: (
    email: string,
    password: string,
  ) => Promise<{
    success: boolean
    error?: string
  }>
  completeMfa: (code: string) => Promise<{ success: boolean; error?: string }>
  cancelMfa: () => void
  logout: () => Promise<void>
  logoutAll: () => Promise<void>
  checkPermission: (permission: keyof RolePermissions) => boolean
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(
  undefined,
)

interface AuthResponse {
  user: AdminUser
  csrfToken: string
  expiresAt: string
}

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const location = useLocation()
  const [user, setUser] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [sessionExpiresAt, setSessionExpiresAt] = useState<number | null>(null)
  const [mfaChallengeToken, setMfaChallengeToken] = useState<string | null>(null)
  const isAdminRoute = location.pathname.startsWith("/admin")

  useEffect(() => {
    if (!isAdminRoute) {
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    let active = true
    apiRequest<AuthResponse>("/api/auth/me")
      .then((session) => {
        if (!active) return
        setApiCsrfToken(session.csrfToken)
        setUser(session.user)
        setSessionExpiresAt(Date.parse(session.expiresAt))
      })
      .catch(() => {
        if (!active) return
        setApiCsrfToken(null)
        setUser(null)
        setSessionExpiresAt(null)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [isAdminRoute])

  useEffect(() => {
    if (!sessionExpiresAt) return
    const remaining = sessionExpiresAt - Date.now()
    if (remaining <= 0) {
      setApiCsrfToken(null); setUser(null); setSessionExpiresAt(null)
      return
    }
    const timeout = window.setTimeout(() => {
      setApiCsrfToken(null); setUser(null); setSessionExpiresAt(null)
    }, remaining)
    return () => window.clearTimeout(timeout)
  }, [sessionExpiresAt])

  const login = async (email: string, password: string): Promise<{
    success: boolean
    mfaRequired?: boolean
    error?: string
  }> => {
    try {
      const session = await apiRequest<AuthResponse | { mfaRequired: true; challengeToken: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      })
      if (!("csrfToken" in session)) {
        setMfaChallengeToken(session.challengeToken)
        return { success: true, mfaRequired: true }
      }
      setMfaChallengeToken(null)
      setApiCsrfToken(session.csrfToken)
      setUser(session.user)
      setSessionExpiresAt(Date.parse(session.expiresAt))
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Sign in failed.",
      }
    }
  }

  const completeMfa = async (code: string): Promise<{ success: boolean; error?: string }> => {
    if (!mfaChallengeToken) return { success: false, error: "Sign in again to request a new verification code." }
    try {
      const session = await apiRequest<AuthResponse>("/api/auth/mfa/verify", {
        method: "POST",
        body: JSON.stringify({ challengeToken: mfaChallengeToken, code }),
      })
      setMfaChallengeToken(null)
      setApiCsrfToken(session.csrfToken)
      setUser(session.user)
      setSessionExpiresAt(Date.parse(session.expiresAt))
      return { success: true }
    } catch (error) {
      return { success: false, error: error instanceof Error ? error.message : "MFA verification failed." }
    }
  }

  const cancelMfa = () => setMfaChallengeToken(null)

  const logout = async () => {
    try {
      await apiRequest<void>("/api/auth/logout", { method: "POST" })
    } finally {
      setMfaChallengeToken(null)
      setApiCsrfToken(null)
      setUser(null)
      setSessionExpiresAt(null)
    }
  }

  const logoutAll = async () => {
    try {
      await apiRequest<void>("/api/auth/logout-all", { method: "POST" })
    } finally {
      setMfaChallengeToken(null)
      setApiCsrfToken(null); setUser(null); setSessionExpiresAt(null)
    }
  }

  const role = user ? user.role : null
  const permissions = role ? ROLE_PERMISSIONS[role] : null

  const checkPermission = (permission: keyof RolePermissions): boolean => {
    if (!permissions) return false
    return Boolean(permissions[permission])
  }

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        role,
        permissions,
        isAuthenticated: Boolean(user),
        isLoading,
        mfaPending: Boolean(mfaChallengeToken),
        login,
        completeMfa,
        cancelMfa,
        logout,
        logoutAll,
        checkPermission,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext)
  if (!context) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider")
  }
  return context
}
