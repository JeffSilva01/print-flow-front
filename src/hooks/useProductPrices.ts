import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { productsApi } from '@/lib/api/products'
import { productKeys } from './useProducts'
import type { AddProductPriceRequest } from '@/types/products'

// Query Keys for prices
export const priceKeys = {
  all: ['product-prices'] as const,
  lists: () => [...priceKeys.all, 'list'] as const,
  list: (productId: string, includeInactive?: boolean, effectiveDate?: string) => 
    [...priceKeys.lists(), productId, { includeInactive, effectiveDate }] as const,
}

// List product prices hook
export function useProductPrices(
  productId: string, 
  includeInactive?: boolean, 
  effectiveDate?: string
) {
  return useQuery({
    queryKey: priceKeys.list(productId, includeInactive, effectiveDate),
    queryFn: () => productsApi.prices.list(productId, includeInactive, effectiveDate),
    enabled: !!productId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

// Add price mutation
export function useAddProductPrice() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ productId, data }: { productId: string; data: AddProductPriceRequest }) => 
      productsApi.prices.add(productId, data),
    onSuccess: (data, variables) => {
      // Invalidate price lists for this product
      queryClient.invalidateQueries({ queryKey: priceKeys.lists() })
      // Also invalidate product details if they include prices
      queryClient.invalidateQueries({ 
        queryKey: productKeys.detail(variables.productId, true) 
      })
      toast.success('Preço adicionado com sucesso!')
      return data
    },
    onError: (error: any) => {
      console.error('Error adding price:', error)
      toast.error(error.response?.data?.message || 'Erro ao adicionar preço')
    },
  })
}

// Update price mutation
export function useUpdateProductPrice() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ 
      productId, 
      priceId, 
      data 
    }: { 
      productId: string; 
      priceId: string; 
      data: AddProductPriceRequest 
    }) => productsApi.prices.update(productId, priceId, data),
    onSuccess: (data, variables) => {
      // Invalidate price lists for this product
      queryClient.invalidateQueries({ queryKey: priceKeys.lists() })
      // Also invalidate product details if they include prices
      queryClient.invalidateQueries({ 
        queryKey: productKeys.detail(variables.productId, true) 
      })
      toast.success('Preço atualizado com sucesso!')
      return data
    },
    onError: (error: any) => {
      console.error('Error updating price:', error)
      toast.error(error.response?.data?.message || 'Erro ao atualizar preço')
    },
  })
}

// Remove price mutation
export function useRemoveProductPrice() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ 
      productId, 
      priceId, 
      hard 
    }: { 
      productId: string; 
      priceId: string; 
      hard?: boolean 
    }) => productsApi.prices.remove(productId, priceId, hard),
    onSuccess: (data, variables) => {
      // Invalidate price lists for this product
      queryClient.invalidateQueries({ queryKey: priceKeys.lists() })
      // Also invalidate product details if they include prices
      queryClient.invalidateQueries({ 
        queryKey: productKeys.detail(variables.productId, true) 
      })
      toast.success(data.message || 'Preço removido com sucesso!')
    },
    onError: (error: any) => {
      console.error('Error removing price:', error)
      toast.error(error.response?.data?.message || 'Erro ao remover preço')
    },
  })
}