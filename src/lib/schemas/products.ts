import { z } from 'zod'
import type { ProductType, UnitOfMeasure } from '@/types/products'

export const productTypeSchema = z.enum(['UNIT', 'SQUARE_METER', 'TIME', 'COMPOSITE'])

export const unitOfMeasureSchema = z.enum(['UNIT', 'PACKAGE', 'THOUSAND', 'SQUARE_METER', 'MINUTE'])

export const createProductSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(255, 'Nome muito longo'),
  description: z.string().max(1000, 'Descrição muito longa').optional(),
  type: productTypeSchema,
  unitOfMeasure: unitOfMeasureSchema,
  minQuantity: z.number().min(0, 'Quantidade mínima deve ser positiva').optional().default(1),
  minArea: z.number().min(0, 'Área mínima deve ser positiva').optional().default(0),
  minTime: z.number().int().min(0, 'Tempo mínimo deve ser positivo').optional().default(0)
}).refine((data) => {
  // Validações específicas por tipo de produto
  if (data.type === 'UNIT' && data.unitOfMeasure === 'SQUARE_METER') {
    return false
  }
  if (data.type === 'SQUARE_METER' && !['SQUARE_METER'].includes(data.unitOfMeasure)) {
    return false
  }
  if (data.type === 'TIME' && data.unitOfMeasure !== 'MINUTE') {
    return false
  }
  return true
}, {
  message: 'Unidade de medida não compatível com o tipo de produto'
})

export const updateProductSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(255, 'Nome muito longo').optional(),
  description: z.string().max(1000, 'Descrição muito longa').optional(),
  minQuantity: z.number().min(0, 'Quantidade mínima deve ser positiva').optional(),
  minArea: z.number().min(0, 'Área mínima deve ser positiva').optional(),
  minTime: z.number().int().min(0, 'Tempo mínimo deve ser positivo').optional()
})

export const addProductPriceSchema = z.object({
  minQuantity: z.number().min(0, 'Quantidade mínima deve ser positiva').optional(),
  maxQuantity: z.number().min(0, 'Quantidade máxima deve ser positiva').optional(),
  minArea: z.number().min(0, 'Área mínima deve ser positiva').optional(),
  maxArea: z.number().min(0, 'Área máxima deve ser positiva').optional(),
  minTime: z.number().int().min(0, 'Tempo mínimo deve ser positivo').optional(),
  maxTime: z.number().int().min(0, 'Tempo máximo deve ser positivo').optional(),
  unitPrice: z.number().min(0.01, 'Preço unitário deve ser maior que zero'),
  effectiveFrom: z.string().datetime().optional(),
  effectiveUntil: z.string().datetime().optional()
}).refine((data) => {
  // Validar que max >= min para os ranges
  if (data.minQuantity !== undefined && data.maxQuantity !== undefined) {
    return data.maxQuantity >= data.minQuantity
  }
  if (data.minArea !== undefined && data.maxArea !== undefined) {
    return data.maxArea >= data.minArea
  }
  if (data.minTime !== undefined && data.maxTime !== undefined) {
    return data.maxTime >= data.minTime
  }
  return true
}, {
  message: 'O valor máximo deve ser maior ou igual ao mínimo'
}).refine((data) => {
  // Validar datas
  if (data.effectiveFrom && data.effectiveUntil) {
    return new Date(data.effectiveUntil) > new Date(data.effectiveFrom)
  }
  return true
}, {
  message: 'Data de fim deve ser posterior à data de início'
})

export const productsListParamsSchema = z.object({
  name: z.string().optional(),
  type: productTypeSchema.optional(),
  includeDeleted: z.boolean().optional(),
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(100).optional().default(20),
  orderBy: z.enum(['name', 'createdAt', 'updatedAt']).optional().default('name'),
  orderDirection: z.enum(['asc', 'desc']).optional().default('asc')
})

export const productFormDefaultValues = {
  name: '',
  description: '',
  type: 'UNIT' as ProductType,
  unitOfMeasure: 'UNIT' as UnitOfMeasure,
  minQuantity: 1,
  minArea: 0,
  minTime: 0
}

export const priceFormDefaultValues = {
  minQuantity: undefined,
  maxQuantity: undefined,
  minArea: undefined,
  maxArea: undefined,
  minTime: undefined,
  maxTime: undefined,
  unitPrice: 0,
  effectiveFrom: undefined,
  effectiveUntil: undefined
}

// Helper para obter campos relevantes baseado no tipo de produto
export const getRelevantFieldsByType = (type: ProductType) => {
  switch (type) {
    case 'UNIT':
      return {
        minFields: ['minQuantity'],
        priceFields: ['minQuantity', 'maxQuantity'],
        calculationFields: ['quantity']
      }
    case 'SQUARE_METER':
      return {
        minFields: ['minArea'],
        priceFields: ['minArea', 'maxArea'],
        calculationFields: ['area', 'width', 'height']
      }
    case 'TIME':
      return {
        minFields: ['minTime'],
        priceFields: ['minTime', 'maxTime'],
        calculationFields: ['time']
      }
    case 'COMPOSITE':
      return {
        minFields: ['minQuantity', 'minArea', 'minTime'],
        priceFields: [],
        calculationFields: ['quantity', 'area', 'time', 'width', 'height']
      }
    default:
      return {
        minFields: [],
        priceFields: [],
        calculationFields: []
      }
  }
}

export type CreateProductFormData = z.infer<typeof createProductSchema>
export type UpdateProductFormData = z.infer<typeof updateProductSchema>
export type AddProductPriceFormData = z.infer<typeof addProductPriceSchema>
export type ProductsListParamsFormData = z.infer<typeof productsListParamsSchema>