import { api } from '../api'
import type { ProcessPaymentRequest, ProcessPaymentResponse, OrderWithPayment } from '@/types/cashier'
import type { OrdersListParams } from '@/types/orders'

export const cashierApi = {
  // Get orders with DRAFT status (for cashier)
  async getDraftOrders(params?: Partial<OrdersListParams>) {
    const queryParams = new URLSearchParams({
      status: 'DRAFT',
      ...params,
      page: String(params?.page || 1),
      limit: String(params?.limit || 20),
      orderBy: params?.orderBy || 'orderDate',
      orderDirection: params?.orderDirection || 'desc'
    } as Record<string, string>)

    const response = await api.get(`/orders?${queryParams}`)
    return response.data
  },

  // Get order details with payment information
  async getOrderDetails(orderId: string): Promise<{ data: OrderWithPayment }> {
    const response = await api.get(`/orders/${orderId}?withItems=true`)
    return response.data
  },

  // Process payment for an order
  async processPayment(orderId: string, paymentData: ProcessPaymentRequest): Promise<ProcessPaymentResponse> {
    const response = await api.post(`/orders/${orderId}/process-payment`, paymentData)
    console.log('Process payment API response:', response.data)

    // The backend returns { success: true, data: ProcessPaymentResponseDto }
    // So we need to extract the data property
    if (response.data?.success && response.data?.data) {
      return response.data.data
    } else {
      // Fallback for unexpected response structure
      return response.data || response
    }
  },

  // Search DRAFT orders by client name or order number
  async searchDraftOrders(query: string, params?: Partial<OrdersListParams>) {
    const queryParams = new URLSearchParams({
      q: query,
      status: 'DRAFT', // Only search DRAFT orders in cashier
      page: String(params?.page || 1),
      limit: String(params?.limit || 20),
      orderBy: params?.orderBy || 'orderDate',
      orderDirection: params?.orderDirection || 'desc'
    } as Record<string, string>)

    const response = await api.get(`/orders/search?${queryParams}`)
    return response.data
  }
}