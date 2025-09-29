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
  Play,
  Square,
  Calculator,
  Clock,
  DollarSign,
  Loader2,
  AlertTriangle
} from 'lucide-react'
import { useCashRegister } from '@/contexts/CashRegisterContext'
import {
  useOpenCashRegisterMutation,
  useCloseCashRegisterMutation
} from '@/hooks/useFinancial'
import type {
  CASH_REGISTER_STATUS_LABELS,
  CASH_REGISTER_STATUS_COLORS
} from '@/types/financial'

const STATUS_LABELS: typeof CASH_REGISTER_STATUS_LABELS = {
  opened: 'Aberto',
  closed: 'Fechado'
}

const STATUS_COLORS: typeof CASH_REGISTER_STATUS_COLORS = {
  opened: 'bg-green-100 text-green-800 border-green-200',
  closed: 'bg-gray-100 text-gray-800 border-gray-200'
}

export function CashRegisterControl() {
  const { cashRegister, summary, isOpen, operatorId, refreshData } = useCashRegister()
  const [openModalOpen, setOpenModalOpen] = useState(false)
  const [closeModalOpen, setCloseModalOpen] = useState(false)
  const [initialBalance, setInitialBalance] = useState('')
  const [countedAmount, setCountedAmount] = useState('')
  const [observations, setObservations] = useState('')

  const openMutation = useOpenCashRegisterMutation()
  const closeMutation = useCloseCashRegisterMutation()

  const handleOpenCashRegister = async () => {
    if (!operatorId) return

    await openMutation.mutateAsync({
      operatorId,
      initialBalance: Number(initialBalance),
      date: new Date().toISOString()
    })

    setInitialBalance('')
    setOpenModalOpen(false)
    refreshData()
  }

  const handleCloseCashRegister = async () => {
    if (!cashRegister || !operatorId) return

    await closeMutation.mutateAsync({
      cashRegisterId: cashRegister.id,
      countedAmount: Number(countedAmount),
      observations: observations.trim() || undefined,
      operatorId
    })

    setCountedAmount('')
    setObservations('')
    setCloseModalOpen(false)
    refreshData()
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDateTime = (date: string) => {
    return new Date(date).toLocaleString('pt-BR')
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Controle de Caixa
            </CardTitle>
            <CardDescription>
              Gerencie a abertura e fechamento do caixa
            </CardDescription>
          </div>
          {cashRegister && (
            <Badge variant="outline" className={STATUS_COLORS[cashRegister.status]}>
              {STATUS_LABELS[cashRegister.status]}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isOpen ? (
          // Cash register is closed - show open button
          <div className="text-center space-y-4">
            <div className="text-muted-foreground">
              <AlertTriangle className="h-12 w-12 mx-auto mb-2 text-yellow-500" />
              <p className="text-lg font-medium">Caixa Fechado</p>
              <p className="text-sm">
                Abra o caixa para começar as operações financeiras
              </p>
            </div>

            <Dialog open={openModalOpen} onOpenChange={setOpenModalOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="gap-2">
                  <Play className="h-4 w-4" />
                  Abrir Caixa
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Abrir Caixa</DialogTitle>
                  <DialogDescription>
                    Informe o valor inicial do caixa (fundo de troco)
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="initialBalance">Valor Inicial (R$)</Label>
                    <Input
                      id="initialBalance"
                      type="number"
                      step="0.01"
                      placeholder="0,00"
                      value={initialBalance}
                      onChange={(e) => setInitialBalance(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setOpenModalOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button
                      onClick={handleOpenCashRegister}
                      disabled={!initialBalance || openMutation.isPending}
                    >
                      {openMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      Abrir Caixa
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        ) : (
          // Cash register is open - show summary and close button
          <div className="space-y-4">
            {/* Current Status */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  Aberto em
                </div>
                <div className="font-medium">
                  {cashRegister && formatDateTime(cashRegister.date)}
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <DollarSign className="h-4 w-4" />
                  Saldo Inicial
                </div>
                <div className="font-medium">
                  {cashRegister && formatCurrency(cashRegister.initialBalance)}
                </div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calculator className="h-4 w-4" />
                  Saldo Atual
                </div>
                <div className="font-medium text-lg">
                  {summary && formatCurrency(summary.currentBalance)}
                </div>
              </div>
            </div>

            <Separator />

            {/* Summary Cards */}
            {summary && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="text-center p-3 bg-green-50 rounded-lg border">
                  <div className="text-sm text-muted-foreground">Vendas</div>
                  <div className="font-semibold text-green-700">
                    {formatCurrency(summary.totalSales)}
                  </div>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg border">
                  <div className="text-sm text-muted-foreground">Suprimentos</div>
                  <div className="font-semibold text-blue-700">
                    {formatCurrency(summary.totalSupplies)}
                  </div>
                </div>
                <div className="text-center p-3 bg-red-50 rounded-lg border">
                  <div className="text-sm text-muted-foreground">Sangrias</div>
                  <div className="font-semibold text-red-700">
                    {formatCurrency(summary.totalWithdrawals)}
                  </div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg border">
                  <div className="text-sm text-muted-foreground">Devoluções</div>
                  <div className="font-semibold text-orange-700">
                    {formatCurrency(summary.totalRefunds)}
                  </div>
                </div>
              </div>
            )}

            {/* Close Button */}
            <div className="flex justify-center">
              <Dialog open={closeModalOpen} onOpenChange={setCloseModalOpen}>
                <DialogTrigger asChild>
                  <Button variant="destructive" size="lg" className="gap-2">
                    <Square className="h-4 w-4" />
                    Fechar Caixa
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Fechar Caixa</DialogTitle>
                    <DialogDescription>
                      Conte o dinheiro no caixa e informe o valor total
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    {/* Summary for reference */}
                    <div className="bg-muted p-3 rounded-lg space-y-2">
                      <div className="font-medium">Resumo Calculado:</div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>Saldo Inicial:</div>
                        <div>{cashRegister && formatCurrency(cashRegister.initialBalance)}</div>
                        <div>Vendas:</div>
                        <div className="text-green-600">
                          +{summary && formatCurrency(summary.totalSales)}
                        </div>
                        <div>Suprimentos:</div>
                        <div className="text-blue-600">
                          +{summary && formatCurrency(summary.totalSupplies)}
                        </div>
                        <div>Sangrias:</div>
                        <div className="text-red-600">
                          -{summary && formatCurrency(summary.totalWithdrawals)}
                        </div>
                        <div>Devoluções:</div>
                        <div className="text-orange-600">
                          -{summary && formatCurrency(summary.totalRefunds)}
                        </div>
                        <Separator className="col-span-2" />
                        <div className="font-medium">Total Esperado:</div>
                        <div className="font-medium">
                          {summary && formatCurrency(summary.currentBalance)}
                        </div>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="countedAmount">Valor Contado (R$)</Label>
                      <Input
                        id="countedAmount"
                        type="number"
                        step="0.01"
                        placeholder="0,00"
                        value={countedAmount}
                        onChange={(e) => setCountedAmount(e.target.value)}
                      />
                    </div>

                    <div>
                      <Label htmlFor="observations">Observações (opcional)</Label>
                      <Textarea
                        id="observations"
                        placeholder="Justificativa para diferenças, problemas encontrados, etc."
                        value={observations}
                        onChange={(e) => setObservations(e.target.value)}
                      />
                    </div>

                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setCloseModalOpen(false)}
                      >
                        Cancelar
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={handleCloseCashRegister}
                        disabled={!countedAmount || closeMutation.isPending}
                      >
                        {closeMutation.isPending && (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        )}
                        Fechar Caixa
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}