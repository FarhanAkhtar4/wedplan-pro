'use client'

/**
 * WEDPLAN PRO - Authentication Context
 * Manages user authentication state across the application
 */

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react'
import { useRouter } from 'next/navigation'

// User type
export interface User {
  id: string
  email: string
  name: string
  role: string
  avatar: string | null
}

// Auth context type
interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  updateUser: (user: User) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Auth provider component
export function AuthProvider({ children }: { children: ReactNode }) {
  // Initialize with null to match server render (prevents hydration mismatch)
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  
  const router = useRouter()

  // Load auth state from localStorage on client-side only after mount
  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('wedplan_token')
      const storedUser = localStorage.getItem('wedplan_user')
      
      if (storedToken && storedUser) {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      } else {
        // Clean up any partial data
        localStorage.removeItem('wedplan_token')
        localStorage.removeItem('wedplan_user')
      }
    } catch {
      localStorage.removeItem('wedplan_token')
      localStorage.removeItem('wedplan_user')
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Login function
  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        return { success: false, error: data.error || 'Login failed' }
      }
      
      localStorage.setItem('wedplan_token', data.token)
      localStorage.setItem('wedplan_user', JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)
      
      return { success: true }
    } catch {
      return { success: false, error: 'Network error. Please try again.' }
    }
  }, [])

  // Signup function
  const signup = useCallback(async (name: string, email: string, password: string) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        return { success: false, error: data.error || 'Registration failed' }
      }
      
      localStorage.setItem('wedplan_token', data.token)
      localStorage.setItem('wedplan_user', JSON.stringify(data.user))
      setToken(data.token)
      setUser(data.user)
      
      return { success: true }
    } catch {
      return { success: false, error: 'Network error. Please try again.' }
    }
  }, [])

  // Logout function
  const logout = useCallback(() => {
    localStorage.removeItem('wedplan_token')
    localStorage.removeItem('wedplan_user')
    setToken(null)
    setUser(null)
    router.push('/')
  }, [router])

  // Update user function
  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser)
    localStorage.setItem('wedplan_user', JSON.stringify(updatedUser))
  }, [])

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
