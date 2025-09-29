// Payment methods available in the cashier
export type PaymentMethod =
  | 'CASH'
  | 'DEBIT_CARD'
  | 'CREDIT_CARD'
  | 'PIX'
  | 'TRANSFER'

// Payment method labels for display
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: 'Dinheiro',
  DEBIT_CARD: 'Cartão de Débito',
  CREDIT_CARD: 'Cartão de Crédito',
  PIX: 'PIX',
  TRANSFER: 'Transferência Bancária'
}

// Payment method colors for UI
export const PAYMENT_METHOD_COLORS: Record<PaymentMethod, string> = {
  CASH: 'bg-green-100 text-green-800 border-green-200',
  DEBIT_CARD: 'bg-blue-100 text-blue-800 border-blue-200',
  CREDIT_CARD: 'bg-purple-100 text-purple-800 border-purple-200',
  PIX: 'bg-teal-100 text-teal-800 border-teal-200',
  TRANSFER: 'bg-orange-100 text-orange-800 border-orange-200'
}

// Request to process payment
export interface ProcessPaymentRequest {
  paymentMethod: PaymentMethod
  paymentNotes?: string
}

// Response after processing payment
export interface ProcessPaymentResponse {
  success: boolean
  orderId: string
  orderNumber: string
  paymentMethod: PaymentMethod
  paymentDate: string
  total: number
}

// Extended order type with payment information
export interface OrderWithPayment {
  id: string
  orderNumber: string
  clientName: string
  clientEmail?: string
  clientPhone?: string
  status: string
  orderDate: string
  deliveryDate?: string
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
  paymentMethod?: PaymentMethod
  paymentDate?: string
  paymentNotes?: string
  processedBy?: string
  items?: Array<{
    id: string
    productName: string
    quantity: number
    unitPrice: number
    itemTotal: number
    specifications?: string
  }>
}