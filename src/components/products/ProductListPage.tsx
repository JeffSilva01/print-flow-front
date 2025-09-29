import { useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useProducts } from '@/hooks/useProducts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ProductsTable } from './ProductsTable'
import { ProductsFilters } from './ProductsFilters'
import { Plus, Search, Filter } from 'lucide-react'
import type { ProductsListParams } from '@/types/products'

export function ProductListPage() {
  const navigate = useNavigate()
  const search = useSearch({ from: '/products/' })
  const [showFilters, setShowFilters] = useState(false)
  
  // Build query params from URL search
  const queryParams: ProductsListParams = {
    page: search.page,
    limit: search.limit,
    name: search.name,
    type: search.type,
    includeDeleted: search.includeDeleted,
    orderBy: search.orderBy,
    orderDirection: search.orderDirection
  }

  const { data: productsData, isLoading, error } = useProducts(queryParams)

  const handleSearch = (name: string) => {
    navigate({
      to: '/products',
      search: { ...search, name: name || undefined, page: 1 },
      replace: true
    })
  }

  const handlePageChange = (page: number) => {
    navigate({
      to: '/products',
      search: { ...search, page },
      replace: true
    })
  }

  const handleLimitChange = (limit: number) => {
    navigate({
      to: '/products',
      search: { ...search, limit, page: 1 },
      replace: true
    })
  }

  const handleFiltersApply = (filters: Partial<ProductsListParams>) => {
    navigate({
      to: '/products',
      search: { ...search, ...filters, page: 1 },
      replace: true
    })
  }

  const handleSort = (orderBy: string, orderDirection: 'asc' | 'desc') => {
    navigate({
      to: '/products',
      search: { ...search, orderBy, orderDirection },
      replace: true
    })
  }

  const clearFilters = () => {
    navigate({
      to: '/products',
      search: { page: 1, limit: search.limit },
      replace: true
    })
  }

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-destructive mb-2">
                Erro ao carregar produtos
              </h3>
              <p className="text-muted-foreground">
                {error.message || 'Ocorreu um erro inesperado'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Produtos</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie produtos, preços e configurações
          </p>
        </div>
        <Button onClick={() => navigate({ to: '/products/create' })}>
          <Plus className="mr-2 h-4 w-4" />
          Novo Produto
        </Button>
      </div>

      {/* Search and Filters Bar */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex-1 max-w-sm">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar produtos..."
                  value={search.name || ''}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="mr-2 h-4 w-4" />
                Filtros
                {(search.type || search.includeDeleted) && (
                  <span className="ml-1 bg-primary text-primary-foreground rounded-full px-1.5 py-0.5 text-xs">
                    !
                  </span>
                )}
              </Button>
              
              <Select
                value={String(search.limit)}
                onValueChange={(value) => handleLimitChange(Number(value))}
              >
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        {showFilters && (
          <CardContent>
            <ProductsFilters
              filters={queryParams}
              onFiltersChange={handleFiltersApply}
              onClearFilters={clearFilters}
            />
          </CardContent>
        )}
      </Card>

      {/* Products Table */}
      <Card>
        <CardContent className="p-0">
          <ProductsTable
            data={productsData?.data?.products || []}
            pagination={productsData?.data ? {
              page: productsData.data.page,
              limit: productsData.data.limit,
              total: productsData.data.total,
              totalPages: productsData.data.totalPages
            } : undefined}
            isLoading={isLoading}
            sortBy={search.orderBy}
            sortDirection={search.orderDirection}
            onSort={handleSort}
            onPageChange={handlePageChange}
          />
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
          <CardDescription>
            Ferramentas úteis para gestão de produtos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => navigate({ 
                to: '/products', 
                search: { ...search, includeDeleted: true, page: 1 },
                replace: true
              })}
            >
              Incluir Excluídos
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}