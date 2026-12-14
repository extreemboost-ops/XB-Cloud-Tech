import React, { createContext, useContext, useState, useEffect } from "react"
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
  login: (
    email: string,
    password: string,
  ) => Promise<{
    success: boolean
    error?: string
  }>
  logout: () => Promise<void>
  checkPermission: (permission: keyof RolePermissions) => boolean
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(
  undefined,
)

interface AuthResponse {
  user: AdminUser
  csrfToken: string
}

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    apiRequest<AuthResponse>("/api/auth/me")
      .then((session) => {
        if (!active) return
        setApiCsrfToken(session.csrfToken)
        setUser(session.user)
      })
      .catch(() => {
        if (!active) return
        setApiCsrfToken(null)
        setUser(null)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const login = async (email: string, password: string): Promise<{
    success: boolean
    error?: string
  }> => {
    try {
      const session = await apiRequest<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      })
      setApiCsrfToken(session.csrfToken)
      setUser(session.user)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Sign in failed.",
      }
    }
  }

  const logout = async () => {
    try {
      await apiRequest<void>("/api/auth/logout", { method: "POST" })
    } finally {
      setApiCsrfToken(null)
      setUser(null)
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
        login,
        logout,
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
