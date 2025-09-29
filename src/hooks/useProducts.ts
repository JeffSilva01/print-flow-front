import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { productsApi } from '@/lib/api/products'
import type {
  ProductsListParams,
  CreateProductRequest,
  UpdateProductRequest
} from '@/types/products'

// Optimized Query Keys - unified structure for better cache management
export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (params?: ProductsListParams) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: string, withPrices?: boolean, withComposition?: boolean) => 
    [...productKeys.details(), id, { withPrices, withComposition }] as const,
  // Legacy compatibility keys - will map to unified list with filters
  active: (page?: number, limit?: number) => 
    [...productKeys.lists(), { isActive: true, page, limit }] as const,
  byType: (type: string, page?: number, limit?: number) => 
    [...productKeys.lists(), { type, isActive: true, page, limit }] as const,
  calculations: () => [...productKeys.all, 'calculations'] as const,
}

// List products hook
export function useProducts(params?: ProductsListParams) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => productsApi.list(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Get product by ID hook
export function useProduct(id: string, withPrices?: boolean, withComposition?: boolean) {
  return useQuery({
    queryKey: productKeys.detail(id, withPrices, withComposition),
    queryFn: () => productsApi.getById(id, withPrices, withComposition),
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error: any) => {
      // Don't retry if it's a validation error (400) or not found (404)
      if (error?.response?.status === 400 || error?.response?.status === 404) {
        return false
      }
      return failureCount < 3
    }
  })
}

// Active products hook (uses unified API with filters)
export function useActiveProducts(page?: number, limit?: number) {
  return useQuery({
    queryKey: productKeys.active(page, limit),
    queryFn: () => productsApi.list({ isActive: true, page, limit }),
    staleTime: 5 * 60 * 1000,
  })
}

// Active products with prices hook
export function useActiveProductsWithPrices(page?: number, limit?: number) {
  return useQuery({
    queryKey: [...productKeys.active(page, limit), 'withPrices'],
    queryFn: async () => {
      // First get the list of products
      const productsResponse = await productsApi.list({ isActive: true, page, limit })

      // Then fetch each product with prices to filter those with prices
      const productsWithPricesPromises = productsResponse.data.products.map(async (product) => {
        try {
          const productWithPrices = await productsApi.getById(product.id, true)
          // Check if product has current effective prices
          const hasCurrentPrices = productWithPrices.data.currentPrices &&
                                    productWithPrices.data.currentPrices.length > 0
          return hasCurrentPrices ? productWithPrices.data : null
        } catch {
          return null // If error fetching prices, exclude product
        }
      })

      const productsWithPrices = await Promise.all(productsWithPricesPromises)
      const validProducts = productsWithPrices.filter(product => product !== null)

      return {
        ...productsResponse,
        data: {
          ...productsResponse.data,
          products: validProducts,
          total: validProducts.length
        }
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}

// Products by type hook (uses unified API with filters)
export function useProductsByType(type: string, page?: number, limit?: number) {
  return useQuery({
    queryKey: productKeys.byType(type, page, limit),
    queryFn: () => productsApi.list({ type: type as any, isActive: true, page, limit }),
    enabled: !!type,
    staleTime: 5 * 60 * 1000,
  })
}

// Create product mutation
export function useCreateProduct() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (data: CreateProductRequest) => productsApi.create(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() })
      toast.success('Produto criado com sucesso!')
      return data
    },
    onError: (error: any) => {
      console.error('Error creating product:', error)
      toast.error(error.response?.data?.message || 'Erro ao criar produto')
    },
  })
}

// Update product mutation
export function useUpdateProduct() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProductRequest }) => 
      productsApi.update(id, data),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() })
      queryClient.invalidateQueries({ queryKey: productKeys.detail(variables.id) })
      toast.success('Produto atualizado com sucesso!')
      return data
    },
    onError: (error: any) => {
      console.error('Error updating product:', error)
      toast.error(error.response?.data?.message || 'Erro ao atualizar produto')
    },
  })
}

// Delete product mutation
export function useDeleteProduct() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, hard }: { id: string; hard?: boolean }) => 
      productsApi.delete(id, hard),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: productKeys.lists() })
      queryClient.invalidateQueries({ queryKey: productKeys.detail(variables.id) })
      toast.success(data.message || 'Produto excluído com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error deleting product:', error)
      toast.error(error.response?.data?.message || 'Erro ao excluir produto')
    },
  })
}