export type OrderStatus = 'DRAFT' | 'CONFIRMED' | 'IN_PRODUCTION' | 'READY' | 'DELIVERED' | 'CANCELLED'

export interface Order {
  id: string
  orderNumber: string
  clientName: string
  clientEmail?: string
  clientPhone?: string
  clientAddress?: string
  userId: string
  status: OrderStatus
  orderDate: string
  deliveryDate?: string
  completedDate?: string
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
  notes?: string
  internalNotes?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  deletedAt?: string
  items?: OrderItem[]
}

export interface OrderItem {
  id: string
  orderId: string
  productId: string
  productName: string
  productType: string
  quantity: number
  width?: number
  height?: number
  area?: number
  timeMinutes?: number
  unitPrice: number
  itemTotal: number
  specifications?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface CreateOrderRequest {
  clientName: string
  clientEmail?: string
  clientPhone?: string
  clientAddress?: string
  status?: OrderStatus
  deliveryDate?: string
  subtotal?: number
  discountAmount?: number
  taxAmount?: number
  notes?: string
  internalNotes?: string
}

export interface CreateOrderWithItemsRequest extends CreateOrderRequest {
  items: CreateOrderItemRequest[]
}

export interface CreateOrderItemRequest {
  productId: string
  quantity: number
  width?: number
  height?: number
  timeMinutes?: number
  unitPrice?: number
  specifications?: string
  notes?: string
}

export interface UpdateOrderRequest {
  clientName?: string
  clientEmail?: string
  clientPhone?: string
  clientAddress?: string
  deliveryDate?: string
  discountAmount?: number
  taxAmount?: number
  notes?: string
  internalNotes?: string
}

export interface UpdateOrderItemRequest {
  quantity?: number
  width?: number
  height?: number
  timeMinutes?: number
  specifications?: string
  notes?: string
}

export interface UpdateOrderStatusRequest {
  status: OrderStatus
  reason?: string
  notes?: string
}

export interface OrdersListParams {
  page?: number
  limit?: number
  status?: OrderStatus
  clientName?: string
  userId?: string
  dateFrom?: string
  dateTo?: string
  isActive?: boolean
  withDeleted?: boolean
  orderBy?: 'orderNumber' | 'clientName' | 'status' | 'total' | 'deliveryDate' | 'createdAt' | 'updatedAt' | 'orderDate'
  orderDirection?: 'asc' | 'desc'
}

export interface OrdersResponse {
  success: true
  data: {
    orders: Order[]
    pagination: {
      page: number
      limit: number
      total: number
      totalPages: number
      hasNextPage: boolean
      hasPrevPage: boolean
    }
  }
}

export interface OrderResponse {
  success: true
  data: Order
}

export interface OrderStatistics {
  totalOrders: number
  pendingOrders: number
  completedThisMonth: number
  revenue: number
  recentOrders: Order[]
  ordersByStatus: Record<OrderStatus, number>
}

export interface OrderStatisticsResponse {
  success: true
  data: OrderStatistics
}

export interface PriceCalculationRequest {
  productId: string
  quantity: number
  width?: number
  height?: number
  timeMinutes?: number
  discountPercentage?: number
}

export interface BulkPriceCalculationRequest {
  items: PriceCalculationRequest[]
  orderDiscountPercentage?: number
  taxPercentage?: number
}

export interface PriceCalculationResponse {
  success: true
  data: {
    unitPrice: number
    totalPrice: number
    discountAmount?: number
  }
}

export interface BulkPriceCalculationResponse {
  success: true
  data: {
    items: Array<{
      productId: string
      unitPrice: number
      totalPrice: number
      discountAmount?: number
    }>
    subtotal: number
    orderDiscountAmount?: number
    taxAmount?: number
    total: number
  }
}

// Status display helpers
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  DRAFT: 'Aguardando Pagamento',
  CONFIRMED: 'Confirmado',
  IN_PRODUCTION: 'Em Produção',
  READY: 'Pronto',
  DELIVERED: 'Entregue',
  CANCELLED: 'Cancelado'
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  DRAFT: 'bg-orange-100 text-orange-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  IN_PRODUCTION: 'bg-yellow-100 text-yellow-800',
  READY: 'bg-green-100 text-green-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-red-100 text-red-800'
}

// Validation constants
export const ORDER_STATUS_OPTIONS = Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => ({
  value: value as OrderStatus,
  label
}))