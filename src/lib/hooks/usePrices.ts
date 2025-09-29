import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { pricesApi } from '../api/prices'
import type {
  CreateProductPriceData,
  UpdateProductPriceData,
  ListProductPricesParams,
} from '../types/prices'

interface ApiError {
  response?: {
    data?: {
      message?: string
    }
  }
  message?: string
}

// Price management hooks
export function usePrices(productId: string, params?: ListProductPricesParams) {
  return useQuery({
    queryKey: ['prices', productId, params],
    queryFn: () => pricesApi.listPrices(productId, params),
    enabled: !!productId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export function useAddPrice(productId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (data: CreateProductPriceData) => pricesApi.addPrice(productId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prices', productId] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success('Preço adicionado com sucesso')
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Erro ao adicionar preço')
    },
  })
}

export function useUpdatePrice(productId: string, priceId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (data: UpdateProductPriceData) => 
      pricesApi.updatePrice(productId, priceId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prices', productId] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success('Preço atualizado com sucesso')
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Erro ao atualizar preço')
    },
  })
}

export function useDeletePrice(productId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ priceId, hard = false }: { priceId: string; hard?: boolean }) => 
      pricesApi.deletePrice(productId, priceId, hard),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['prices', productId] })
      queryClient.invalidateQueries({ queryKey: ['products'] })
      toast.success('Preço removido com sucesso')
    },
    onError: (error: ApiError) => {
      toast.error(error.response?.data?.message || 'Erro ao remover preço')
    },
  })
}

// Note: useCalculatePrice is already implemented in @/hooks/useProducts
// This file focuses on price management (CRUD) operations

// Derived data hooks
export function useActivePrices(productId: string) {
  return usePrices(productId, { isActive: true })
}

export function useHistoricalPrices(productId: string) {
  return usePrices(productId, { isActive: false })
}

export function useCurrentPrices(productId: string, effectiveDate?: string) {
  return usePrices(productId, { 
    isActive: true,
    effectiveDate: effectiveDate || new Date().toISOString()
  })
}

// Custom hook for price validation
export function usePriceValidation() {
  const validatePriceData = (
    data: CreateProductPriceData | UpdateProductPriceData,
    productType: string
  ): { isValid: boolean; errors: string[] } => {
    const errors: string[] = []
    
    // Validate based on product type
    switch (productType) {
      case 'UNIT':
        if (!data.minQuantity && !data.maxQuantity) {
          errors.push('É necessário definir pelo menos uma quantidade mínima ou máxima')
        }
        if (data.minQuantity && data.maxQuantity && data.minQuantity > data.maxQuantity) {
          errors.push('A quantidade mínima não pode ser maior que a máxima')
        }
        if (data.minQuantity && data.minQuantity < 0) {
          errors.push('A quantidade mínima não pode ser negativa')
        }
        if (data.maxQuantity && data.maxQuantity <= 0) {
          errors.push('A quantidade máxima deve ser maior que zero')
        }
        break
        
      case 'SQUARE_METER':
        if (!data.minArea && !data.maxArea) {
          errors.push('É necessário definir pelo menos uma área mínima ou máxima')
        }
        if (data.minArea && data.maxArea && data.minArea > data.maxArea) {
          errors.push('A área mínima não pode ser maior que a máxima')
        }
        if (data.minArea && data.minArea < 0) {
          errors.push('A área mínima não pode ser negativa')
        }
        if (data.maxArea && data.maxArea <= 0) {
          errors.push('A área máxima deve ser maior que zero')
        }
        break
        
      case 'TIME':
        if (!data.minTime && !data.maxTime) {
          errors.push('É necessário definir pelo menos um tempo mínimo ou máximo')
        }
        if (data.minTime && data.maxTime && data.minTime > data.maxTime) {
          errors.push('O tempo mínimo não pode ser maior que o máximo')
        }
        if (data.minTime && data.minTime < 0) {
          errors.push('O tempo mínimo não pode ser negativo')
        }
        if (data.maxTime && data.maxTime <= 0) {
          errors.push('O tempo máximo deve ser maior que zero')
        }
        break
    }
    
    // Common validations
    if (data.unitPrice && data.unitPrice <= 0) {
      errors.push('O preço unitário deve ser maior que zero')
    }
    
    if (data.effectiveFrom && data.effectiveUntil) {
      const fromDate = new Date(data.effectiveFrom)
      const untilDate = new Date(data.effectiveUntil)
      if (fromDate >= untilDate) {
        errors.push('A data final deve ser posterior à data inicial')
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    }
  }
  
  return { validatePriceData }
}