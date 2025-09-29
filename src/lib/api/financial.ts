import { api } from '../api'
import type {
  CashRegister,
  CashMovement,
  CashClosing,
  CashClosingWithOperator,
  OpenCashRegisterRequest,
  OpenCashRegisterResponse,
  CreateCashMovementRequest,
  CashMovementResponse,
  CloseCashRegisterRequest,
  CloseCashRegisterResponse,
  ProcessTotalRefundRequest,
  ProcessPartialRefundRequest,
  RefundResponse,
  CashRegisterFilters,
  CashMovementFilters,
  CashClosingFilters
} from '@/types/financial'

export const financialApi = {
  // Cash Register Operations
  async openCashRegister(data: OpenCashRegisterRequest): Promise<OpenCashRegisterResponse> {
    const response = await api.post('/financial/cash-register/open', data)
    return response.data
  },

  async closeCashRegister(data: CloseCashRegisterRequest): Promise<CloseCashRegisterResponse> {
    const response = await api.post('/financial/cash-register/close', data)
    return response.data
  },

  async getCashRegisterById(id: string): Promise<CashRegister> {
    const response = await api.get(`/financial/cash-register/${id}`)
    return response.data
  },

  async getOpenCashRegister(operatorId: string): Promise<CashRegister | null> {
    try {
      const response = await api.get(`/financial/cash-register/operator/${operatorId}/open`)
      return response.data
    } catch (error: any) {
      // Return null if no open register found (404)
      if (error?.response?.status === 404) {
        return null
      }
      throw error
    }
  },

  async getCashRegisters(filters?: CashRegisterFilters): Promise<{ data: CashRegister[] }> {
    const queryParams = new URLSearchParams()

    if (filters?.operatorId) queryParams.set('operatorId', filters.operatorId)
    if (filters?.status) queryParams.set('status', filters.status)
    if (filters?.dateFrom) queryParams.set('dateFrom', filters.dateFrom)
    if (filters?.dateTo) queryParams.set('dateTo', filters.dateTo)

    const response = await api.get(`/financial/cash-registers?${queryParams}`)
    return response.data
  },

  // Cash Movement Operations
  async registerSale(data: CreateCashMovementRequest): Promise<CashMovementResponse> {
    const response = await api.post('/financial/movement/sale', data)
    return response.data
  },

  async registerSupply(data: CreateCashMovementRequest): Promise<CashMovementResponse> {
    const response = await api.post('/financial/movement/supply', data)
    return response.data
  },

  async registerWithdrawal(data: CreateCashMovementRequest): Promise<CashMovementResponse> {
    const response = await api.post('/financial/movement/withdrawal', data)
    return response.data
  },

  async getCashMovements(filters?: CashMovementFilters): Promise<{ data: CashMovement[] }> {
    const queryParams = new URLSearchParams()

    if (filters?.cashRegisterId) queryParams.set('cashRegisterId', filters.cashRegisterId)
    if (filters?.type) queryParams.set('type', filters.type)
    if (filters?.responsible) queryParams.set('responsible', filters.responsible)
    if (filters?.dateFrom) queryParams.set('dateFrom', filters.dateFrom)
    if (filters?.dateTo) queryParams.set('dateTo', filters.dateTo)
    if (filters?.orderId) queryParams.set('orderId', filters.orderId)

    const response = await api.get(`/financial/movements?${queryParams}`)
    return response.data
  },

  async getCashMovementsByCashRegister(cashRegisterId: string): Promise<{ data: CashMovement[] }> {
    const response = await api.get(`/financial/movements/cash-register/${cashRegisterId}`)
    return response.data
  },

  // Refund Operations
  async processTotalRefund(
    operatorId: string,
    data: ProcessTotalRefundRequest
  ): Promise<RefundResponse> {
    const response = await api.post(`/financial/refund/total/${operatorId}`, data)
    return response.data
  },

  async processPartialRefund(
    operatorId: string,
    data: ProcessPartialRefundRequest
  ): Promise<RefundResponse> {
    const response = await api.post(`/financial/refund/partial/${operatorId}`, data)
    return response.data
  },

  // Reports and Closings
  async getCashClosings(filters?: CashClosingFilters): Promise<{ data: CashClosing[] }> {
    const queryParams = new URLSearchParams()

    if (filters?.operatorId) queryParams.set('operatorId', filters.operatorId)
    if (filters?.dateFrom) queryParams.set('dateFrom', filters.dateFrom)
    if (filters?.dateTo) queryParams.set('dateTo', filters.dateTo)
    if (filters?.hasObservations !== undefined) {
      queryParams.set('hasObservations', String(filters.hasObservations))
    }

    const response = await api.get(`/financial/closings?${queryParams}`)
    return response.data
  },

  async getDifferencesReport(filters?: CashClosingFilters): Promise<{ data: CashClosingWithOperator[] }> {
    const queryParams = new URLSearchParams()

    if (filters?.operatorId) queryParams.set('operatorId', filters.operatorId)
    if (filters?.dateFrom) queryParams.set('dateFrom', filters.dateFrom)
    if (filters?.dateTo) queryParams.set('dateTo', filters.dateTo)

    const response = await api.get(`/financial/reports/differences?${queryParams}`)
    return response.data
  },

  // Helper functions for dashboard
  async getCashSummaryData(cashRegisterId: string, initialBalance: number, openedAt: string) {
    // Get movements for this cash register
    const movementsResponse = await this.getCashMovementsByCashRegister(cashRegisterId)
    const movements = movementsResponse.data

    // Calculate totals by type
    const totals = movements.reduce((acc, movement) => {
      switch (movement.type) {
        case 'sale':
          acc.totalSales += movement.amount
          break
        case 'supply':
          acc.totalSupplies += movement.amount
          break
        case 'withdrawal':
          acc.totalWithdrawals += movement.amount
          break
        case 'total_refund':
        case 'partial_refund':
          acc.totalRefunds += movement.amount
          break
      }
      return acc
    }, {
      totalSales: 0,
      totalSupplies: 0,
      totalWithdrawals: 0,
      totalRefunds: 0
    })

    // Calculate current balance
    const currentBalance = initialBalance +
      totals.totalSales +
      totals.totalSupplies -
      totals.totalWithdrawals -
      totals.totalRefunds

    return {
      currentBalance,
      ...totals,
      movementsCount: movements.length,
      lastMovement: movements[movements.length - 1] || undefined,
      openedAt,
      operatorName: 'Operador' // TODO: Get from user context
    }
  }
}