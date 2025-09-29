import { api } from '../api'
import type {
  ProductPrice,
  CreateProductPriceData,
  UpdateProductPriceData,
  ListProductPricesParams,
  ProductPricesResponse
} from '../types/prices'

export const pricesApi = {
  // Product price management
  async addPrice(productId: string, data: CreateProductPriceData): Promise<ProductPrice> {
    const response = await api.post<ProductPricesResponse>(
      `/products/${productId}/prices`,
      data
    )
    // Since the API returns an array, we return the first (newly created) item
    return response.data.data[0]
  },

  async listPrices(
    productId: string, 
    params?: ListProductPricesParams
  ): Promise<ProductPrice[]> {
    const response = await api.get<ProductPricesResponse>(
      `/products/${productId}/prices`,
      { params }
    )
    return response.data.data
  },

  async updatePrice(
    productId: string,
    priceId: string,
    data: UpdateProductPriceData
  ): Promise<ProductPrice> {
    const response = await api.put<ProductPricesResponse>(
      `/products/${productId}/prices/${priceId}`,
      data
    )
    return response.data.data[0]
  },

  async deletePrice(
    productId: string,
    priceId: string,
    hard: boolean = false
  ): Promise<void> {
    await api.delete(
      `/products/${productId}/prices/${priceId}`,
      { params: { hard } }
    )
  },
}

// Helper functions
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export const formatQuantity = (value: number, decimals: number = 0): string => {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export const formatArea = (value: number): string => {
  return `${formatQuantity(value, 2)} m²`
}

export const formatTime = (value: number): string => {
  const hours = Math.floor(value / 60)
  const minutes = value % 60
  
  if (hours === 0) {
    return `${minutes} min`
  }
  
  if (minutes === 0) {
    return `${hours}h`
  }
  
  return `${hours}h ${minutes}min`
}

export const getPriceRangeLabel = (
  price: ProductPrice,
  productType: string
): string => {
  switch (productType) {
    case 'UNIT':
      if (price.minQuantity && price.maxQuantity) {
        return `${formatQuantity(price.minQuantity)} - ${formatQuantity(price.maxQuantity)} unidades`
      }
      if (price.minQuantity) {
        return `A partir de ${formatQuantity(price.minQuantity)} unidades`
      }
      if (price.maxQuantity) {
        return `Até ${formatQuantity(price.maxQuantity)} unidades`
      }
      break

    case 'SQUARE_METER':
      if (price.minArea && price.maxArea) {
        return `${formatArea(price.minArea)} - ${formatArea(price.maxArea)}`
      }
      if (price.minArea) {
        return `A partir de ${formatArea(price.minArea)}`
      }
      if (price.maxArea) {
        return `Até ${formatArea(price.maxArea)}`
      }
      break

    case 'TIME':
      if (price.minTime && price.maxTime) {
        return `${formatTime(price.minTime)} - ${formatTime(price.maxTime)}`
      }
      if (price.minTime) {
        return `A partir de ${formatTime(price.minTime)}`
      }
      if (price.maxTime) {
        return `Até ${formatTime(price.maxTime)}`
      }
      break
  }

  return 'Faixa indefinida'
}

export const validatePriceRange = (
  data: CreateProductPriceData | UpdateProductPriceData,
  productType: string
): string[] => {
  const errors: string[] = []
  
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
      break
  }
  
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
  
  return errors
}