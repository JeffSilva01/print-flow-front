import { api } from '../api'
import type {
  OrdersResponse,
  OrderResponse,
  CreateOrderRequest,
  CreateOrderWithItemsRequest,
  UpdateOrderRequest,
  UpdateOrderItemRequest,
  UpdateOrderStatusRequest,
  OrdersListParams,
  OrderStatisticsResponse,
  PriceCalculationRequest,
  PriceCalculationResponse,
  BulkPriceCalculationRequest,
  BulkPriceCalculationResponse,
  CreateOrderItemRequest,
  Order
} from '@/types/orders'

export const ordersApi = {
  // Basic CRUD operations
  list: async (params?: OrdersListParams): Promise<OrdersResponse> => {
    const searchParams = new URLSearchParams()

    if (params?.page) searchParams.set('page', String(params.page))
    if (params?.limit) searchParams.set('limit', String(params.limit))
    if (params?.status) searchParams.set('status', params.status)
    if (params?.clientName) searchParams.set('clientName', params.clientName)
    if (params?.userId) searchParams.set('userId', params.userId)
    if (params?.dateFrom) searchParams.set('dateFrom', params.dateFrom)
    if (params?.dateTo) searchParams.set('dateTo', params.dateTo)
    if (params?.isActive !== undefined) searchParams.set('isActive', String(params.isActive))
    if (params?.withDeleted) searchParams.set('withDeleted', String(params.withDeleted))
    if (params?.orderBy) searchParams.set('orderBy', params.orderBy)
    if (params?.orderDirection) searchParams.set('orderDirection', params.orderDirection)

    const response = await api.get(`/orders?${searchParams.toString()}`)
    return response.data
  },

  getById: async (id: string, withItems?: boolean): Promise<OrderResponse> => {
    const searchParams = new URLSearchParams()
    if (withItems) searchParams.set('withItems', 'true')

    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    const response = await api.get(`/orders/${id}${query}`)
    return response.data
  },

  create: async (data: CreateOrderRequest): Promise<OrderResponse> => {
    const response = await api.post('/orders', data)
    return response.data
  },

  createWithItems: async (data: CreateOrderWithItemsRequest): Promise<OrderResponse> => {
    const response = await api.post('/orders/with-items', data)
    return response.data
  },

  update: async (id: string, data: UpdateOrderRequest): Promise<OrderResponse> => {
    const response = await api.put(`/orders/${id}`, data)
    return response.data
  },

  delete: async (id: string): Promise<{ success: true; message: string }> => {
    const response = await api.delete(`/orders/${id}`)
    return response.data
  },

  // Order items management
  addItem: async (orderId: string, data: CreateOrderItemRequest): Promise<OrderResponse> => {
    const response = await api.post(`/orders/${orderId}/items`, data)
    return response.data
  },

  updateItem: async (orderId: string, itemId: string, data: UpdateOrderItemRequest): Promise<OrderResponse> => {
    const response = await api.put(`/orders/${orderId}/items/${itemId}`, data)
    return response.data
  },

  removeItem: async (orderId: string, itemId: string): Promise<OrderResponse> => {
    const response = await api.delete(`/orders/${orderId}/items/${itemId}`)
    return response.data
  },

  // Order status management
  confirm: async (id: string): Promise<OrderResponse> => {
    const response = await api.post(`/orders/${id}/confirm`)
    return response.data
  },

  cancel: async (id: string): Promise<OrderResponse> => {
    const response = await api.post(`/orders/${id}/cancel`)
    return response.data
  },

  updateStatus: async (id: string, data: UpdateOrderStatusRequest): Promise<OrderResponse> => {
    const response = await api.put(`/orders/${id}/status`, data)
    return response.data
  },

  // Query endpoints
  statistics: async (userId?: string): Promise<OrderStatisticsResponse> => {
    const searchParams = new URLSearchParams()
    if (userId) searchParams.set('userId', userId)

    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    const response = await api.get(`/orders/statistics${query}`)
    return response.data
  },

  recent: async (limit?: number, userId?: string): Promise<{ success: true; data: Order[] }> => {
    const searchParams = new URLSearchParams()
    if (limit) searchParams.set('limit', String(limit))
    if (userId) searchParams.set('userId', userId)

    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    const response = await api.get(`/orders/recent${query}`)
    return response.data
  },

  pending: async (params?: Pick<OrdersListParams, 'page' | 'limit' | 'orderBy' | 'orderDirection'>): Promise<OrdersResponse> => {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.set('page', String(params.page))
    if (params?.limit) searchParams.set('limit', String(params.limit))
    if (params?.orderBy) searchParams.set('orderBy', params.orderBy)
    if (params?.orderDirection) searchParams.set('orderDirection', params.orderDirection)

    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    const response = await api.get(`/orders/pending${query}`)
    return response.data
  },

  dueToday: async (): Promise<{ success: true; data: Order[] }> => {
    const response = await api.get('/orders/due-today')
    return response.data
  },

  dashboard: async (): Promise<OrderStatisticsResponse> => {
    const response = await api.get('/orders/dashboard')
    return response.data
  },

  search: async (
    query: string,
    params?: Pick<OrdersListParams, 'page' | 'limit' | 'orderBy' | 'orderDirection'>
  ): Promise<{ success: true; data: Order[] }> => {
    const searchParams = new URLSearchParams()
    searchParams.set('q', query)
    if (params?.page) searchParams.set('page', String(params.page))
    if (params?.limit) searchParams.set('limit', String(params.limit))
    if (params?.orderBy) searchParams.set('orderBy', params.orderBy)
    if (params?.orderDirection) searchParams.set('orderDirection', params.orderDirection)

    const response = await api.get(`/orders/search?${searchParams.toString()}`)
    return response.data
  },

  history: async (id: string): Promise<{ success: true; data: any[] }> => {
    const response = await api.get(`/orders/${id}/history`)
    return response.data
  },

  // Pricing and calculation endpoints
  calculatePrice: async (data: PriceCalculationRequest): Promise<PriceCalculationResponse> => {
    const response = await api.post('/orders/calculate-price', data)
    return response.data
  },

  calculateBulkPrice: async (data: BulkPriceCalculationRequest): Promise<BulkPriceCalculationResponse> => {
    const response = await api.post('/orders/calculate-bulk-price', data)
    return response.data
  }
}