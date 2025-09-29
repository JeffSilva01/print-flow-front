import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calculator,
  Clock,
  Activity,
  AlertTriangle
} from 'lucide-react'
import { useCashRegister } from '@/contexts/CashRegisterContext'

export function CashSummary() {
  const { summary, isSummaryLoading, isOpen } = useCashRegister()

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDateTime = (date: string) => {
    return new Date(date).toLocaleString('pt-BR')
  }

  if (isSummaryLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-6 w-20" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  // If cash register is not open, show closed message
  if (!isOpen) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <AlertTriangle className="h-12 w-12 mx-auto mb-2" />
            <p>Caixa fechado - abra o caixa para ver o resumo</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // If cash is open but summary data is not available yet, show loading message
  if (!summary) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <Clock className="h-12 w-12 mx-auto mb-2" />
            <p>Preparando resumo do caixa...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  const summaryCards = [
    {
      title: 'Saldo Atual',
      value: summary.currentBalance,
      icon: DollarSign,
      description: 'Total disponível no caixa',
      color: 'bg-blue-100 text-blue-600',
      bgColor: 'bg-blue-50',
      large: true
    },
    {
      title: 'Total em Vendas',
      value: summary.totalSales,
      icon: TrendingUp,
      description: 'Entrada por vendas',
      color: 'bg-green-100 text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Suprimentos',
      value: summary.totalSupplies,
      icon: TrendingUp,
      description: 'Reforços de troco',
      color: 'bg-blue-100 text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Sangrias',
      value: summary.totalWithdrawals,
      icon: TrendingDown,
      description: 'Retiradas do caixa',
      color: 'bg-red-100 text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      title: 'Devoluções',
      value: summary.totalRefunds,
      icon: TrendingDown,
      description: 'Estornos realizados',
      color: 'bg-orange-100 text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Movimentações',
      value: summary.movementsCount,
      icon: Activity,
      description: 'Total de transações',
      color: 'bg-purple-100 text-purple-600',
      bgColor: 'bg-purple-50',
      isCount: true
    }
  ]

  return (
    <div className="space-y-6">
      {/* Main Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaryCards.map((card) => (
          <Card key={card.title} className={card.large ? 'md:col-span-2 lg:col-span-1' : ''}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${card.color}`}>
                  <card.icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">{card.title}</p>
                  <p className={`font-bold ${card.large ? 'text-2xl' : 'text-xl'}`}>
                    {card.isCount
                      ? card.value
                      : formatCurrency(card.value)
                    }
                  </p>
                  <p className="text-xs text-muted-foreground">{card.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Additional Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Session Info */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Informações da Sessão</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Status:</span>
              <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200">
                Aberto
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Operador:</span>
              <span className="text-sm font-medium">{summary.operatorName}</span>
            </div>
            {summary.openedAt && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Aberto em:</span>
                <span className="text-sm font-medium">
                  {formatDateTime(summary.openedAt)}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Last Movement */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Última Movimentação</CardTitle>
          </CardHeader>
          <CardContent>
            {summary.lastMovement ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Tipo:</span>
                  <Badge variant="outline">
                    {summary.lastMovement.type === 'sale' ? 'Venda' :
                     summary.lastMovement.type === 'supply' ? 'Suprimento' :
                     summary.lastMovement.type === 'withdrawal' ? 'Sangria' :
                     summary.lastMovement.type === 'total_refund' ? 'Devolução Total' :
                     'Devolução Parcial'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Valor:</span>
                  <span className="text-sm font-medium">
                    {formatCurrency(summary.lastMovement.amount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Quando:</span>
                  <span className="text-sm font-medium">
                    {formatDateTime(summary.lastMovement.datetime)}
                  </span>
                </div>
                {summary.lastMovement.reason && (
                  <div className="space-y-1">
                    <span className="text-sm text-muted-foreground">Motivo:</span>
                    <p className="text-sm">{summary.lastMovement.reason}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-4">
                <Clock className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">Nenhuma movimentação ainda</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Balance Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Composição do Saldo
          </CardTitle>
          <CardDescription>
            Detalhamento de como o saldo atual foi formado
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <span className="text-sm">Saldo Inicial</span>
              <span className="font-medium">
                {formatCurrency(summary.currentBalance - summary.totalSales - summary.totalSupplies + summary.totalWithdrawals + summary.totalRefunds)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 text-green-600">
              <span className="text-sm">+ Vendas</span>
              <span className="font-medium">
                +{formatCurrency(summary.totalSales)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 text-blue-600">
              <span className="text-sm">+ Suprimentos</span>
              <span className="font-medium">
                +{formatCurrency(summary.totalSupplies)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 text-red-600">
              <span className="text-sm">- Sangrias</span>
              <span className="font-medium">
                -{formatCurrency(summary.totalWithdrawals)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 text-orange-600">
              <span className="text-sm">- Devoluções</span>
              <span className="font-medium">
                -{formatCurrency(summary.totalRefunds)}
              </span>
            </div>
            <div className="border-t pt-2">
              <div className="flex items-center justify-between py-2 font-bold text-lg">
                <span>Saldo Final</span>
                <span>{formatCurrency(summary.currentBalance)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}