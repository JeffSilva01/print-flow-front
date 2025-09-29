export type ProductType = 'UNIT' | 'SQUARE_METER' | 'TIME' | 'COMPOSITE'

export type UnitOfMeasure = 'UNIT' | 'PACKAGE' | 'THOUSAND' | 'SQUARE_METER' | 'MINUTE'

export interface Product {
  id: string
  name: string
  description?: string
  type: ProductType
  unitOfMeasure: UnitOfMeasure
  minQuantity: number
  minArea: number
  minTime: number
  isActive: boolean
  isDeleted: boolean
  createdAt: string
  updatedAt: string
  deletedAt?: string
}

export interface ProductPrice {
  id: string
  productId: string
  minQuantity?: number
  maxQuantity?: number
  minArea?: number
  maxArea?: number
  minTime?: number
  maxTime?: number
  unitPrice: number
  isActive: boolean
  effectiveFrom: string
  effectiveUntil?: string
  createdAt: string
  isCurrentlyEffective?: boolean
  isExpired?: boolean
}

export interface CreateProductRequest {
  name: string
  description?: string
  type: ProductType
  unitOfMeasure: UnitOfMeasure
  minQuantity?: number
  minArea?: number
  minTime?: number
}

export interface UpdateProductRequest {
  name?: string
  description?: string
  minQuantity?: number
  minArea?: number
  minTime?: number
}

export interface AddProductPriceRequest {
  minQuantity?: number
  maxQuantity?: number
  minArea?: number
  maxArea?: number
  minTime?: number
  maxTime?: number
  unitPrice: number
  effectiveFrom?: string
  effectiveUntil?: string
}

export interface ProductsListParams {
  name?: string
  type?: ProductType
  isActive?: boolean
  includeDeleted?: boolean
  page?: number
  limit?: number
  orderBy?: 'name' | 'createdAt' | 'updatedAt'
  orderDirection?: 'asc' | 'desc'
}

export interface PriceCalculationRequest {
  productId: string
  quantity?: number
  area?: number
  time?: number
  width?: number
  height?: number
  unit?: 'cm' | 'm'
}

export interface PriceCalculationResponse {
  productId: string
  productName: string
  productType: string
  originalQuantity: number
  originalArea?: number
  originalTime?: number
  adjustedQuantity: number
  adjustedArea?: number
  adjustedTime?: number
  unitPrice: number
  totalPrice: number
  wasAdjusted: boolean
  adjustmentReason?: string
  appliedPriceId: string
}

export interface CompositePriceCalculationRequest {
  parentProductId: string
  quantity?: number
  area?: number
  time?: number
  width?: number
  height?: number
  unit?: 'cm' | 'm'
}

export interface BulkPriceCalculationRequest {
  requests: PriceCalculationRequest[]
}

export interface PriceComparisonRequest {
  productId: string
  quantities: number[]
}

export interface ProductsResponse {
  success: true
  data: {
    products: Product[]
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface ProductResponse {
  success: true
  data: Product
}

export interface ProductPricesResponse {
  success: true
  data: ProductPrice[]
}

export interface PriceCalculationApiResponse {
  success: true
  data: PriceCalculationResponse
}

export const PRODUCT_TYPES: Record<ProductType, string> = {
  UNIT: 'Por Unidade',
  SQUARE_METER: 'Por Metro Quadrado',
  TIME: 'Por Tempo',
  COMPOSITE: 'Composto'
}

export const UNITS_OF_MEASURE: Record<UnitOfMeasure, string> = {
  UNIT: 'Unidade',
  PACKAGE: 'Pacote',
  THOUSAND: 'Milheiro',
  SQUARE_METER: 'Metro Quadrado',
  MINUTE: 'Minuto'
}