import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersApi } from '@/lib/api/orders'
import type {
  OrdersListParams,
  CreateOrderRequest,
  CreateOrderWithItemsRequest,
  UpdateOrderRequest,
  UpdateOrderStatusRequest,
  CreateOrderItemRequest,
  UpdateOrderItemRequest
} from '@/types/orders'
import { toast } from 'sonner'

// Query keys factory
export const ordersKeys = {
  all: ['orders'] as const,
  lists: () => [...ordersKeys.all, 'list'] as const,
  list: (params?: OrdersListParams) => [...ordersKeys.lists(), params] as const,
  details: () => [...ordersKeys.all, 'detail'] as const,
  detail: (id: string, withItems?: boolean) => [...ordersKeys.details(), id, withItems] as const,
  statistics: (userId?: string) => [...ordersKeys.all, 'statistics', userId] as const,
  recent: (limit?: number, userId?: string) => [...ordersKeys.all, 'recent', limit, userId] as const,
  pending: (params?: any) => [...ordersKeys.all, 'pending', params] as const,
  dueToday: () => [...ordersKeys.all, 'due-today'] as const,
  dashboard: () => [...ordersKeys.all, 'dashboard'] as const,
  search: (query: string, params?: any) => [...ordersKeys.all, 'search', query, params] as const,
  history: (id: string) => [...ordersKeys.all, 'history', id] as const
}

// List orders hook
export function useOrders(params?: OrdersListParams) {
  return useQuery({
    queryKey: ordersKeys.list(params),
    queryFn: () => ordersApi.list(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}

// Get single order hook
export function useOrder(id: string, withItems?: boolean) {
  return useQuery({
    queryKey: ordersKeys.detail(id, withItems),
    queryFn: () => ordersApi.getById(id, withItems),
    enabled: !!id,
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

// Order statistics hook
export function useOrderStatistics(userId?: string) {
  return useQuery({
    queryKey: ordersKeys.statistics(userId),
    queryFn: () => ordersApi.statistics(userId),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Recent orders hook
export function useRecentOrders(limit?: number, userId?: string) {
  return useQuery({
    queryKey: ordersKeys.recent(limit, userId),
    queryFn: () => ordersApi.recent(limit, userId),
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

// Pending orders hook
export function usePendingOrders(params?: any) {
  return useQuery({
    queryKey: ordersKeys.pending(params),
    queryFn: () => ordersApi.pending(params),
    staleTime: 1 * 60 * 1000, // 1 minute
  })
}

// Due today orders hook
export function useOrdersDueToday() {
  return useQuery({
    queryKey: ordersKeys.dueToday(),
    queryFn: () => ordersApi.dueToday(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Dashboard data hook
export function useOrdersDashboard() {
  return useQuery({
    queryKey: ordersKeys.dashboard(),
    queryFn: () => ordersApi.dashboard(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

// Search orders hook
export function useSearchOrders(query: string, params?: any) {
  return useQuery({
    queryKey: ordersKeys.search(query, params),
    queryFn: () => ordersApi.search(query, params),
    enabled: !!query && query.trim().length > 0,
    staleTime: 30 * 1000, // 30 seconds
  })
}

// Order history hook
export function useOrderHistory(id: string) {
  return useQuery({
    queryKey: ordersKeys.history(id),
    queryFn: () => ordersApi.history(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Mutation hooks
export function useCreateOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ordersApi.create,
    onSuccess: (data) => {
      // Invalidate and refetch orders list
      queryClient.invalidateQueries({ queryKey: ordersKeys.lists() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.statistics() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.dashboard() })

      toast.success(`Pedido ${data.data.orderNumber} criado com sucesso!`)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao criar pedido')
    }
  })
}

export function useCreateOrderWithItems() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ordersApi.createWithItems,
    onSuccess: (data) => {
      // Invalidate and refetch orders list
      queryClient.invalidateQueries({ queryKey: ordersKeys.lists() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.statistics() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.dashboard() })

      toast.success(`Pedido ${data.data.orderNumber} criado com itens!`)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao criar pedido com itens')
    }
  })
}

export function useUpdateOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrderRequest }) =>
      ordersApi.update(id, data),
    onSuccess: (data, variables) => {
      // Update specific order in cache
      queryClient.setQueryData(ordersKeys.detail(variables.id), data)
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: ordersKeys.lists() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.dashboard() })

      toast.success('Pedido atualizado com sucesso!')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao atualizar pedido')
    }
  })
}

export function useDeleteOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ordersApi.delete,
    onSuccess: () => {
      // Invalidate and refetch orders list
      queryClient.invalidateQueries({ queryKey: ordersKeys.lists() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.statistics() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.dashboard() })

      toast.success('Pedido excluído com sucesso!')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao excluir pedido')
    }
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrderStatusRequest }) =>
      ordersApi.updateStatus(id, data),
    onSuccess: (data, variables) => {
      // Update specific order in cache
      queryClient.setQueryData(ordersKeys.detail(variables.id), data)
      // Invalidate lists and dashboard
      queryClient.invalidateQueries({ queryKey: ordersKeys.lists() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.statistics() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.dashboard() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.pending() })

      toast.success(`Status do pedido atualizado para: ${data.data.status}`)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao atualizar status do pedido')
    }
  })
}

export function useConfirmOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ordersApi.confirm,
    onSuccess: (data) => {
      // Update specific order in cache
      queryClient.setQueryData(ordersKeys.detail(data.data.id), data)
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: ordersKeys.lists() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.statistics() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.dashboard() })

      toast.success(`Pedido ${data.data.orderNumber} confirmado!`)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao confirmar pedido')
    }
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ordersApi.cancel,
    onSuccess: (data) => {
      // Update specific order in cache
      queryClient.setQueryData(ordersKeys.detail(data.data.id), data)
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: ordersKeys.lists() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.statistics() })
      queryClient.invalidateQueries({ queryKey: ordersKeys.dashboard() })

      toast.success(`Pedido ${data.data.orderNumber} cancelado!`)
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao cancelar pedido')
    }
  })
}

// Order items mutations
export function useAddOrderItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ orderId, data }: { orderId: string; data: CreateOrderItemRequest }) =>
      ordersApi.addItem(orderId, data),
    onSuccess: (data, variables) => {
      // Update specific order in cache
      queryClient.setQueryData(ordersKeys.detail(variables.orderId, true), data)
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: ordersKeys.lists() })

      toast.success('Item adicionado ao pedido!')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao adicionar item ao pedido')
    }
  })
}

export function useUpdateOrderItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ orderId, itemId, data }: { orderId: string; itemId: string; data: UpdateOrderItemRequest }) =>
      ordersApi.updateItem(orderId, itemId, data),
    onSuccess: (data, variables) => {
      // Update specific order in cache
      queryClient.setQueryData(ordersKeys.detail(variables.orderId, true), data)
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: ordersKeys.lists() })

      toast.success('Item do pedido atualizado!')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao atualizar item do pedido')
    }
  })
}

export function useRemoveOrderItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ orderId, itemId }: { orderId: string; itemId: string }) =>
      ordersApi.removeItem(orderId, itemId),
    onSuccess: (data, variables) => {
      // Update specific order in cache
      queryClient.setQueryData(ordersKeys.detail(variables.orderId, true), data)
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: ordersKeys.lists() })

      toast.success('Item removido do pedido!')
    },
    onError: (error: any) => {
      toast.error(error.message || 'Erro ao remover item do pedido')
    }
  })
}