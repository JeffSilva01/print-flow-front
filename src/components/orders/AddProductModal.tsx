import { useState, useMemo, useEffect } from 'react'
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
  DialogTrigger,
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
import { Search, Package, Plus } from 'lucide-react'
import { useActiveProductsWithPrices } from '@/hooks/useProducts'
import { PRODUCT_TYPES, UNITS_OF_MEASURE } from '@/types/products'
import { createOrderItemSchema, type OrderItemFormData } from '@/lib/schemas/orders'
import { calculateProductPrice, formatCurrency } from '@/lib/utils/price-calculator'

interface AddProductModalProps {
  onAddProduct: (item: OrderItemFormData & { product: any }) => void
  selectedProductIds: string[]
  trigger?: React.ReactNode
  isOpen?: boolean
  onClose?: () => void
}

export function AddProductModal({
  onAddProduct,
  selectedProductIds,
  trigger,
  isOpen: externalIsOpen,
  onClose: externalOnClose
}: AddProductModalProps) {
  const [internalIsOpen, setInternalIsOpen] = useState(false)
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen
  const setIsOpen = externalOnClose !== undefined
    ? (open: boolean) => open ? undefined : externalOnClose()
    : setInternalIsOpen
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState('')

  const { data: productsData, isLoading } = useActiveProductsWithPrices(1, 100)
  const products = productsData?.data?.products || []

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const form = useForm<OrderItemFormData>({
    resolver: zodResolver(createOrderItemSchema),
    defaultValues: {
      productId: '',
      quantity: 1,
      width: undefined,
      height: undefined,
      timeMinutes: undefined,
      unitPrice: undefined,
      specifications: '',
      notes: ''
    }
  })

  // Watch form values to calculate price in real-time
  const watchedValues = useWatch({
    control: form.control,
    name: ['quantity', 'width', 'height', 'timeMinutes']
  })

  // Calculate price automatically based on form values
  const priceCalculation = useMemo(() => {
    if (!selectedProduct) {
      return null
    }

    const [quantity, width, height, timeMinutes] = watchedValues

    return calculateProductPrice({
      product: selectedProduct,
      quantity: quantity || 0,
      width: width || 0,
      height: height || 0,
      timeMinutes: timeMinutes || 0
    })
  }, [selectedProduct, watchedValues])

  const handleProductSelect = (product: any) => {
    setSelectedProduct(product)
    form.reset({
      productId: product.id,
      quantity: product.minQuantity || 1,
      width: product.minArea ? Math.sqrt(product.minArea) * 100 : undefined, // Convert m² to cm
      height: product.minArea ? Math.sqrt(product.minArea) * 100 : undefined,
      timeMinutes: product.minTime || undefined,
      unitPrice: undefined,
      specifications: '',
      notes: ''
    })
  }

  const handleSubmit = (data: OrderItemFormData) => {
    if (!selectedProduct || !priceCalculation) return

    onAddProduct({
      ...data,
      unitPrice: priceCalculation.unitPrice, // Use calculated price
      product: selectedProduct
    })

    // Reset form and close modal
    setSelectedProduct(null)
    setSearchTerm('')
    form.reset()
    if (externalOnClose) {
      externalOnClose()
    } else {
      setInternalIsOpen(false)
    }
  }

  const handleCancel = () => {
    setSelectedProduct(null)
    setSearchTerm('')
    form.reset()
    if (externalOnClose) {
      externalOnClose()
    } else {
      setInternalIsOpen(false)
    }
  }

  const showQuantity = selectedProduct && ['UNIT', 'COMPOSITE'].includes(selectedProduct.type)
  const showDimensions = selectedProduct && ['SQUARE_METER', 'COMPOSITE'].includes(selectedProduct.type)
  const showTime = selectedProduct && ['TIME', 'COMPOSITE'].includes(selectedProduct.type)

  // Auto focus no primeiro campo quando um produto é selecionado
  useEffect(() => {
    if (selectedProduct && isOpen) {
      // Delay para garantir que o DOM foi renderizado
      setTimeout(() => {
        const firstInput = document.querySelector('input[type="number"]') as HTMLInputElement
        if (firstInput) {
          firstInput.focus()
          firstInput.select()
        }
      }, 100)
    }
  }, [selectedProduct, isOpen])

  // Atalhos de teclado para o modal
  useModalShortcuts({
    isOpen,
    onSubmit: selectedProduct ? form.handleSubmit(handleSubmit) : undefined,
    onCancel: handleCancel,
    canSubmit: selectedProduct && !!priceCalculation
  })

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          if (externalOnClose) {
            externalOnClose()
          } else {
            setInternalIsOpen(false)
          }
        } else if (!externalIsOpen) {
          setInternalIsOpen(true)
        }
      }}
    >
      {trigger && (
        <DialogTrigger asChild>
          {trigger}
        </DialogTrigger>
      )}
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adicionar Produto ao Pedido</DialogTitle>
          <DialogDescription>
            Selecione um produto e configure suas especificações
          </DialogDescription>
        </DialogHeader>

        {!selectedProduct ? (
          // Product Selection Step
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar produtos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2">
              {isLoading ? (
                <div className="text-center py-8">Carregando produtos com preços...</div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  {searchTerm
                    ? 'Nenhum produto encontrado'
                    : products.length === 0
                      ? 'Nenhum produto com preço cadastrado'
                      : 'Digite para buscar produtos'
                  }
                </div>
              ) : (
                filteredProducts.map((product) => (
                  <Card
                    key={product.id}
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => handleProductSelect(product)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium">{product.name}</h4>
                          {product.description && (
                            <p className="text-sm text-muted-foreground mt-1">
                              {product.description}
                            </p>
                          )}
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline">
                              {PRODUCT_TYPES[product.type]}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {UNITS_OF_MEASURE[product.unitOfMeasure]}
                            </span>
                            {product.currentPrices && product.currentPrices.length > 0 && (
                              <Badge variant="secondary" className="text-xs">
                                {product.currentPrices.length} preço{product.currentPrices.length > 1 ? 's' : ''}
                              </Badge>
                            )}
                          </div>
                          {product.currentPrices && product.currentPrices.length > 0 && (
                            <div className="text-xs text-muted-foreground mt-1">
                              A partir de {new Intl.NumberFormat('pt-BR', {
                                style: 'currency',
                                currency: 'BRL'
                              }).format(Math.min(...product.currentPrices.map((p: any) => p.unitPrice)))}
                            </div>
                          )}
                        </div>
                        <Package className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        ) : (
          // Product Configuration Step
          <div className="space-y-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{selectedProduct.name}</h4>
                    {selectedProduct.description && (
                      <p className="text-sm text-muted-foreground">
                        {selectedProduct.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">
                        {PRODUCT_TYPES[selectedProduct.type]}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {UNITS_OF_MEASURE[selectedProduct.unitOfMeasure]}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedProduct(null)}
                  >
                    Trocar Produto
                  </Button>
                </div>
              </CardContent>
            </Card>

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
                            Mínimo: {selectedProduct.minQuantity || 1}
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
                            Mínimo: {selectedProduct.minTime || 0} min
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
        )}

        <DialogFooter>
          <div className="flex items-center justify-between w-full">
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span><kbd className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">Esc</kbd> Cancelar</span>
              {selectedProduct && (
                <span><kbd className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">Ctrl + Enter</kbd> Salvar</span>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleCancel}>
                Cancelar
              </Button>
              {selectedProduct && (
                <Button onClick={form.handleSubmit(handleSubmit)}>
                  Adicionar ao Pedido
                </Button>
              )}
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}