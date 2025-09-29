import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { useAddPrice, useUpdatePrice, usePriceValidation } from '@/lib/hooks/usePrices'
import type { ProductPrice, ProductType, AddProductPriceRequest } from '@/types/products'

// Schema fixo para todos os tipos de produto
const priceFormSchema = z.object({
  unitPrice: z.string().min(1, 'Preço é obrigatório')
    .refine(val => !isNaN(Number(val)) && Number(val) > 0, 'Preço deve ser maior que zero'),
  minQuantity: z.string().optional(),
  maxQuantity: z.string().optional(),
  minArea: z.string().optional(),
  maxArea: z.string().optional(),
  minTime: z.string().optional(),
  maxTime: z.string().optional(),
  effectiveFrom: z.string().optional(),
  effectiveUntil: z.string().optional(),
  isActive: z.boolean(),
})

type PriceFormData = z.infer<typeof priceFormSchema>

interface ProductPriceFormProps {
  productId: string
  productType: ProductType
  productName: string
  price?: ProductPrice
  onSuccess?: () => void
  onCancel?: () => void
}

export function ProductPriceForm({
  productId,
  productType,
  productName,
  price,
  onSuccess,
  onCancel,
}: ProductPriceFormProps) {
  const isEditing = !!price
  const { validatePriceData } = usePriceValidation()
  
  const addPriceMutation = useAddPrice(productId)
  const updatePriceMutation = useUpdatePrice(productId, price?.id || '')
  
  const form = useForm<PriceFormData>({
    resolver: zodResolver(priceFormSchema),
    defaultValues: {
      unitPrice: price?.unitPrice?.toString() || '',
      minQuantity: price?.minQuantity?.toString() || '',
      maxQuantity: price?.maxQuantity?.toString() || '',
      minArea: price?.minArea?.toString() || '',
      maxArea: price?.maxArea?.toString() || '',
      minTime: price?.minTime?.toString() || '',
      maxTime: price?.maxTime?.toString() || '',
      effectiveFrom: price?.effectiveFrom ? new Date(price.effectiveFrom).toISOString().split('T')[0] : '',
      effectiveUntil: price?.effectiveUntil ? new Date(price.effectiveUntil).toISOString().split('T')[0] : '',
      isActive: price?.isActive ?? true,
    },
  })

  const onSubmit = async (data: PriceFormData) => {
    // Converter strings para números e criar objeto AddProductPriceRequest
    const priceData: AddProductPriceRequest = {
      unitPrice: Number(data.unitPrice),
      minQuantity: data.minQuantity ? Number(data.minQuantity) : undefined,
      maxQuantity: data.maxQuantity ? Number(data.maxQuantity) : undefined,
      minArea: data.minArea ? Number(data.minArea) : undefined,
      maxArea: data.maxArea ? Number(data.maxArea) : undefined,
      minTime: data.minTime ? Number(data.minTime) : undefined,
      maxTime: data.maxTime ? Number(data.maxTime) : undefined,
      effectiveFrom: data.effectiveFrom || undefined,
      effectiveUntil: data.effectiveUntil || undefined,
    }

    // Validação adicional baseada no tipo de produto
    const errors: string[] = []
    
    switch (productType) {
      case 'UNIT':
      case 'COMPOSITE':
        if (!priceData.minQuantity && !priceData.maxQuantity) {
          errors.push('Para produtos por unidade, defina pelo menos uma quantidade mínima ou máxima')
        }
        break
      case 'SQUARE_METER':
        if (!priceData.minArea && !priceData.maxArea) {
          errors.push('Para produtos por área, defina pelo menos uma área mínima ou máxima')
        }
        break
      case 'TIME':
        if (!priceData.minTime && !priceData.maxTime) {
          errors.push('Para produtos por tempo, defina pelo menos um tempo mínimo ou máximo')
        }
        break
    }

    if (errors.length > 0) {
      errors.forEach(error => {
        form.setError('root', { message: error })
      })
      return
    }

    // Validação adicional via hook
    const validation = validatePriceData(priceData, productType)
    if (!validation.isValid) {
      validation.errors.forEach(error => {
        form.setError('root', { message: error })
      })
      return
    }

    try {
      if (isEditing) {
        await updatePriceMutation.mutateAsync(priceData)
      } else {
        await addPriceMutation.mutateAsync(priceData)
      }
      onSuccess?.()
    } catch {
      // Error já é tratado nos hooks
    }
  }

  const isLoading = addPriceMutation.isPending || updatePriceMutation.isPending

  const getRangeLabel = () => {
    switch (productType) {
      case 'UNIT':
      case 'COMPOSITE':
        return 'Faixa de Quantidade'
      case 'SQUARE_METER':
        return 'Faixa de Área (m²)'
      case 'TIME':
        return 'Faixa de Tempo (minutos)'
      default:
        return 'Faixa'
    }
  }

  const getRangeUnit = () => {
    switch (productType) {
      case 'UNIT':
      case 'COMPOSITE':
        return 'unidades'
      case 'SQUARE_METER':
        return 'm²'
      case 'TIME':
        return 'minutos'
      default:
        return ''
    }
  }

  const getRangeFields = (): Array<{ name: keyof PriceFormData; label: string }> => {
    switch (productType) {
      case 'UNIT':
      case 'COMPOSITE':
        return [
          { name: 'minQuantity', label: 'Mínimo' },
          { name: 'maxQuantity', label: 'Máximo' }
        ]
      case 'SQUARE_METER':
        return [
          { name: 'minArea', label: 'Mínimo' },
          { name: 'maxArea', label: 'Máximo' }
        ]
      case 'TIME':
        return [
          { name: 'minTime', label: 'Mínimo' },
          { name: 'maxTime', label: 'Máximo' }
        ]
      default:
        return []
    }
  }

  const shouldShowRangeFields = productType !== 'COMPOSITE'
  const rangeFields = getRangeFields()

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {isEditing ? 'Editar Preço' : 'Adicionar Preço'}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Produto: {productName} ({productType})
        </p>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Preço unitário */}
            <FormField
              control={form.control}
              name="unitPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Preço Unitário (R$) *</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="0.00"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Faixa de valores baseada no tipo do produto */}
            {shouldShowRangeFields && rangeFields.length > 0 && (
              <div className="space-y-4">
                <h4 className="font-medium">{getRangeLabel()}</h4>
                <div className="grid grid-cols-2 gap-4">
                  {rangeFields.map((field) => (
                    <FormField
                      key={field.name}
                      control={form.control}
                      name={field.name}
                      render={({ field: formField }) => (
                        <FormItem>
                          <FormLabel>
                            {field.label} ({getRangeUnit()})
                          </FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder={`Valor ${field.label.toLowerCase()}`}
                              {...formField}
                              value={String(formField.value || '')}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">
                  Deixe em branco para faixa ilimitada. Pelo menos um valor deve ser preenchido.
                </p>
              </div>
            )}

            {/* Período de validade */}
            <div className="space-y-4">
              <h4 className="font-medium">Período de Validade</h4>
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="effectiveFrom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data Inicial</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="effectiveUntil"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Data Final (opcional)</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Status ativo */}
            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Preço Ativo</FormLabel>
                    <div className="text-sm text-muted-foreground">
                      Preços inativos não serão utilizados nos cálculos
                    </div>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Erro geral */}
            {form.formState.errors.root && (
              <div className="text-sm text-red-600 bg-red-50 p-3 rounded">
                {form.formState.errors.root.message}
              </div>
            )}

            {/* Botões de ação */}
            <div className="flex justify-end space-x-2">
              {onCancel && (
                <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
                  Cancelar
                </Button>
              )}
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Salvando...' : isEditing ? 'Atualizar' : 'Adicionar'}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}