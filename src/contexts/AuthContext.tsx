import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi } from '@/lib/api'
import { toast } from 'sonner'

interface User {
  id: string
  email: string
  name: string
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshAuth: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const queryClient = useQueryClient()

  const { data: userData, isLoading, error } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => authApi.getCurrentUser(),
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  })

  // Simple authentication state calculation
  const isAuthenticated = !isLoading && !error && !!userData?.user

  useEffect(() => {
    if (userData?.user) {
      setUser(userData.user)
    } else if (error) {
      setUser(null)
    }
  }, [userData, error])

  const login = async (email: string, password: string) => {
    try {
      await authApi.login({ email, password })

      // Invalidate and refetch user data (cookies now set by backend)
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })

      toast.success('Login realizado com sucesso!')
    } catch (error: unknown) {
      console.error('Login error:', error)

      // Don't show toast here since LoginForm now handles specific error display
      // Just re-throw the error for the form to handle
      throw error
    }
  }

  const logout = async () => {
    try {
      await authApi.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      setUser(null)
      queryClient.clear()
      toast.success('Logout realizado com sucesso!')
      
      // Redirect to login as backup (in case component doesn't handle it)
      setTimeout(() => {
        if (window.location.pathname !== '/login') {
          window.location.href = '/login'
        }
      }, 100)
    }
  }

  const refreshAuth = () => {
    queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}