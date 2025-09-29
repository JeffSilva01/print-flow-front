// Re-export and extend existing product types to avoid conflicts
export type {
  ProductType,
  ProductPrice,
  AddProductPriceRequest,
  PriceCalculationRequest,
  PriceCalculationResponse,
  ProductPricesResponse,
  PriceCalculationApiResponse
} from '@/types/products'

// Type aliases for consistency
export type CreateProductPriceData = import('@/types/products').AddProductPriceRequest
export type UpdateProductPriceData = Partial<CreateProductPriceData>

// Additional types for UI functionality
export interface ListProductPricesParams {
  isActive?: boolean
  effectiveDate?: string
  page?: number
  limit?: number
  orderBy?: 'createdAt' | 'effectiveFrom' | 'unitPrice'
  orderDirection?: 'asc' | 'desc'
}

export interface PriceValidationResult {
  isValid: boolean
  errors: string[]
}

export interface PriceStatistics {
  total: number
  active: number
  inactive: number
  expired: number
}

// Helper function types
export interface PriceRangeDisplay {
  label: string
  value: string
  unit: string
}