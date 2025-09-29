import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useProduct, useCreateProduct, useUpdateProduct } from '@/hooks/useProducts'
import { usePrices } from '@/lib/hooks/usePrices'
import { ProductForm } from './ProductForm'
import { ProductPricesTable } from './ProductPricesTable'
import { ProductPriceForm } from './ProductPriceForm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ArrowLeft, Loader2, Plus, Eye, EyeOff, TrendingUp, DollarSign } from 'lucide-react'
import type { CreateProductFormData, UpdateProductFormData } from '@/lib/schemas/products'
import type { ProductPrice } from '@/types/products'

interface ProductFormPageProps {
  mode: 'create' | 'edit'
  productId?: string
}

export function ProductFormPage({ mode, productId }: ProductFormPageProps) {
  const navigate = useNavigate()
  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()

  // Price management state (only for edit mode)
  const [showPriceForm, setShowPriceForm] = useState(false)
  const [editingPrice, setEditingPrice] = useState<ProductPrice | null>(null)
  const [showInactivePrices, setShowInactivePrices] = useState(false)

  // Only fetch product data in edit mode
  const { data: productData, isLoading: isLoadingProduct, error } = useProduct(
    productId || '',
    false,
    false
  )

  // Only fetch prices in edit mode
  const {
    data: prices = [],
    isLoading: pricesLoading,
    error: pricesError
  } = usePrices(
    mode === 'edit' && productId ? productId : '',
    { isActive: showInactivePrices ? undefined : true }
  )

  const isLoading = (mode === 'edit' && isLoadingProduct) || createProduct.isPending || updateProduct.isPending

  const handleSubmit = async (data: CreateProductFormData | UpdateProductFormData) => {
    try {
      if (mode === 'create') {
        const result = await createProduct.mutateAsync(data as CreateProductFormData)
        navigate({ 
          to: '/products/$id', 
          params: { id: result.data.id } 
        })
      } else if (mode === 'edit' && productId) {
        await updateProduct.mutateAsync({ 
          id: productId, 
          data: data as UpdateProductFormData 
        })
        navigate({ 
          to: '/products/$id', 
          params: { id: productId } 
        })
      }
    } catch (error) {
      console.error('Error saving product:', error)
    }
  }

  const handleCancel = () => {
    if (mode === 'edit' && productId) {
      navigate({ to: '/products/$id', params: { id: productId } })
    } else {
      navigate({ to: '/products' })
    }
  }

  // Price management handlers (only used in edit mode)
  const handleAddPrice = () => {
    setEditingPrice(null)
    setShowPriceForm(true)
  }

  const handleEditPrice = (price: ProductPrice) => {
    setEditingPrice(price)
    setShowPriceForm(true)
  }

  const handlePriceFormSuccess = () => {
    setShowPriceForm(false)
    setEditingPrice(null)
  }

  const handlePriceFormCancel = () => {
    setShowPriceForm(false)
    setEditingPrice(null)
  }

  // Price statistics (only used in edit mode)
  const activePrices = prices.filter(p => p.isActive)
  const inactivePrices = prices.filter(p => !p.isActive)
  const currentPrices = prices.filter(p => {
    const now = new Date()
    const effectiveFrom = new Date(p.effectiveFrom)
    const effectiveUntil = p.effectiveUntil ? new Date(p.effectiveUntil) : null
    return p.isActive && now >= effectiveFrom && (!effectiveUntil || now <= effectiveUntil)
  })

  if (mode === 'edit' && error) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-destructive mb-2">
                Erro ao carregar produto
              </h3>
              <p className="text-muted-foreground mb-4">
                {error.message || 'Produto não encontrado'}
              </p>
              <Button onClick={() => navigate({ to: '/products' })}>
                Voltar para Produtos
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleCancel}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {mode === 'create' ? 'Novo Produto' : 'Editar Produto'}
            </h1>
            <p className="text-muted-foreground">
              {mode === 'create' 
                ? 'Cadastre um novo produto no sistema'
                : `Editando: ${productData?.data?.name || '...'}`
              }
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>
            {mode === 'create' ? 'Informações do Produto' : 'Atualizar Informações'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {mode === 'edit' && isLoadingProduct ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Carregando dados do produto...</span>
            </div>
          ) : (
            <ProductForm
              mode={mode}
              initialData={mode === 'edit' ? productData?.data : undefined}
              onSubmit={handleSubmit}
              onCancel={handleCancel}
              isLoading={isLoading}
            />
          )}
        </CardContent>
      </Card>

      {/* Price Management Section - Only show in edit mode */}
      {mode === 'edit' && productData?.data && (
        <div className="space-y-6">
          {/* Price Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-4 w-4 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold">{prices.length}</p>
                    <p className="text-xs text-muted-foreground">Total de Preços</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <div>
                    <p className="text-2xl font-bold">{currentPrices.length}</p>
                    <p className="text-xs text-muted-foreground">Preços Vigentes</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <Eye className="h-4 w-4 text-blue-600" />
                  <div>
                    <p className="text-2xl font-bold">{activePrices.length}</p>
                    <p className="text-xs text-muted-foreground">Preços Ativos</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-2">
                  <EyeOff className="h-4 w-4 text-gray-600" />
                  <div>
                    <p className="text-2xl font-bold">{inactivePrices.length}</p>
                    <p className="text-xs text-muted-foreground">Preços Inativos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Price Form */}
          {showPriceForm && (
            <ProductPriceForm
              productId={productId!}
              productType={productData.data.type}
              productName={productData.data.name}
              price={editingPrice || undefined}
              onSuccess={handlePriceFormSuccess}
              onCancel={handlePriceFormCancel}
            />
          )}

          {/* Price Management */}
          {!showPriceForm && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Preços Configurados</CardTitle>

                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="show-inactive"
                        checked={showInactivePrices}
                        onCheckedChange={setShowInactivePrices}
                      />
                      <Label htmlFor="show-inactive" className="text-sm">
                        Mostrar inativos
                      </Label>
                    </div>

                    <Button onClick={handleAddPrice}>
                      <Plus className="mr-2 h-4 w-4" />
                      Adicionar Preço
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ProductPricesTable
                  prices={prices}
                  productType={productData.data.type}
                  isLoading={pricesLoading}
                  onEdit={handleEditPrice}
                />

                {pricesError && (
                  <div className="text-center py-8">
                    <p className="text-destructive">Erro ao carregar preços</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}