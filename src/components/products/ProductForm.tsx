import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form'
import { Loader2 } from 'lucide-react'
import { 
  createProductSchema, 
  updateProductSchema, 
  productFormDefaultValues,
  getRelevantFieldsByType,
  type CreateProductFormData,
  type UpdateProductFormData 
} from '@/lib/schemas/products'
import { PRODUCT_TYPES, UNITS_OF_MEASURE } from '@/types/products'
import type { Product } from '@/types/products'

interface ProductFormProps {
  mode: 'create' | 'edit'
  initialData?: Product
  onSubmit: (data: CreateProductFormData | UpdateProductFormData) => Promise<void>
  onCancel: () => void
  isLoading: boolean
}

export function ProductForm({ mode, initialData, onSubmit, onCancel, isLoading }: ProductFormProps) {
  const schema = mode === 'create' ? createProductSchema : updateProductSchema
  
  const form = useForm<CreateProductFormData | UpdateProductFormData>({
    resolver: zodResolver(schema),
    defaultValues: mode === 'create' 
      ? productFormDefaultValues
      : {
          name: initialData?.name || '',
          description: initialData?.description || '',
          minQuantity: initialData?.minQuantity || 1,
          minArea: initialData?.minArea || 0,
          minTime: initialData?.minTime || 0,
        }
  })

  const selectedType = mode === 'create' 
    ? form.watch('type') || 'UNIT'
    : initialData?.type || 'UNIT'
    
  const relevantFields = getRelevantFieldsByType(selectedType)

  const handleSubmit = async (data: CreateProductFormData | UpdateProductFormData) => {
    try {
      await onSubmit(data)
    } catch (error) {
      console.error('Form submission error:', error)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Basic Information */}
          <Card>
            <CardContent className="space-y-4 pt-6">
              <h3 className="text-lg font-semibold">Informações Básicas</h3>
              
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome do Produto *</FormLabel>
                    <FormControl>
                      <Input {...field} disabled={isLoading} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição</FormLabel>
                    <FormControl>
                      <textarea
                        {...field}
                        disabled={isLoading}
                        className="min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="Descrição opcional do produto..."
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {mode === 'create' && (
                <>
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo de Produto *</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          defaultValue={field.value}
                          disabled={isLoading}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o tipo" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.entries(PRODUCT_TYPES).map(([value, label]) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Define como o produto será precificado
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="unitOfMeasure"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Unidade de Medida *</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          defaultValue={field.value}
                          disabled={isLoading}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione a unidade" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.entries(UNITS_OF_MEASURE).map(([value, label]) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}

            </CardContent>
          </Card>

          {/* Minimum Constraints */}
          <Card>
            <CardContent className="space-y-4 pt-6">
              <h3 className="text-lg font-semibold">Restrições Mínimas</h3>
              <p className="text-sm text-muted-foreground">
                Configure valores mínimos exigidos para este produto
              </p>

              {relevantFields.minFields.includes('minQuantity') && (
                <FormField
                  control={form.control}
                  name="minQuantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantidade Mínima</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Quantidade mínima para venda/orçamento
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {relevantFields.minFields.includes('minArea') && (
                <FormField
                  control={form.control}
                  name="minArea"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Área Mínima (m²)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.0001"
                          min="0"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Área mínima em metros quadrados
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {relevantFields.minFields.includes('minTime') && (
                <FormField
                  control={form.control}
                  name="minTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tempo Mínimo (minutos)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="0"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Tempo mínimo de trabalho em minutos
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {mode === 'edit' && (
                <div className="rounded-lg bg-muted p-4">
                  <p className="text-sm text-muted-foreground">
                    <strong>Tipo:</strong> {PRODUCT_TYPES[selectedType]} <br />
                    <strong>Unidade:</strong> {UNITS_OF_MEASURE[initialData?.unitOfMeasure || 'UNIT']}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    O tipo e unidade não podem ser alterados após criação
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4 pt-6 border-t">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {mode === 'create' ? 'Criar Produto' : 'Salvar Alterações'}
          </Button>
        </div>
      </form>
    </Form>
  )
}