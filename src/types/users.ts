export interface User {
  id: string
  name: string
  email: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateUserRequest {
  name: string
  email: string
  password: string
}

export interface UpdateUserRequest {
  name?: string
  email?: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface UpdateUserResponse {
  id: string
  name: string
  email: string
  isActive: boolean
  updatedAt: string
}

export interface UsersResponse {
  data: User[]
  total: number
}

export interface UserResponse {
  data: User
}

export interface CreateUserResponse {
  success: boolean
  data: {
    user: User
    accessToken: string
    refreshToken: string
  }
  message: string
}

export interface UpdateUserApiResponse {
  data: UpdateUserResponse
  message: string
}

export interface ApiResponse<T = unknown> {
  data?: T
  message?: string
  error?: string
  statusCode?: number
}

export type UsersListParams = {
  page?: number
  limit?: number
  name?: string
  email?: string
  isActive?: boolean
  orderBy?: 'name' | 'email' | 'createdAt' | 'updatedAt'
  orderDirection?: 'asc' | 'desc'
}