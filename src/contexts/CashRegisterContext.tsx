import { createContext, useContext, ReactNode } from 'react'
import { useAuth } from './AuthContext'
import { useOpenCashRegister, useCashSummary } from '@/hooks/useFinancial'
import type { CashRegister, CashSummary } from '@/types/financial'

interface CashRegisterContextType {
  // Cash register state
  cashRegister: CashRegister | null
  isLoading: boolean
  error: Error | null

  // Cash summary
  summary: CashSummary | null
  isSummaryLoading: boolean
  summaryError: Error | null

  // Computed states
  isOpen: boolean
  canMakeTransactions: boolean
  operatorId: string | null

  // Helper functions
  refreshData: () => void
}

const CashRegisterContext = createContext<CashRegisterContextType | undefined>(undefined)

interface CashRegisterProviderProps {
  children: ReactNode
}

export function CashRegisterProvider({ children }: CashRegisterProviderProps) {
  const { user } = useAuth()
  const operatorId = user?.id || null

  // Get open cash register for current operator
  const {
    data: cashRegister,
    isLoading,
    error,
    refetch: refetchCashRegister
  } = useOpenCashRegister(operatorId || '')

  // Get cash summary (only when cash register is available)
  const {
    data: summary,
    isLoading: isSummaryLoading,
    error: summaryError,
    refetch: refetchSummary
  } = useCashSummary(cashRegister)

  // Computed states
  const isOpen = !!cashRegister && cashRegister.status === 'opened'
  const canMakeTransactions = isOpen && !isLoading && !isSummaryLoading

  // Refresh all data
  const refreshData = () => {
    refetchCashRegister()
    refetchSummary()
  }

  const value: CashRegisterContextType = {
    // Cash register state
    cashRegister: cashRegister || null,
    isLoading,
    error,

    // Cash summary
    summary: summary || null,
    isSummaryLoading,
    summaryError,

    // Computed states
    isOpen,
    canMakeTransactions,
    operatorId,

    // Helper functions
    refreshData
  }

  return (
    <CashRegisterContext.Provider value={value}>
      {children}
    </CashRegisterContext.Provider>
  )
}

export function useCashRegister() {
  const context = useContext(CashRegisterContext)
  if (context === undefined) {
    throw new Error('useCashRegister must be used within a CashRegisterProvider')
  }
  return context
}

// Higher-order component to wrap components that need cash register state
export function withCashRegister<P extends object>(
  Component: React.ComponentType<P>
): React.ComponentType<P> {
  return function WrappedComponent(props: P) {
    return (
      <CashRegisterProvider>
        <Component {...props} />
      </CashRegisterProvider>
    )
  }
}

// Hook for components that need to check if cash register is required
export function useCashRegisterRequired() {
  const { isOpen, isLoading, operatorId } = useCashRegister()

  const isRequired = !isLoading && !!operatorId && !isOpen
  const canProceed = !isLoading && !!operatorId && isOpen

  return {
    isRequired,
    canProceed,
    isLoading,
    operatorId
  }
}