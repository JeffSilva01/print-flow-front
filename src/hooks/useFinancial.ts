import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { financialApi } from '@/lib/api/financial'
import type {
  OpenCashRegisterRequest,
  CreateCashMovementRequest,
  CloseCashRegisterRequest,
  ProcessTotalRefundRequest,
  ProcessPartialRefundRequest,
  CashRegisterFilters,
  CashMovementFilters,
  CashClosingFilters
} from '@/types/financial'
import { toast } from 'sonner'

// Query keys factory for financial operations
export const financialKeys = {
  all: ['financial'] as const,

  // Cash registers
  cashRegisters: () => [...financialKeys.all, 'cash-registers'] as const,
  cashRegistersList: (filters?: CashRegisterFilters) => [...financialKeys.cashRegisters(), filters] as const,
  cashRegister: (id: string) => [...financialKeys.cashRegisters(), id] as const,
  openCashRegister: (operatorId: string) => [...financialKeys.cashRegisters(), 'open', operatorId] as const,

  // Cash movements
  movements: () => [...financialKeys.all, 'movements'] as const,
  movementsList: (filters?: CashMovementFilters) => [...financialKeys.movements(), filters] as const,
  movementsByCashRegister: (cashRegisterId: string) => [...financialKeys.movements(), 'cash-register', cashRegisterId] as const,

  // Cash closings
  closings: () => [...financialKeys.all, 'closings'] as const,
  closingsList: (filters?: CashClosingFilters) => [...financialKeys.closings(), filters] as const,
  differencesReport: (filters?: CashClosingFilters) => [...financialKeys.closings(), 'differences', filters] as const,

  // Dashboard summary
  summary: (operatorId: string) => [...financialKeys.all, 'summary', operatorId] as const,
}

// Cash Register Hooks
export function useOpenCashRegister(operatorId: string) {
  return useQuery({
    queryKey: financialKeys.openCashRegister(operatorId),
    queryFn: () => financialApi.getOpenCashRegister(operatorId),
    staleTime: 30 * 1000, // 30 seconds - needs to be fresh for cash operations
    gcTime: 2 * 60 * 1000, // 2 minutes
    enabled: !!operatorId,
  })
}

export function useCashRegister(id: string) {
  return useQuery({
    queryKey: financialKeys.cashRegister(id),
    queryFn: () => financialApi.getCashRegisterById(id),
    enabled: !!id,
    staleTime: 1 * 60 * 1000, // 1 minute
  })
}

export function useCashRegisters(filters?: CashRegisterFilters) {
  return useQuery({
    queryKey: financialKeys.cashRegistersList(filters),
    queryFn: () => financialApi.getCashRegisters(filters),
    staleTime: 1 * 60 * 1000, // 1 minute
  })
}

// Cash Movements Hooks
export function useCashMovements(filters?: CashMovementFilters) {
  return useQuery({
    queryKey: financialKeys.movementsList(filters),
    queryFn: () => financialApi.getCashMovements(filters),
    staleTime: 30 * 1000, // 30 seconds
  })
}

export function useCashMovementsByCashRegister(cashRegisterId: string) {
  return useQuery({
    queryKey: financialKeys.movementsByCashRegister(cashRegisterId),
    queryFn: () => financialApi.getCashMovementsByCashRegister(cashRegisterId),
    enabled: !!cashRegisterId,
    staleTime: 30 * 1000, // 30 seconds
  })
}

// Cash Summary Hook - Now depends on cash register from context
export function useCashSummary(cashRegister: any) {
  return useQuery({
    queryKey: financialKeys.summary(cashRegister?.id || 'no-register'),
    queryFn: () => financialApi.getCashSummaryData(
      cashRegister.id,
      cashRegister.initialBalance,
      cashRegister.date
    ),
    enabled: !!cashRegister?.id,
    staleTime: 15 * 1000, // 15 seconds - very fresh for dashboard
    gcTime: 1 * 60 * 1000, // 1 minute
  })
}

// Reports Hooks
export function useCashClosings(filters?: CashClosingFilters) {
  return useQuery({
    queryKey: financialKeys.closingsList(filters),
    queryFn: () => financialApi.getCashClosings(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

export function useDifferencesReport(filters?: CashClosingFilters) {
  return useQuery({
    queryKey: financialKeys.differencesReport(filters),
    queryFn: () => financialApi.getDifferencesReport(filters),
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

// Mutation Hooks
export function useOpenCashRegisterMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: OpenCashRegisterRequest) => financialApi.openCashRegister(data),
    onSuccess: (data, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: financialKeys.openCashRegister(variables.operatorId) })
      queryClient.invalidateQueries({ queryKey: financialKeys.summary(variables.operatorId) })
      queryClient.invalidateQueries({ queryKey: financialKeys.cashRegisters() })

      toast.success('Caixa aberto com sucesso!', {
        description: `Saldo inicial: R$ ${data.initialBalance.toFixed(2)}`,
      })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Erro ao abrir o caixa'
      toast.error('Erro ao abrir caixa', {
        description: message,
      })
    },
  })
}

export function useCloseCashRegisterMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CloseCashRegisterRequest) => financialApi.closeCashRegister(data),
    onSuccess: (data, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: financialKeys.openCashRegister(variables.operatorId) })
      queryClient.invalidateQueries({ queryKey: financialKeys.summary(variables.operatorId) })
      queryClient.invalidateQueries({ queryKey: financialKeys.cashRegisters() })
      queryClient.invalidateQueries({ queryKey: financialKeys.closings() })

      const hasDifference = data.difference !== 0
      const differenceText = data.difference > 0 ? 'sobra' : 'falta'
      const differenceAmount = Math.abs(data.difference)

      toast.success('Caixa fechado com sucesso!', {
        description: hasDifference
          ? `${differenceText.charAt(0).toUpperCase() + differenceText.slice(1)} de R$ ${differenceAmount.toFixed(2)}`
          : 'Fechamento sem diferenças',
      })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Erro ao fechar o caixa'
      toast.error('Erro ao fechar caixa', {
        description: message,
      })
    },
  })
}

export function useRegisterSaleMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateCashMovementRequest) => financialApi.registerSale(data),
    onSuccess: (data, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: financialKeys.movementsByCashRegister(variables.cashRegisterId) })
      queryClient.invalidateQueries({ queryKey: financialKeys.movements() })
      queryClient.invalidateQueries({ queryKey: financialKeys.summary(variables.responsible) })

      toast.success('Venda registrada com sucesso!', {
        description: `Valor: R$ ${data.amount.toFixed(2)}`,
      })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Erro ao registrar venda'
      toast.error('Erro ao registrar venda', {
        description: message,
      })
    },
  })
}

export function useRegisterSupplyMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateCashMovementRequest) => financialApi.registerSupply(data),
    onSuccess: (data, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: financialKeys.movementsByCashRegister(variables.cashRegisterId) })
      queryClient.invalidateQueries({ queryKey: financialKeys.movements() })
      queryClient.invalidateQueries({ queryKey: financialKeys.summary(variables.responsible) })

      toast.success('Suprimento registrado com sucesso!', {
        description: `Valor: R$ ${data.amount.toFixed(2)}`,
      })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Erro ao registrar suprimento'
      toast.error('Erro ao registrar suprimento', {
        description: message,
      })
    },
  })
}

export function useRegisterWithdrawalMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (data: CreateCashMovementRequest) => financialApi.registerWithdrawal(data),
    onSuccess: (data, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: financialKeys.movementsByCashRegister(variables.cashRegisterId) })
      queryClient.invalidateQueries({ queryKey: financialKeys.movements() })
      queryClient.invalidateQueries({ queryKey: financialKeys.summary(variables.responsible) })

      toast.success('Sangria registrada com sucesso!', {
        description: `Valor: R$ ${data.amount.toFixed(2)}`,
      })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Erro ao registrar sangria'
      toast.error('Erro ao registrar sangria', {
        description: message,
      })
    },
  })
}

export function useProcessTotalRefundMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ operatorId, data }: { operatorId: string; data: ProcessTotalRefundRequest }) =>
      financialApi.processTotalRefund(operatorId, data),
    onSuccess: (data, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: financialKeys.movements() })
      queryClient.invalidateQueries({ queryKey: financialKeys.summary(variables.operatorId) })

      toast.success('Devolução total processada com sucesso!', {
        description: `Valor: R$ ${data.amount.toFixed(2)}`,
      })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Erro ao processar devolução'
      toast.error('Erro ao processar devolução', {
        description: message,
      })
    },
  })
}

export function useProcessPartialRefundMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ operatorId, data }: { operatorId: string; data: ProcessPartialRefundRequest }) =>
      financialApi.processPartialRefund(operatorId, data),
    onSuccess: (data, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: financialKeys.movements() })
      queryClient.invalidateQueries({ queryKey: financialKeys.summary(variables.operatorId) })

      toast.success('Devolução parcial processada com sucesso!', {
        description: `Valor: R$ ${data.amount.toFixed(2)}`,
      })
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || error?.message || 'Erro ao processar devolução'
      toast.error('Erro ao processar devolução', {
        description: message,
      })
    },
  })
}