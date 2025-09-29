import { useNavigate, useParams } from '@tanstack/react-router'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { OrderForm } from './OrderForm'
import { useOrder, useUpdateOrder } from '@/hooks/useOrders'
import { ArrowLeft, Loader2 } from 'lucide-react'
import type { CreateOrderWithItemsFormData } from '@/lib/schemas/orders'

export function OrderEditPage() {
  const navigate = useNavigate()
  const params = useParams({ from: '/orders/$id/edit' })
  const orderId = params.id

  // Fetch order data for edit mode
  const { data: orderData, isLoading: isLoadingOrder, error: orderError } = useOrder(
    orderId,
    false
  )

  // Update mutation
  const updateOrderMutation = useUpdateOrder()

  const handleSubmit = async (data: CreateOrderWithItemsFormData) => {
    try {
      await updateOrderMutation.mutateAsync({
        id: orderId,
        data: {
          clientName: data.clientName,
          clientEmail: data.clientEmail,
          clientPhone: data.clientPhone,
          clientAddress: data.clientAddress,
          deliveryDate: data.deliveryDate,
          discountAmount: data.discountAmount,
          taxAmount: data.taxAmount,
          notes: data.notes,
          internalNotes: data.internalNotes
        }
      })
      navigate({ to: '/orders/$id', params: { id: orderId } })
    } catch (error) {
      console.error('Erro ao salvar pedido:', error)
    }
  }

  const handleBack = () => {
    navigate({ to: '/orders/$id', params: { id: orderId } })
  }

  const isLoading = isLoadingOrder
  const isSubmitting = updateOrderMutation.isPending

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

  if (orderError) {
    return (
      <div className="space-y-4">
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-destructive mb-2">
                Erro ao carregar pedido
              </h3>
              <p className="text-muted-foreground mb-4">
                {orderError.message || 'Pedido não encontrado'}
              </p>
              <Button onClick={handleBack}>
                Voltar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const pageTitle = 'Editar Pedido'
  const pageDescription = `Editando pedido ${orderData?.data?.orderNumber || ''}`

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{pageTitle}</h1>
          <p className="text-muted-foreground mt-1">{pageDescription}</p>
        </div>
      </div>

      {/* Form */}
      <OrderForm
        initialData={orderData?.data}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        mode="edit"
      />
    </div>
  )
}