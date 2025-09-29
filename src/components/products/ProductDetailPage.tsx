import { useState } from 'react'
import { useParams, useNavigate } from '@tanstack/react-router'
import { useProduct } from '@/hooks/useProducts'
import { usePrices } from '@/lib/hooks/usePrices'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ArrowLeft, Edit, Plus, Eye, EyeOff, TrendingUp, DollarSign, Loader2 } from 'lucide-react'
import { PRODUCT_TYPES, UNITS_OF_MEASURE } from '@/types/products'
import { ProductPricesTable } from './ProductPricesTable'
import { ProductPriceForm } from './ProductPriceForm'
import type { ProductPrice } from '@/types/products'

export function ProductDetailPage() {
  const { id } = useParams({ from: '/products/$id/' })
  const navigate = useNavigate()
  const [showPriceForm, setShowPriceForm] = useState(false)
  const [editingPrice, setEditingPrice] = useState<ProductPrice | null>(null)
  const [showInactivePrices, setShowInactivePrices] = useState(false)

  const { data: productData, isLoading, error } = useProduct(id, true, false)
  const {
    data: prices = [],
    isLoading: pricesLoading,
    error: pricesError
  } = usePrices(id, { isActive: showInactivePrices ? undefined : true })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(value)
  }

  // Price management handlers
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

  // Price statistics
  const activePrices = prices.filter(p => p.isActive)
  const inactivePrices = prices.filter(p => !p.isActive)
  const currentPrices = prices.filter(p => {
    const now = new Date()
    const effectiveFrom = new Date(p.effectiveFrom)
    const effectiveUntil = p.effectiveUntil ? new Date(p.effectiveUntil) : null
    return p.isActive && now >= effectiveFrom && (!effectiveUntil || now <= effectiveUntil)
  })

  if (isLoading) {
    return (
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Carregando produto...</span>
        </div>
      </div>
    )
  }

  if (error || !productData?.data) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-destructive mb-2">
                Produto não encontrado
              </h3>
              <p className="text-muted-foreground mb-4">
                O produto solicitado não existe ou foi removido.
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

  const product = productData.data

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate({ to: '/products' })}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
            <p className="text-muted-foreground">
              {product.description || 'Sem descrição'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            onClick={() => navigate({
              to: '/products/$id/edit',
              params: { id: product.id }
            })}
          >
            <Edit className="mr-2 h-4 w-4" />
            Editar Produto
          </Button>
        </div>
      </div>

      {/* Product Information */}
      <div className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Tipo</label>
                <div className="mt-1">
                  <Badge variant="outline">
                    {PRODUCT_TYPES[product.type]}
                  </Badge>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Unidade de Medida</label>
                <p className="mt-1">{UNITS_OF_MEASURE[product.unitOfMeasure]}</p>
              </div>

              {product.description && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Descrição</label>
                  <p className="mt-1">{product.description}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Constraints */}
          <Card>
            <CardHeader>
              <CardTitle>Restrições Mínimas</CardTitle>
              <CardDescription>
                Valores mínimos exigidos para este produto
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {product.minQuantity > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Quantidade Mínima</label>
                  <p className="mt-1 text-lg font-semibold">
                    {formatNumber(product.minQuantity)} {UNITS_OF_MEASURE[product.unitOfMeasure]}
                  </p>
                </div>
              )}

              {product.minArea > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Área Mínima</label>
                  <p className="mt-1 text-lg font-semibold">
                    {formatNumber(product.minArea)} m²
                  </p>
                </div>
              )}

              {product.minTime > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Tempo Mínimo</label>
                  <p className="mt-1 text-lg font-semibold">
                    {product.minTime} minutos
                  </p>
                </div>
              )}

              {product.minQuantity === 0 && product.minArea === 0 && product.minTime === 0 && (
                <p className="text-muted-foreground">Nenhuma restrição mínima configurada</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Metadata */}
        <Card>
          <CardHeader>
            <CardTitle>Informações do Sistema</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Criado em</label>
                <p className="mt-1">{formatDate(product.createdAt)}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Atualizado em</label>
                <p className="mt-1">{formatDate(product.updatedAt)}</p>
              </div>

              {product.deletedAt && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Excluído em</label>
                  <p className="mt-1">{formatDate(product.deletedAt)}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Prices Management Section */}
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
              productId={id}
              productType={product.type}
              productName={product.name}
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
                  productType={product.type}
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
    </div>
  )
}