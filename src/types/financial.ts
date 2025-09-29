// Cash register status
export type CashRegisterStatus = 'opened' | 'closed';

// Cash movement types
export type CashMovementType =
  | 'sale'
  | 'supply'
  | 'withdrawal'
  | 'total_refund'
  | 'partial_refund';

// Cash register entity
export interface CashRegister {
  id: string;
  operatorId: string;
  date: string;
  initialBalance: number;
  status: CashRegisterStatus;
  createdAt: string;
  updatedAt: string;
}

// Cash movement entity
export interface CashMovement {
  id: string;
  cashRegisterId: string;
  type: CashMovementType;
  amount: number;
  datetime: string;
  responsible: string;
  reason: string;
  orderId?: string;
  orderItemId?: string;
  createdAt: string;
  updatedAt: string;
}

// Cash closing entity
export interface CashClosing {
  id: string;
  cashRegisterId: string;
  countedAmount: number;
  calculatedAmount: number;
  difference: number;
  observations?: string;
  datetime: string;
  operatorId: string;
  createdAt: string;
  updatedAt: string;
}

// Extended cash closing with operator name for reports
export interface CashClosingWithOperator extends CashClosing {
  operatorName: string;
}

// Request DTOs
export interface OpenCashRegisterRequest {
  operatorId: string;
  initialBalance: number;
  date?: string;
}

export interface CreateCashMovementRequest {
  cashRegisterId: string;
  type: CashMovementType;
  amount: number;
  responsible: string;
  reason: string;
  orderId?: string;
  orderItemId?: string;
}

export interface CloseCashRegisterRequest {
  cashRegisterId: string;
  countedAmount: number;
  observations?: string;
  operatorId: string;
}

export interface ProcessTotalRefundRequest {
  orderId: string;
  responsible: string;
  reason: string;
}

export interface ProcessPartialRefundRequest {
  orderItemId: string;
  responsible: string;
  reason: string;
  refundAmount?: number;
}

// Response DTOs
export interface OpenCashRegisterResponse {
  id: string;
  operatorId: string;
  date: string;
  initialBalance: number;
  status: 'opened';
  createdAt: string;
}

export interface CashMovementResponse {
  id: string;
  cashRegisterId: string;
  type: CashMovementType;
  amount: number;
  datetime: string;
  responsible: string;
  reason: string;
  orderId?: string;
  orderItemId?: string;
  createdAt: string;
}

export interface CloseCashRegisterResponse {
  id: string;
  cashRegisterId: string;
  countedAmount: number;
  calculatedAmount: number;
  difference: number;
  observations?: string;
  datetime: string;
  operatorId: string;
  cashRegisterUpdated: boolean;
}

export interface RefundResponse {
  movementId: string;
  orderId: string;
  orderItemId?: string;
  amount: number;
  type: 'total_refund' | 'partial_refund';
  datetime: string;
  responsible: string;
  reason: string;
}

// Filter types for queries
export interface CashRegisterFilters {
  operatorId?: string;
  status?: CashRegisterStatus;
  dateFrom?: string;
  dateTo?: string;
}

export interface CashMovementFilters {
  cashRegisterId?: string;
  type?: CashMovementType;
  responsible?: string;
  dateFrom?: string;
  dateTo?: string;
  orderId?: string;
}

export interface CashClosingFilters {
  operatorId?: string;
  dateFrom?: string;
  dateTo?: string;
  hasObservations?: boolean;
}

// UI Labels and colors
export const CASH_MOVEMENT_TYPE_LABELS: Record<CashMovementType, string> = {
  sale: 'Venda',
  supply: 'Suprimento',
  withdrawal: 'Sangria',
  total_refund: 'Devolução Total',
  partial_refund: 'Devolução Parcial'
};

export const CASH_MOVEMENT_TYPE_COLORS: Record<CashMovementType, string> = {
  sale: 'bg-green-100 text-green-800 border-green-200',
  supply: 'bg-blue-100 text-blue-800 border-blue-200',
  withdrawal: 'bg-red-100 text-red-800 border-red-200',
  total_refund: 'bg-orange-100 text-orange-800 border-orange-200',
  partial_refund: 'bg-yellow-100 text-yellow-800 border-yellow-200'
};

export const CASH_REGISTER_STATUS_LABELS: Record<CashRegisterStatus, string> = {
  opened: 'Aberto',
  closed: 'Fechado'
};

export const CASH_REGISTER_STATUS_COLORS: Record<CashRegisterStatus, string> = {
  opened: 'bg-green-100 text-green-800 border-green-200',
  closed: 'bg-gray-100 text-gray-800 border-gray-200'
};

// Dashboard summary interface
export interface CashSummary {
  currentBalance: number;
  totalSales: number;
  totalSupplies: number;
  totalWithdrawals: number;
  totalRefunds: number;
  movementsCount: number;
  lastMovement?: CashMovement;
  isOpen: boolean;
  openedAt?: string;
  operatorName: string;
}

// Quick actions for movement types
export const QUICK_SUPPLY_AMOUNTS = [50, 100, 200, 500];
export const QUICK_WITHDRAWAL_AMOUNTS = [100, 200, 500, 1000];

// Movement direction helpers
export function getMovementDirection(type: CashMovementType): 'in' | 'out' {
  switch (type) {
    case 'sale':
    case 'supply':
      return 'in';
    case 'withdrawal':
    case 'total_refund':
    case 'partial_refund':
      return 'out';
    default:
      return 'in';
  }
}

// Amount calculation helpers
export function calculateCurrentBalance(
  initialBalance: number,
  movements: CashMovement[]
): number {
  return movements.reduce((balance, movement) => {
    const direction = getMovementDirection(movement.type);
    return direction === 'in'
      ? balance + movement.amount
      : balance - movement.amount;
  }, initialBalance);
}