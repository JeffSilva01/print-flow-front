import axios, { type AxiosResponse } from 'axios'
import { toast } from 'sonner'

const API_BASE_URL = 'http://localhost:3000'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Enable cookies
})

// Simple error handling interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error) => {
    // On 401, redirect to login (backend will handle refresh automatically)
    // But skip for login endpoint to allow form-specific error handling
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      window.location.href = '/login'
      return Promise.reject(error)
    }

    // Only show toast for non-authentication errors to avoid duplicates
    // Login errors are now handled specifically in the LoginForm component
    if (error.response?.status !== 401 && error.response?.status !== 403) {
      const errorMessage = error.response?.data?.message || 'Erro inesperado. Tente novamente.'
      const errorDetails = error.response?.data?.details || error.response?.data?.error || error.message

      toast.error(errorMessage, {
        description: errorDetails !== errorMessage ? errorDetails : undefined,
        duration: 15000, // 15 segundos para erros
        action: {
          label: 'Copiar',
          onClick: () => {
            navigator.clipboard.writeText(errorDetails || errorMessage)
              .then(() => toast.success('Erro copiado!', { duration: 2000 }))
              .catch(() => toast.error('Erro ao copiar'))
          },
        },
      })
    }

    return Promise.reject(error)
  }
)

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: {
    id: string
    email: string
    name: string
  }
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
}

export const authApi = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<ApiResponse<AuthResponse>>('/auth/login', credentials)
    return response.data.data
  },

  getCurrentUser: async (): Promise<{ user: AuthResponse['user'] }> => {
    const response = await api.get<ApiResponse<{ user: AuthResponse['user'] }>>('/auth/me')
    return response.data.data
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout')
  }
}