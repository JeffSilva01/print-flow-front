import { useState } from 'react'
import { useFormContext, useFieldArray } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Package, Edit, Trash2, Plus } from 'lucide-react'
import { PRODUCT_TYPES, UNITS_OF_MEASURE } from '@/types/products'
import { AddProductModal } from './AddProductModal'
import { EditProductModal } from './EditProductModal'
import { calculateProductPrice, formatCurrency } from '@/lib/utils/price-calculator'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { KEYBOARD_SHORTCUTS, createShortcutConfig } from '@/lib/constants/keyboard-shortcuts'
import type { CreateOrderWithItemsFormData, OrderItemFormData } from '@/lib/schemas/orders'

export function OrderItemsSection() {
  const { control, watch } = useFormContext<CreateOrderWithItemsFormData>()
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [showAddModal, setShowAddModal] = useState(false)

  const { fields, append, remove, update } = useFieldArray({
    control,
    name: 'items',
  })

  const watchedItems = watch('items')

  const handleEditProduct = (index: number, updatedItem: OrderItemFormData & { product: any }) => {
    update(index, updatedItem)
    setEditingIndex(null)
  }

  const calculateItemPrice = (item: any) => {
    if (!item.product) return { unitPrice: 0, totalPrice: 0 }

    const priceCalculation = calculateProductPrice({
      product: item.product,
      quantity: item.quantity || 0,
      width: item.width || 0,
      height: item.height || 0,
      timeMinutes: item.timeMinutes || 0
    })

    return {
      unitPrice: priceCalculation.unitPrice,
      totalPrice: priceCalculation.totalPrice
    }
  }

  const calculateItemTotal = (item: any) => {
    return calculateItemPrice(item).totalPrice
  }

  const getItemDescription = (item: any) => {
    const parts = []
    const product = item?.product

    // Para produtos UNIT ou COMPOSITE, sempre mostrar quantidade
    if (product && ['UNIT', 'COMPOSITE'].includes(product.type) && item.quantity) {
      parts.push(`${item.quantity} un`)
    }

    // Para produtos SQUARE_METER ou COMPOSITE, mostrar dimensões
    if (product && ['SQUARE_METER', 'COMPOSITE'].includes(product.type) && item.width && item.height) {
      const areaM2 = (item.width * item.height) / 10000
      parts.push(`${item.width}×${item.height}cm (${areaM2.toFixed(2)}m²)`)
    }

    // Para produtos TIME ou COMPOSITE, mostrar tempo
    if (product && ['TIME', 'COMPOSITE'].includes(product.type) && item.timeMinutes) {
      parts.push(`${item.timeMinutes}min`)
    }

    return parts.length > 0 ? parts.join(' • ') : 'Configurar especificações'
  }

  // Funções para atalhos de teclado
  const handleAddProduct = (item: OrderItemFormData & { product: any }) => {
    append(item)
    setShowAddModal(false)
  }

  const handleOpenAddModal = () => {
    setShowAddModal(true)
  }

  const handleEditLastItem = () => {
    if (fields.length > 0) {
      setEditingIndex(fields.length - 1)
    }
  }

  const handleRemoveLastItem = () => {
    if (fields.length > 0) {
      remove(fields.length - 1)
    }
  }

  // Configurar atalhos de teclado usando as constantes
  const shortcuts = [
    createShortcutConfig(KEYBOARD_SHORTCUTS.ORDER_ITEMS.ADD_PRODUCT, handleOpenAddModal),
    createShortcutConfig(KEYBOARD_SHORTCUTS.ORDER_ITEMS.EDIT_LAST, handleEditLastItem),
    createShortcutConfig(KEYBOARD_SHORTCUTS.ORDER_ITEMS.REMOVE_LAST, handleRemoveLastItem)
  ]

  useKeyboardShortcuts(shortcuts, !showAddModal && editingIndex === null)

  return (
    <Card>
      <CardContent className="space-y-4">
        {/* Add Product Button */}
        <Button
          className="flex items-center gap-2"
          onClick={handleOpenAddModal}
          type="button"
        >
          <Plus className="h-4 w-4" />
          Adicionar Produto
          <Badge variant="secondary" className="ml-2 text-xs font-mono">
            {KEYBOARD_SHORTCUTS.ORDER_ITEMS.ADD_PRODUCT.display}
          </Badge>
        </Button>

        {/* Add Product Modal */}
        <AddProductModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onAddProduct={handleAddProduct}
          selectedProductIds={[]}
        />

        {/* Items List */}
        {fields.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
            <Package className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">Nenhum produto adicionado</h3>
            <p className="text-sm">Clique em "Adicionar Produto" para começar</p>
          </div>
        ) : (
          <div className="space-y-2">
            {fields.map((field, index) => {
              const item = watchedItems?.[index]
              const product = (item as any)?.product
              const itemPrice = calculateItemPrice(item)

              return (
                <Card key={field.id} className="relative">
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between gap-4">
                      {/* Product Info */}
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <Package className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium text-sm truncate">{product?.name}</h4>
                            <Badge variant="outline" className="text-xs flex-shrink-0">
                              {PRODUCT_TYPES[product?.type]}
                            </Badge>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {getItemDescription(item)}
                          </div>
                        </div>
                      </div>

                      {/* Price Info */}
                      <div className="flex items-center gap-4 text-sm">
                        <div className="text-center min-w-[70px]">
                          <div className="text-xs text-muted-foreground">
                            {product?.type === 'SQUARE_METER' ? 'Área' :
                             product?.type === 'TIME' ? 'Tempo' : 'Qtd'}
                          </div>
                          <div className="font-medium text-xs">
                            {product?.type === 'SQUARE_METER' && item?.width && item?.height ?
                              `${((item.width * item.height) / 10000).toFixed(2)}m²` :
                             product?.type === 'TIME' && item?.timeMinutes ?
                              `${item.timeMinutes}min` :
                              `${item?.quantity || 0}un`
                            }
                          </div>
                        </div>

                        <div className="text-center min-w-[80px]">
                          <div className="text-xs text-muted-foreground">Unit.</div>
                          <div className="font-medium">
                            {formatCurrency(itemPrice.unitPrice)}
                          </div>
                        </div>

                        <div className="text-center min-w-[90px]">
                          <div className="text-xs text-muted-foreground">Total</div>
                          <div className="font-bold text-primary">
                            {formatCurrency(itemPrice.totalPrice)}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-1 flex-shrink-0">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingIndex(index)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => remove(index)}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>

                    {/* Additional Info - Collapsible */}
                    {(item?.specifications || item?.notes) && (
                      <div className="mt-3 pt-3 border-t border-border/50 space-y-1">
                        {item?.specifications && (
                          <div className="text-xs text-muted-foreground">
                            <strong>Especificações:</strong> {item.specifications}
                          </div>
                        )}
                        {item?.notes && (
                          <div className="text-xs text-muted-foreground">
                            <strong>Observações:</strong> {item.notes}
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* Edit Product Modal */}
        {editingIndex !== null && watchedItems && watchedItems[editingIndex] && (
          <EditProductModal
            isOpen={editingIndex !== null}
            onClose={() => setEditingIndex(null)}
            onSave={(updatedItem) => handleEditProduct(editingIndex, updatedItem)}
            item={watchedItems[editingIndex] as any}
          />
        )}
      </CardContent>
    </Card>
  )
}