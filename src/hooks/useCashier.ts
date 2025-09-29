import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { cashierApi } from '@/lib/api/cashier'
import type { ProcessPaymentRequest, OrderWithPayment } from '@/types/cashier'
import type { OrdersListParams } from '@/types/orders'
import { toast } from 'sonner'

// Query keys factory for cashier
export const cashierKeys = {
  all: ['cashier'] as const,
  draftOrders: () => [...cashierKeys.all, 'draft-orders'] as const,
  draftOrdersList: (params?: Partial<OrdersListParams>) => [...cashierKeys.draftOrders(), params] as const,
  orderDetails: () => [...cashierKeys.all, 'order-details'] as const,
  orderDetail: (id: string) => [...cashierKeys.orderDetails(), id] as const,
  search: (query: string, params?: Partial<OrdersListParams>) => [...cashierKeys.all, 'search', query, params] as const,
}

// Hook to get DRAFT orders for cashier
export function useDraftOrders(params?: Partial<OrdersListParams>) {
  return useQuery({
    queryKey: cashierKeys.draftOrdersList(params),
    queryFn: () => cashierApi.getDraftOrders(params),
    staleTime: 30 * 1000, // 30 seconds - fresh data for cashier
    gcTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Hook to get order details for cashier
export function useOrderForCashier(orderId: string) {
  return useQuery({
    queryKey: cashierKeys.orderDetail(orderId),
    queryFn: () => cashierApi.getOrderDetails(orderId),
    enabled: !!orderId,
    staleTime: 1 * 60 * 1000, // 1 minute
  })
}

// Hook to search DRAFT orders
export function useSearchDraftOrders(query: string, params?: Partial<OrdersListParams>) {
  return useQuery({
    queryKey: cashierKeys.search(query, params),
    queryFn: () => cashierApi.searchDraftOrders(query, params),
    enabled: !!query && query.trim().length > 0,
    staleTime: 30 * 1000, // 30 seconds
  })
}

// Hook to process payment
export function useProcessPayment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ orderId, paymentData }: { orderId: string; paymentData: ProcessPaymentRequest }) =>
      cashierApi.processPayment(orderId, paymentData),
    onSuccess: (data, variables) => {
      console.log('Payment processing success data:', data)
      console.log('Variables:', variables)

      // Invalidate and refetch draft orders list
      queryClient.invalidateQueries({ queryKey: cashierKeys.draftOrders() })

      // Remove the specific order from cache since it's no longer DRAFT
      queryClient.removeQueries({ queryKey: cashierKeys.orderDetail(variables.orderId) })

      // Invalidate financial queries to refresh cash register data
      queryClient.invalidateQueries({ queryKey: ['financial'] })

      // Show success message with safe property access
      const orderNumber = data?.orderNumber || variables.orderId
      const paymentMethod = data?.paymentMethod || 'N/A'
      const total = data?.total || 0

      toast.success(`Pagamento processado com sucesso! Pedido ${orderNumber} confirmado.`, {
        description: `Forma de pagamento: ${paymentMethod} - Valor: ${new Intl.NumberFormat('pt-BR', {
          style: 'currency',
          currency: 'BRL'
        }).format(total)}`,
      })
    },
    onError: (error: any) => {
      console.error('Payment processing error:', error)
      const message = error?.response?.data?.message || error?.message || 'Erro ao processar pagamento'
      const details = error?.response?.data?.details || error?.stack || 'Erro desconhecido'

      toast.error('Erro ao processar pagamento', {
        description: message,
        duration: 15000,
        action: {
          label: 'Copiar Erro',
          onClick: () => {
            navigator.clipboard.writeText(`${message}\n\nDetalhes: ${details}`)
              .then(() => toast.success('Erro copiado!', { duration: 2000 }))
              .catch(() => toast.error('Erro ao copiar'))
          },
        },
      })
    },
  })
}