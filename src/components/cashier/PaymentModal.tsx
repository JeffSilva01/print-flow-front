import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import {
  CreditCard,
  DollarSign,
  User,
  Package,
  Calendar,
  MapPin,
  Mail,
  Phone,
  FileText,
  Loader2
} from 'lucide-react'
import { useProcessPayment } from '@/hooks/useCashier'
import { useCashRegister } from '@/contexts/CashRegisterContext'
import type { OrderWithPayment, PaymentMethod, ProcessPaymentRequest } from '@/types/cashier'
import { PAYMENT_METHOD_LABELS, PAYMENT_METHOD_COLORS } from '@/types/cashier'

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  order: OrderWithPayment | null
}

export function PaymentModal({ isOpen, onClose, order }: PaymentModalProps) {
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null)
  const [paymentNotes, setPaymentNotes] = useState('')

  const processPaymentMutation = useProcessPayment()
  const { refreshData } = useCashRegister()

  const handlePaymentProcess = async () => {
    if (!order || !selectedPaymentMethod) return

    const paymentData: ProcessPaymentRequest = {
      paymentMethod: selectedPaymentMethod,
      paymentNotes: paymentNotes.trim() || undefined
    }

    try {
      await processPaymentMutation.mutateAsync({
        orderId: order.id,
        paymentData
      })

      // Refresh cash register data to reflect new movement
      refreshData()

      // Reset form and close modal
      setSelectedPaymentMethod(null)
      setPaymentNotes('')
      onClose()
    } catch (error) {
      // Error handling is done in the hook
      console.error('Payment processing error:', error)
    }
  }

  const handleClose = () => {
    if (processPaymentMutation.isPending) return // Don't close while processing

    setSelectedPaymentMethod(null)
    setPaymentNotes('')
    onClose()
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  const paymentMethods: PaymentMethod[] = ['CASH', 'DEBIT_CARD', 'CREDIT_CARD', 'PIX', 'TRANSFER']

  if (!order) return null

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent
        className="max-h-[85vh] overflow-hidden flex flex-col"
        style={{ width: '90vw', maxWidth: '95vw' }}
      >
        <DialogHeader className="shrink-0">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <CreditCard className="h-5 w-5" />
            Processar Pagamento
          </DialogTitle>
          <DialogDescription>
            Confirme os detalhes do pedido e selecione a forma de pagamento
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1 overflow-hidden">
          {/* Coluna Esquerda: Detalhes do Pedido + Cliente */}
          <div className="space-y-4 overflow-y-auto pr-2">
            {/* Detalhes do Pedido */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <Package className="h-5 w-5" />
                Detalhes do Pedido
              </h3>
              <Card>
                <CardContent className="pt-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{order.orderNumber}</span>
                      <Badge variant="outline">RASCUNHO</Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>Criado: {formatDate(order.orderDate)}</span>
                      </div>
                      {order.deliveryDate && (
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>Entrega: {formatDate(order.deliveryDate)}</span>
                        </div>
                      )}
                    </div>

                    {/* Itens do Pedido */}
                    {order.items && order.items.length > 0 && (
                      <div className="pt-2 border-t">
                        <div className="text-sm font-medium mb-2">Itens ({order.items.length})</div>
                        <div className="max-h-32 overflow-y-auto space-y-2">
                          {order.items.map((item) => (
                            <div key={item.id} className="flex justify-between items-start p-2 bg-muted/30 rounded text-sm">
                              <div className="flex-1 min-w-0 mr-2">
                                <div className="font-medium truncate">{item.productName}</div>
                                {item.specifications && (
                                  <div className="text-muted-foreground text-xs truncate">
                                    {item.specifications}
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-3 text-xs">
                                <span>{item.quantity}x</span>
                                <span className="font-medium">{formatCurrency(item.itemTotal)}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Cliente */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <User className="h-5 w-5" />
                Cliente
              </h3>
              <Card>
                <CardContent className="pt-4">
                  <div className="space-y-3">
                    <div className="font-semibold text-base">{order.clientName}</div>

                    <div className="space-y-2 text-sm">
                      {order.clientEmail && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span>{order.clientEmail}</span>
                        </div>
                      )}

                      {order.clientPhone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span>{order.clientPhone}</span>
                        </div>
                      )}

                      {order.clientAddress && (
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <span className="leading-relaxed">{order.clientAddress}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Coluna Direita: Resumo + Forma de Pagamento */}
          <div className="space-y-4 overflow-y-auto pr-2">
            {/* Resumo Financeiro */}
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Resumo
              </h3>
              <Card>
                <CardContent className="pt-4">
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal:</span>
                      <span>{formatCurrency(order.subtotal)}</span>
                    </div>

                    {order.discountAmount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Desconto:</span>
                        <span>-{formatCurrency(order.discountAmount)}</span>
                      </div>
                    )}

                    {order.taxAmount > 0 && (
                      <div className="flex justify-between text-sm">
                        <span>Impostos/Taxas:</span>
                        <span>{formatCurrency(order.taxAmount)}</span>
                      </div>
                    )}

                    <Separator className="my-3" />

                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold">Total:</span>
                      <span className="text-2xl font-bold text-green-600">
                        {formatCurrency(order.total)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Forma de Pagamento */}
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-3">Forma de Pagamento</h3>
              <Card className="h-full">
                <CardContent className="pt-4">
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-3">
                      {paymentMethods.map((method) => (
                        <button
                          key={method}
                          onClick={() => setSelectedPaymentMethod(method)}
                          className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                            selectedPaymentMethod === method
                              ? 'border-primary bg-primary/10 shadow-sm'
                              : 'border-border hover:bg-muted/50 hover:border-muted-foreground/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-base">{PAYMENT_METHOD_LABELS[method]}</span>
                            {selectedPaymentMethod === method && (
                              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                <span className="text-white text-xs">✓</span>
                              </div>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>

                    {selectedPaymentMethod && (
                      <div className="space-y-3 pt-3 border-t">
                        <Label htmlFor="payment-notes" className="text-sm font-medium">
                          Observações (opcional)
                        </Label>
                        <Textarea
                          id="payment-notes"
                          placeholder="Observações sobre o pagamento..."
                          value={paymentNotes}
                          onChange={(e) => setPaymentNotes(e.target.value)}
                          rows={3}
                          className="resize-none"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Footer com botões */}
        <div className="flex justify-end gap-3 pt-4 border-t shrink-0">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={processPaymentMutation.isPending}
            size="lg"
          >
            Cancelar
          </Button>

          <Button
            onClick={handlePaymentProcess}
            disabled={!selectedPaymentMethod || processPaymentMutation.isPending}
            size="lg"
            className="min-w-[140px]"
          >
            {processPaymentMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processando...
              </>
            ) : (
              <>
                <CreditCard className="mr-2 h-4 w-4" />
                Confirmar
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}