import { useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  ArrowLeft,
  Edit,
  CheckCircle,
  XCircle,
  MoreHorizontal,
  Calendar,
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  Package,
  DollarSign,
  Clock,
  Loader2
} from 'lucide-react'
import { useOrder, useConfirmOrder, useCancelOrder } from '@/hooks/useOrders'
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/types/orders'
import type { Order } from '@/types/orders'

export function OrderDetailPage() {
  const navigate = useNavigate()
  const params = useParams({ from: '/orders/$id/' })
  const orderId = params.id

  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [showCancelDialog, setShowCancelDialog] = useState(false)

  const { data: orderData, isLoading, error } = useOrder(orderId, true)
  const confirmOrderMutation = useConfirmOrder()
  const cancelOrderMutation = useCancelOrder()

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <div className="flex items-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span>Carregando pedido...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !orderData?.data) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-destructive mb-2">
                Pedido não encontrado
              </h3>
              <p className="text-muted-foreground mb-4">
                O pedido solicitado não foi encontrado ou você não tem permissão para visualizá-lo.
              </p>
              <Button onClick={() => navigate({ to: '/orders' })}>
                Voltar para Pedidos
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const order = orderData.data


  const handleConfirm = async () => {
    try {
      await confirmOrderMutation.mutateAsync(order.id)
    } catch (error) {
      console.error('Erro ao confirmar pedido:', error)
    } finally {
      setShowConfirmDialog(false)
    }
  }

  const handleCancel = async () => {
    try {
      await cancelOrderMutation.mutateAsync(order.id)
    } catch (error) {
      console.error('Erro ao cancelar pedido:', error)
    } finally {
      setShowCancelDialog(false)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('pt-BR')
  }

  const formatDateOnly = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  const canEdit = order.status !== 'DELIVERED' && order.status !== 'CANCELLED'
  const canConfirm = order.status === 'DRAFT'
  const canCancel = order.status !== 'DELIVERED' && order.status !== 'CANCELLED'

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate({ to: '/orders' })}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Pedido {order.orderNumber}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={ORDER_STATUS_COLORS[order.status]}>
                {ORDER_STATUS_LABELS[order.status]}
              </Badge>
              <span className="text-muted-foreground">
                Criado em {formatDate(order.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canEdit && (
            <Button
              onClick={() => navigate({ to: '/orders/$id/edit', params: { id: order.id } })}
            >
              <Edit className="mr-2 h-4 w-4" />
              Editar
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Ações</DropdownMenuLabel>
              {canConfirm && (
                <DropdownMenuItem onClick={() => setShowConfirmDialog(true)}>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Confirmar Pedido
                </DropdownMenuItem>
              )}
              {canCancel && (
                <DropdownMenuItem onClick={() => setShowCancelDialog(true)}>
                  <XCircle className="mr-2 h-4 w-4" />
                  Cancelar Pedido
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-4">
          {/* Client Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informações do Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="font-medium text-lg">{order.clientName}</div>
                {order.clientEmail && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    {order.clientEmail}
                  </div>
                )}
                {order.clientPhone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    {order.clientPhone}
                  </div>
                )}
                {order.clientAddress && (
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 mt-0.5" />
                    <span>{order.clientAddress}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Itens do Pedido
              </CardTitle>
            </CardHeader>
            <CardContent>
              {order.items && order.items.length > 0 ? (
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between items-start p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium">{item.productName}</div>
                        <div className="text-sm text-muted-foreground">
                          Quantidade: {item.quantity}
                          {item.width && item.height && (
                            <> • Dimensões: {item.width} x {item.height}cm</>
                          )}
                          {item.timeMinutes && (
                            <> • Tempo: {item.timeMinutes} min</>
                          )}
                        </div>
                        {item.specifications && (
                          <div className="text-sm text-muted-foreground mt-1">
                            {item.specifications}
                          </div>
                        )}
                        {item.notes && (
                          <div className="text-sm text-muted-foreground mt-1 italic">
                            {item.notes}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          {formatCurrency(item.itemTotal)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {formatCurrency(item.unitPrice)} / un
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhum item adicionado ao pedido
                </div>
              )}
            </CardContent>
          </Card>

          {/* Notes */}
          {(order.notes || order.internalNotes) && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Observações
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {order.notes && (
                  <div>
                    <div className="font-medium mb-2">Observações do Cliente:</div>
                    <div className="text-muted-foreground whitespace-pre-wrap">
                      {order.notes}
                    </div>
                  </div>
                )}
                {order.internalNotes && (
                  <div>
                    <div className="font-medium mb-2">Observações Internas:</div>
                    <div className="text-muted-foreground whitespace-pre-wrap">
                      {order.internalNotes}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Resumo Financeiro
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>Desconto:</span>
                  <span>-{formatCurrency(order.discountAmount)}</span>
                </div>
              )}
              {order.taxAmount > 0 && (
                <div className="flex justify-between">
                  <span>Impostos/Taxas:</span>
                  <span>{formatCurrency(order.taxAmount)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total:</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Order Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Cronograma
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4" />
                <span>Criado:</span>
                <span className="text-muted-foreground">
                  {formatDateOnly(order.createdAt)}
                </span>
              </div>
              {order.deliveryDate && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4" />
                  <span>Entrega:</span>
                  <span className="text-muted-foreground">
                    {formatDateOnly(order.deliveryDate)}
                  </span>
                </div>
              )}
              {order.completedDate && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4" />
                  <span>Concluído:</span>
                  <span className="text-muted-foreground">
                    {formatDateOnly(order.completedDate)}
                  </span>
                </div>
              )}
              {order.updatedAt !== order.createdAt && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4" />
                  <span>Atualizado:</span>
                  <span className="text-muted-foreground">
                    {formatDateOnly(order.updatedAt)}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>


      {/* Confirm Order Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Pedido</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja confirmar o pedido {order.orderNumber}?
              O pedido será marcado como confirmado e seguirá para produção.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>
              Confirmar Pedido
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Cancel Order Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar Pedido</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja cancelar o pedido {order.orderNumber}?
              O pedido será marcado como cancelado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancel}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Cancelar Pedido
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}