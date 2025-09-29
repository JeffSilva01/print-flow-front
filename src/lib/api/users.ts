import { api } from '../api'
import type {
  UsersResponse,
  UserResponse,
  CreateUserRequest,
  CreateUserResponse,
  UpdateUserRequest,
  UpdateUserApiResponse,
  ChangePasswordRequest,
  UsersListParams
} from '@/types/users'

export const usersApi = {
  // User CRUD operations
  create: async (data: CreateUserRequest): Promise<CreateUserResponse> => {
    const response = await api.post('/auth/register', data)
    return response.data
  },

  list: async (params?: UsersListParams): Promise<UsersResponse> => {
    const searchParams = new URLSearchParams()

    if (params?.name) searchParams.set('name', params.name)
    if (params?.email) searchParams.set('email', params.email)
    if (params?.isActive !== undefined) searchParams.set('isActive', String(params.isActive))
    if (params?.page) searchParams.set('page', String(params.page))
    if (params?.limit) searchParams.set('limit', String(params.limit))
    if (params?.orderBy) searchParams.set('orderBy', params.orderBy)
    if (params?.orderDirection) searchParams.set('orderDirection', params.orderDirection)

    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    const response = await api.get(`/users${query}`)
    return response.data
  },

  getById: async (id: string): Promise<UserResponse> => {
    const response = await api.get(`/users/${id}`)
    return response.data
  },

  update: async (id: string, data: UpdateUserRequest): Promise<UpdateUserApiResponse> => {
    const response = await api.put(`/users/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<{ message: string }> => {
    const response = await api.delete(`/users/${id}`)
    return response.data
  },

  changePassword: async (id: string, data: ChangePasswordRequest): Promise<{ message: string }> => {
    const response = await api.patch(`/users/${id}/change-password`, data)
    return response.data
  },

  activate: async (id: string): Promise<{ message: string }> => {
    const response = await api.patch(`/users/${id}/activate`)
    return response.data
  },

  deactivate: async (id: string): Promise<{ message: string }> => {
    const response = await api.patch(`/users/${id}/deactivate`)
    return response.data
  }
}