import { z } from 'zod'

// Order status enum
export const orderStatusSchema = z.enum([
  'DRAFT',
  'CONFIRMED',
  'IN_PRODUCTION',
  'READY',
  'DELIVERED',
  'CANCELLED'
])

// Base order schemas
export const createOrderSchema = z.object({
  clientName: z.string()
    .min(1, 'Nome do cliente é obrigatório')
    .max(255, 'Nome muito longo'),
  clientEmail: z.string()
    .email('Email inválido')
    .optional()
    .or(z.literal('')),
  clientPhone: z.string()
    .max(20, 'Telefone muito longo')
    .optional(),
  clientAddress: z.string()
    .max(500, 'Endereço muito longo')
    .optional(),
  status: orderStatusSchema.optional(),
  deliveryDate: z.string()
    .datetime('Data de entrega inválida')
    .optional()
    .or(z.literal('')),
  subtotal: z.number()
    .min(0, 'Subtotal deve ser positivo')
    .optional(),
  discountAmount: z.number()
    .min(0, 'Desconto deve ser positivo')
    .optional(),
  taxAmount: z.number()
    .min(0, 'Taxa deve ser positiva')
    .optional(),
  notes: z.string()
    .max(1000, 'Observações muito longas')
    .optional(),
  internalNotes: z.string()
    .max(1000, 'Observações internas muito longas')
    .optional()
}).refine((data) => {
  // If email is provided, validate it's not empty
  if (data.clientEmail && data.clientEmail.trim() === '') {
    return false
  }
  return true
}, {
  message: 'Email não pode ser vazio',
  path: ['clientEmail']
})

export const createOrderItemSchema = z.object({
  productId: z.string()
    .min(1, 'Produto é obrigatório'),
  quantity: z.number()
    .min(1, 'Quantidade deve ser maior que zero')
    .max(999999, 'Quantidade muito alta'),
  width: z.number()
    .min(0, 'Largura deve ser positiva')
    .max(10000, 'Largura muito grande')
    .optional(),
  height: z.number()
    .min(0, 'Altura deve ser positiva')
    .max(10000, 'Altura muito grande')
    .optional(),
  timeMinutes: z.number()
    .min(0, 'Tempo deve ser positivo')
    .max(100000, 'Tempo muito alto')
    .optional(),
  unitPrice: z.number()
    .min(0, 'Preço unitário deve ser positivo')
    .optional(),
  specifications: z.string()
    .max(1000, 'Especificações muito longas')
    .optional(),
  notes: z.string()
    .max(500, 'Observações muito longas')
    .optional()
})

export const createOrderWithItemsSchema = z.object({
  clientName: z.string()
    .min(1, 'Nome do cliente é obrigatório')
    .max(255, 'Nome muito longo'),
  clientEmail: z.string()
    .email('Email inválido')
    .optional()
    .or(z.literal('')),
  clientPhone: z.string()
    .max(20, 'Telefone muito longo')
    .optional(),
  clientAddress: z.string()
    .max(500, 'Endereço muito longo')
    .optional(),
  status: orderStatusSchema.optional(),
  deliveryDate: z.string()
    .datetime('Data de entrega inválida')
    .optional()
    .or(z.literal('')),
  subtotal: z.number()
    .min(0, 'Subtotal deve ser positivo')
    .optional(),
  discountAmount: z.number()
    .min(0, 'Desconto deve ser positivo')
    .optional(),
  taxAmount: z.number()
    .min(0, 'Taxa deve ser positiva')
    .optional(),
  notes: z.string()
    .max(1000, 'Observações muito longas')
    .optional(),
  internalNotes: z.string()
    .max(1000, 'Observações internas muito longas')
    .optional(),
  items: z.array(createOrderItemSchema)
    .min(1, 'Pelo menos um item é obrigatório')
    .max(100, 'Muitos itens no pedido')
}).refine((data) => {
  // If email is provided, validate it's not empty
  if (data.clientEmail && data.clientEmail.trim() === '') {
    return false
  }
  return true
}, {
  message: 'Email não pode ser vazio',
  path: ['clientEmail']
})

export const updateOrderSchema = z.object({
  clientName: z.string()
    .min(1, 'Nome do cliente é obrigatório')
    .max(255, 'Nome muito longo')
    .optional(),
  clientEmail: z.string()
    .email('Email inválido')
    .optional()
    .or(z.literal('')),
  clientPhone: z.string()
    .max(20, 'Telefone muito longo')
    .optional(),
  clientAddress: z.string()
    .max(500, 'Endereço muito longo')
    .optional(),
  deliveryDate: z.string()
    .datetime('Data de entrega inválida')
    .optional()
    .or(z.literal('')),
  discountAmount: z.number()
    .min(0, 'Desconto deve ser positivo')
    .optional(),
  taxAmount: z.number()
    .min(0, 'Taxa deve ser positiva')
    .optional(),
  notes: z.string()
    .max(1000, 'Observações muito longas')
    .optional(),
  internalNotes: z.string()
    .max(1000, 'Observações internas muito longas')
    .optional()
})

export const updateOrderItemSchema = z.object({
  quantity: z.number()
    .min(1, 'Quantidade deve ser maior que zero')
    .max(999999, 'Quantidade muito alta')
    .optional(),
  width: z.number()
    .min(0, 'Largura deve ser positiva')
    .max(10000, 'Largura muito grande')
    .optional(),
  height: z.number()
    .min(0, 'Altura deve ser positiva')
    .max(10000, 'Altura muito grande')
    .optional(),
  timeMinutes: z.number()
    .min(0, 'Tempo deve ser positivo')
    .max(100000, 'Tempo muito alto')
    .optional(),
  specifications: z.string()
    .max(1000, 'Especificações muito longas')
    .optional(),
  notes: z.string()
    .max(500, 'Observações muito longas')
    .optional()
})

export const updateOrderStatusSchema = z.object({
  status: orderStatusSchema,
  reason: z.string()
    .max(500, 'Motivo muito longo')
    .optional(),
  notes: z.string()
    .max(1000, 'Observações muito longas')
    .optional()
})

// Search and filter schemas
export const ordersSearchSchema = z.object({
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(100).optional().default(20),
  status: orderStatusSchema.optional(),
  clientName: z.string().optional(),
  userId: z.string().optional(),
  dateFrom: z.string().date().optional(),
  dateTo: z.string().date().optional(),
  isActive: z.boolean().optional(),
  withDeleted: z.boolean().optional(),
  orderBy: z.enum([
    'orderNumber',
    'clientName',
    'status',
    'total',
    'deliveryDate',
    'createdAt',
    'updatedAt',
    'orderDate'
  ]).optional().default('orderDate'),
  orderDirection: z.enum(['asc', 'desc']).optional().default('desc')
})

// Price calculation schemas
export const priceCalculationSchema = z.object({
  productId: z.string().min(1, 'Produto é obrigatório'),
  quantity: z.number().min(1, 'Quantidade deve ser maior que zero'),
  width: z.number().min(0, 'Largura deve ser positiva').optional(),
  height: z.number().min(0, 'Altura deve ser positiva').optional(),
  timeMinutes: z.number().min(0, 'Tempo deve ser positivo').optional(),
  discountPercentage: z.number().min(0).max(100, 'Desconto deve ser entre 0 e 100%').optional()
})

export const bulkPriceCalculationSchema = z.object({
  items: z.array(priceCalculationSchema).min(1, 'Pelo menos um item é obrigatório'),
  orderDiscountPercentage: z.number().min(0).max(100, 'Desconto deve ser entre 0 e 100%').optional(),
  taxPercentage: z.number().min(0).max(100, 'Taxa deve ser entre 0 e 100%').optional()
})

// Form schemas for components
export const orderFormSchema = z.object({
  clientName: z.string()
    .min(1, 'Nome do cliente é obrigatório')
    .max(255, 'Nome muito longo'),
  clientEmail: z.string()
    .email('Email inválido')
    .optional()
    .or(z.literal('')),
  clientPhone: z.string()
    .max(20, 'Telefone muito longo')
    .optional(),
  clientAddress: z.string()
    .max(500, 'Endereço muito longo')
    .optional(),
  status: orderStatusSchema.optional(),
  deliveryDate: z.string().optional().refine((date) => {
    if (!date) return true
    const deliveryDate = new Date(date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return deliveryDate >= today
  }, {
    message: 'Data de entrega deve ser hoje ou no futuro'
  }),
  subtotal: z.number()
    .min(0, 'Subtotal deve ser positivo')
    .optional(),
  discountAmount: z.number()
    .min(0, 'Desconto deve ser positivo')
    .optional(),
  taxAmount: z.number()
    .min(0, 'Taxa deve ser positiva')
    .optional(),
  notes: z.string()
    .max(1000, 'Observações muito longas')
    .optional(),
  internalNotes: z.string()
    .max(1000, 'Observações internas muito longas')
    .optional()
}).refine((data) => {
  // If email is provided, validate it's not empty
  if (data.clientEmail && data.clientEmail.trim() === '') {
    return false
  }
  return true
}, {
  message: 'Email não pode ser vazio',
  path: ['clientEmail']
})

export const orderWithItemsFormSchema = z.object({
  clientName: z.string()
    .min(1, 'Nome do cliente é obrigatório')
    .max(255, 'Nome muito longo'),
  clientEmail: z.string()
    .email('Email inválido')
    .optional()
    .or(z.literal('')),
  clientPhone: z.string()
    .max(20, 'Telefone muito longo')
    .optional(),
  clientAddress: z.string()
    .max(500, 'Endereço muito longo')
    .optional(),
  status: orderStatusSchema.optional(),
  deliveryDate: z.string().optional().refine((date) => {
    if (!date) return true
    const deliveryDate = new Date(date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return deliveryDate >= today
  }, {
    message: 'Data de entrega deve ser hoje ou no futuro'
  }),
  subtotal: z.number()
    .min(0, 'Subtotal deve ser positivo')
    .optional(),
  discountAmount: z.number()
    .min(0, 'Desconto deve ser positivo')
    .optional(),
  taxAmount: z.number()
    .min(0, 'Taxa deve ser positiva')
    .optional(),
  notes: z.string()
    .max(1000, 'Observações muito longas')
    .optional(),
  internalNotes: z.string()
    .max(1000, 'Observações internas muito longas')
    .optional(),
  items: z.array(createOrderItemSchema)
    .min(1, 'Pelo menos um item é obrigatório')
    .max(100, 'Muitos itens no pedido')
}).refine((data) => {
  // If email is provided, validate it's not empty
  if (data.clientEmail && data.clientEmail.trim() === '') {
    return false
  }
  return true
}, {
  message: 'Email não pode ser vazio',
  path: ['clientEmail']
})

export const orderItemFormSchema = createOrderItemSchema
export const orderStatusFormSchema = updateOrderStatusSchema

// Export types for use in components
export type CreateOrderFormData = z.infer<typeof createOrderSchema>
export type CreateOrderWithItemsFormData = z.infer<typeof createOrderWithItemsSchema>
export type UpdateOrderFormData = z.infer<typeof updateOrderSchema>
export type OrderItemFormData = z.infer<typeof createOrderItemSchema>
export type UpdateOrderItemFormData = z.infer<typeof updateOrderItemSchema>
export type UpdateOrderStatusFormData = z.infer<typeof updateOrderStatusSchema>
export type OrdersSearchFormData = z.infer<typeof ordersSearchSchema>
export type PriceCalculationFormData = z.infer<typeof priceCalculationSchema>
export type BulkPriceCalculationFormData = z.infer<typeof bulkPriceCalculationSchema>