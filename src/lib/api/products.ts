import { api } from '../api'
import type {
  ProductsResponse,
  ProductResponse,
  CreateProductRequest,
  UpdateProductRequest,
  ProductsListParams,
  ProductPrice,
  ProductPricesResponse,
  AddProductPriceRequest
} from '@/types/products'

export const productsApi = {
  // Product CRUD operations
  list: async (params?: ProductsListParams): Promise<ProductsResponse> => {
    const searchParams = new URLSearchParams()
    
    if (params?.name) searchParams.set('name', params.name)
    if (params?.type) searchParams.set('type', params.type)
    if (params?.isActive !== undefined) searchParams.set('isActive', String(params.isActive))
    if (params?.includeDeleted) searchParams.set('includeDeleted', String(params.includeDeleted))
    if (params?.page) searchParams.set('page', String(params.page))
    if (params?.limit) searchParams.set('limit', String(params.limit))
    if (params?.orderBy) searchParams.set('orderBy', params.orderBy)
    if (params?.orderDirection) searchParams.set('orderDirection', params.orderDirection)

    const response = await api.get(`/products?${searchParams.toString()}`)
    return response.data
  },

  getById: async (id: string, withPrices?: boolean, withComposition?: boolean): Promise<ProductResponse> => {
    const searchParams = new URLSearchParams()
    if (withPrices) searchParams.set('withPrices', 'true')
    if (withComposition) searchParams.set('withComposition', 'true')
    
    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    const response = await api.get(`/products/${id}${query}`)
    return response.data
  },

  create: async (data: CreateProductRequest): Promise<ProductResponse> => {
    const response = await api.post('/products', data)
    return response.data
  },

  update: async (id: string, data: UpdateProductRequest): Promise<ProductResponse> => {
    const response = await api.put(`/products/${id}`, data)
    return response.data
  },

  delete: async (id: string, hard: boolean = false): Promise<{ success: true; message: string }> => {
    const searchParams = new URLSearchParams()
    if (hard) searchParams.set('hard', 'true')
    
    const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
    const response = await api.delete(`/products/${id}${query}`)
    return response.data
  },

  // Specialized listing methods (compatibility wrappers)
  listActive: async (page?: number, limit?: number): Promise<ProductsResponse> => {
    return productsApi.list({ 
      isActive: true, 
      page, 
      limit 
    })
  },

  listByType: async (type: string, page?: number, limit?: number): Promise<ProductsResponse> => {
    return productsApi.list({ 
      type: type as any, 
      isActive: true, // Only active products by type
      page, 
      limit 
    })
  },

  // Product Prices Operations (consolidated from product-prices.ts)
  prices: {
    add: async (productId: string, data: AddProductPriceRequest): Promise<{ success: true; data: ProductPrice }> => {
      const response = await api.post(`/products/${productId}/prices`, data)
      return response.data
    },

    list: async (
      productId: string, 
      includeInactive?: boolean, 
      effectiveDate?: string
    ): Promise<ProductPricesResponse> => {
      const searchParams = new URLSearchParams()
      if (includeInactive) searchParams.set('includeInactive', 'true')
      if (effectiveDate) searchParams.set('effectiveDate', effectiveDate)
      
      const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
      const response = await api.get(`/products/${productId}/prices${query}`)
      return response.data
    },

    update: async (
      productId: string, 
      priceId: string, 
      data: AddProductPriceRequest
    ): Promise<{ success: true; data: ProductPrice }> => {
      const response = await api.put(`/products/${productId}/prices/${priceId}`, data)
      return response.data
    },

    remove: async (
      productId: string, 
      priceId: string, 
      hard: boolean = false
    ): Promise<{ success: true; message: string }> => {
      const searchParams = new URLSearchParams()
      if (hard) searchParams.set('hard', 'true')
      
      const query = searchParams.toString() ? `?${searchParams.toString()}` : ''
      const response = await api.delete(`/products/${productId}/prices/${priceId}${query}`)
      return response.data
    }
  }
}