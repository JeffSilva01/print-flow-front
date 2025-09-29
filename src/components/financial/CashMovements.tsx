import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Plus,
  Minus,
  ArrowUp,
  ArrowDown,
  TrendingUp,
  TrendingDown,
  Loader2,
  Clock,
  AlertCircle
} from 'lucide-react'
import { useCashRegister } from '@/contexts/CashRegisterContext'
import {
  useRegisterSupplyMutation,
  useRegisterWithdrawalMutation,
  useCashMovementsByCashRegister
} from '@/hooks/useFinancial'
import type {
  CashMovementType,
  CASH_MOVEMENT_TYPE_LABELS,
  CASH_MOVEMENT_TYPE_COLORS,
  QUICK_SUPPLY_AMOUNTS,
  QUICK_WITHDRAWAL_AMOUNTS,
  getMovementDirection
} from '@/types/financial'

const MOVEMENT_LABELS: typeof CASH_MOVEMENT_TYPE_LABELS = {
  sale: 'Venda',
  supply: 'Suprimento',
  withdrawal: 'Sangria',
  total_refund: 'Devolução Total',
  partial_refund: 'Devolução Parcial'
}

const MOVEMENT_COLORS: typeof CASH_MOVEMENT_TYPE_COLORS = {
  sale: 'bg-green-100 text-green-800 border-green-200',
  supply: 'bg-blue-100 text-blue-800 border-blue-200',
  withdrawal: 'bg-red-100 text-red-800 border-red-200',
  total_refund: 'bg-orange-100 text-orange-800 border-orange-200',
  partial_refund: 'bg-yellow-100 text-yellow-800 border-yellow-200'
}

const QUICK_AMOUNTS = {
  supply: [50, 100, 200, 500],
  withdrawal: [100, 200, 500, 1000]
}

export function CashMovements() {
  const { cashRegister, isOpen, operatorId, refreshData } = useCashRegister()
  const [supplyModalOpen, setSupplyModalOpen] = useState(false)
  const [withdrawalModalOpen, setWithdrawalModalOpen] = useState(false)
  const [supplyAmount, setSupplyAmount] = useState('')
  const [supplyReason, setSupplyReason] = useState('')
  const [withdrawalAmount, setWithdrawalAmount] = useState('')
  const [withdrawalReason, setWithdrawalReason] = useState('')

  const supplyMutation = useRegisterSupplyMutation()
  const withdrawalMutation = useRegisterWithdrawalMutation()

  // Get movements for current cash register
  const {
    data: movementsData,
    isLoading: isLoadingMovements
  } = useCashMovementsByCashRegister(cashRegister?.id || '')

  const movements = movementsData?.data || []

  const handleSupply = async () => {
    if (!cashRegister || !operatorId) return

    await supplyMutation.mutateAsync({
      cashRegisterId: cashRegister.id,
      type: 'supply',
      amount: Number(supplyAmount),
      responsible: operatorId,
      reason: supplyReason.trim()
    })

    setSupplyAmount('')
    setSupplyReason('')
    setSupplyModalOpen(false)
    refreshData()
  }

  const handleWithdrawal = async () => {
    if (!cashRegister || !operatorId) return

    await withdrawalMutation.mutateAsync({
      cashRegisterId: cashRegister.id,
      type: 'withdrawal',
      amount: Number(withdrawalAmount),
      responsible: operatorId,
      reason: withdrawalReason.trim()
    })

    setWithdrawalAmount('')
    setWithdrawalReason('')
    setWithdrawalModalOpen(false)
    refreshData()
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDateTime = (date: string) => {
    return new Date(date).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getMovementIcon = (type: CashMovementType) => {
    const direction = getMovementDirection(type)
    return direction === 'in' ? (
      <ArrowUp className="h-4 w-4 text-green-600" />
    ) : (
      <ArrowDown className="h-4 w-4 text-red-600" />
    )
  }

  if (!isOpen) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Movimentações
          </CardTitle>
          <CardDescription>
            Registre suprimentos e sangrias
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-8">
            <AlertCircle className="h-12 w-12 mx-auto mb-2" />
            <p>Abra o caixa para registrar movimentações</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Action Buttons */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Movimentações
          </CardTitle>
          <CardDescription>
            Registre suprimentos e sangrias
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Supply Button */}
            <Dialog open={supplyModalOpen} onOpenChange={setSupplyModalOpen}>
              <DialogTrigger asChild>
                <Button className="h-20 flex-col gap-2" variant="outline">
                  <Plus className="h-6 w-6 text-blue-600" />
                  <span>Suprimento</span>
                  <span className="text-xs text-muted-foreground">
                    Adicionar dinheiro
                  </span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Registrar Suprimento</DialogTitle>
                  <DialogDescription>
                    Adicione dinheiro ao caixa (reforço de troco)
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {/* Quick amounts */}
                  <div>
                    <Label>Valores Rápidos</Label>
                    <div className="flex gap-2 mt-2">
                      {QUICK_AMOUNTS.supply.map((amount) => (
                        <Button
                          key={amount}
                          variant="outline"
                          size="sm"
                          onClick={() => setSupplyAmount(String(amount))}
                        >
                          R$ {amount}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="supplyAmount">Valor (R$)</Label>
                    <Input
                      id="supplyAmount"
                      type="number"
                      step="0.01"
                      placeholder="0,00"
                      value={supplyAmount}
                      onChange={(e) => setSupplyAmount(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="supplyReason">Motivo</Label>
                    <Textarea
                      id="supplyReason"
                      placeholder="Ex: Reforço de troco, valor insuficiente..."
                      value={supplyReason}
                      onChange={(e) => setSupplyReason(e.target.value)}
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setSupplyModalOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button
                      onClick={handleSupply}
                      disabled={!supplyAmount || !supplyReason.trim() || supplyMutation.isPending}
                    >
                      {supplyMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Registrar
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Withdrawal Button */}
            <Dialog open={withdrawalModalOpen} onOpenChange={setWithdrawalModalOpen}>
              <DialogTrigger asChild>
                <Button className="h-20 flex-col gap-2" variant="outline">
                  <Minus className="h-6 w-6 text-red-600" />
                  <span>Sangria</span>
                  <span className="text-xs text-muted-foreground">
                    Retirar dinheiro
                  </span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Registrar Sangria</DialogTitle>
                  <DialogDescription>
                    Retire dinheiro do caixa (cofre, despesas, etc.)
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {/* Quick amounts */}
                  <div>
                    <Label>Valores Rápidos</Label>
                    <div className="flex gap-2 mt-2">
                      {QUICK_AMOUNTS.withdrawal.map((amount) => (
                        <Button
                          key={amount}
                          variant="outline"
                          size="sm"
                          onClick={() => setWithdrawalAmount(String(amount))}
                        >
                          R$ {amount}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="withdrawalAmount">Valor (R$)</Label>
                    <Input
                      id="withdrawalAmount"
                      type="number"
                      step="0.01"
                      placeholder="0,00"
                      value={withdrawalAmount}
                      onChange={(e) => setWithdrawalAmount(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="withdrawalReason">Motivo</Label>
                    <Textarea
                      id="withdrawalReason"
                      placeholder="Ex: Depósito no cofre, pagamento de despesa..."
                      value={withdrawalReason}
                      onChange={(e) => setWithdrawalReason(e.target.value)}
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setWithdrawalModalOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={handleWithdrawal}
                      disabled={!withdrawalAmount || !withdrawalReason.trim() || withdrawalMutation.isPending}
                    >
                      {withdrawalMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Registrar
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Recent Movements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Movimentações Recentes
          </CardTitle>
          <CardDescription>
            Últimas transações do caixa atual
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingMovements ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 border rounded-lg animate-pulse">
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-32"></div>
                    <div className="h-3 bg-muted rounded w-24"></div>
                  </div>
                  <div className="h-4 bg-muted rounded w-20"></div>
                </div>
              ))}
            </div>
          ) : movements.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <TrendingDown className="h-12 w-12 mx-auto mb-2" />
              <p>Nenhuma movimentação registrada</p>
            </div>
          ) : (
            <div className="space-y-3">
              {movements.slice(-10).reverse().map((movement) => (
                <div
                  key={movement.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {getMovementIcon(movement.type)}
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={MOVEMENT_COLORS[movement.type]}>
                          {MOVEMENT_LABELS[movement.type]}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {formatDateTime(movement.datetime)}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {movement.reason}
                      </div>
                    </div>
                  </div>
                  <div className={`font-semibold ${
                    getMovementDirection(movement.type) === 'in'
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}>
                    {getMovementDirection(movement.type) === 'in' ? '+' : '-'}
                    {formatCurrency(movement.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}