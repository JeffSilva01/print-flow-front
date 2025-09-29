import { useState, useEffect, useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useModalShortcuts } from '@/hooks/useModalShortcuts'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Card, CardContent } from '@/components/ui/card'
import { Edit } from 'lucide-react'
import { PRODUCT_TYPES, UNITS_OF_MEASURE } from '@/types/products'
import { createOrderItemSchema, type OrderItemFormData } from '@/lib/schemas/orders'
import { calculateProductPrice, formatCurrency } from '@/lib/utils/price-calculator'

interface EditProductModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (item: OrderItemFormData & { product: any }) => void
  item: OrderItemFormData & { product: any }
}

export function EditProductModal({ isOpen, onClose, onSave, item }: EditProductModalProps) {
  const product = item.product

  const form = useForm<OrderItemFormData>({
    resolver: zodResolver(createOrderItemSchema),
    defaultValues: {
      productId: item.productId,
      quantity: item.quantity,
      width: item.width,
      height: item.height,
      timeMinutes: item.timeMinutes,
      unitPrice: item.unitPrice,
      specifications: item.specifications,
      notes: item.notes
    }
  })

  // Watch form values to calculate price in real-time
  const watchedValues = useWatch({
    control: form.control,
    name: ['quantity', 'width', 'height', 'timeMinutes']
  })

  // Calculate price automatically based on form values
  const priceCalculation = useMemo(() => {
    if (!product) {
      return null
    }

    const [quantity, width, height, timeMinutes] = watchedValues

    return calculateProductPrice({
      product: product,
      quantity: quantity || 0,
      width: width || 0,
      height: height || 0,
      timeMinutes: timeMinutes || 0
    })
  }, [product, watchedValues])

  // Reset form when item changes
  useEffect(() => {
    form.reset({
      productId: item.productId,
      quantity: item.quantity,
      width: item.width,
      height: item.height,
      timeMinutes: item.timeMinutes,
      unitPrice: item.unitPrice,
      specifications: item.specifications,
      notes: item.notes
    })
  }, [item, form])

  const handleSubmit = (data: OrderItemFormData) => {
    if (!priceCalculation) return

    onSave({
      ...data,
      unitPrice: priceCalculation.unitPrice, // Use calculated price
      product: product
    })
    onClose()
  }

  const handleCancel = () => {
    form.reset()
    onClose()
  }

  const showQuantity = product && ['UNIT', 'COMPOSITE'].includes(product.type)
  const showDimensions = product && ['SQUARE_METER', 'COMPOSITE'].includes(product.type)
  const showTime = product && ['TIME', 'COMPOSITE'].includes(product.type)

  // Atalhos de teclado para o modal
  useModalShortcuts({
    isOpen,
    onSubmit: form.handleSubmit(handleSubmit),
    onCancel: handleCancel,
    canSubmit: !!priceCalculation
  })

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Produto</DialogTitle>
          <DialogDescription>
            Atualize as especificações do produto no pedido
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Product Info */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Edit className="h-5 w-5 text-muted-foreground" />
                <div>
                  <h4 className="font-medium">{product.name}</h4>
                  {product.description && (
                    <p className="text-sm text-muted-foreground">
                      {product.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline">
                      {PRODUCT_TYPES[product.type]}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {UNITS_OF_MEASURE[product.unitOfMeasure]}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Edit Form */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {showQuantity && (
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Quantidade *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            step="1"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormDescription>
                          Mínimo: {product.minQuantity || 1}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {showDimensions && (
                  <>
                    <FormField
                      control={form.control}
                      name="width"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Largura (cm)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              step="0.1"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="height"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Altura (cm)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              step="0.1"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </>
                )}

                {showTime && (
                  <FormField
                    control={form.control}
                    name="timeMinutes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tempo (minutos)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            step="1"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormDescription>
                          Mínimo: {product.minTime || 0} min
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {/* Price calculation display */}
                <div className="md:col-span-3">
                  {priceCalculation && (
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">Cálculo de Preço</h4>
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">Preço unitário</div>
                          <div className="font-bold">{formatCurrency(priceCalculation.unitPrice)}</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm text-muted-foreground">
                            Faixa: {priceCalculation.priceRange}
                          </div>
                          {priceCalculation.wasAdjusted && (
                            <div className="text-xs text-amber-600 mt-1">
                              ⚠️ {priceCalculation.adjustmentReason}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">Total do item</div>
                          <div className="text-lg font-bold text-primary">
                            {formatCurrency(priceCalculation.totalPrice)}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <FormField
                control={form.control}
                name="specifications"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Especificações</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Especificações técnicas do produto"
                        className="min-h-[60px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observações</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Observações sobre este item"
                        className="min-h-[60px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </div>

        <DialogFooter>
          <div className="flex items-center justify-between w-full">
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span><kbd className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">Esc</kbd> Cancelar</span>
              <span><kbd className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">Ctrl + Enter</kbd> Salvar</span>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleCancel}>
                Cancelar
              </Button>
              <Button onClick={form.handleSubmit(handleSubmit)}>
                Salvar Alterações
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}