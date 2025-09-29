import { useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { OrderForm } from './OrderForm'
import { useCreateOrder } from '@/hooks/useOrders'
import { ArrowLeft } from 'lucide-react'
import type { CreateOrderWithItemsFormData } from '@/lib/schemas/orders'

export function OrderFormPage() {
  const navigate = useNavigate()
  const createOrderMutation = useCreateOrder()

  const handleSubmit = async (data: CreateOrderWithItemsFormData) => {
    try {
      const result = await createOrderMutation.mutateAsync(data)
      navigate({ to: '/orders/$id', params: { id: result.data.id } })
    } catch (error) {
      console.error('Erro ao salvar pedido:', error)
    }
  }

  const handleBack = () => {
    navigate({ to: '/orders' })
  }

  const isSubmitting = createOrderMutation.isPending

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
          <h1 className="text-2xl font-bold tracking-tight">Novo Pedido</h1>
          <p className="text-muted-foreground mt-1">Crie um novo pedido com as informações do cliente</p>
        </div>
      </div>

      {/* Form */}
      <OrderForm
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        mode="create"
      />
    </div>
  )
}