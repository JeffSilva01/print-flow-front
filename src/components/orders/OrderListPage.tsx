import { useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useOrders } from '@/hooks/useOrders'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { OrdersTable } from './OrdersTable'
import { OrdersFilters } from './OrdersFilters'
import { Plus, Search, Filter, Package, TrendingUp } from 'lucide-react'
import type { OrdersListParams } from '@/types/orders'

export function OrderListPage() {
  const navigate = useNavigate()
  const search = useSearch({ from: '/orders/' })
  const [showFilters, setShowFilters] = useState(false)

  // Build query params from URL search
  const queryParams: OrdersListParams = {
    page: search.page,
    limit: search.limit,
    status: search.status,
    clientName: search.clientName,
    userId: search.userId,
    dateFrom: search.dateFrom,
    dateTo: search.dateTo,
    isActive: search.isActive,
    withDeleted: search.withDeleted,
    orderBy: search.orderBy,
    orderDirection: search.orderDirection
  }

  const { data: ordersData, isLoading, error } = useOrders(queryParams)

  const handleSearch = (clientName: string) => {
    navigate({
      to: '/orders',
      search: { ...search, clientName: clientName || undefined, page: 1 },
      replace: true
    })
  }

  const handlePageChange = (page: number) => {
    navigate({
      to: '/orders',
      search: { ...search, page },
      replace: true
    })
  }

  const handleLimitChange = (limit: number) => {
    navigate({
      to: '/orders',
      search: { ...search, limit, page: 1 },
      replace: true
    })
  }

  const handleFiltersApply = (filters: Partial<OrdersListParams>) => {
    navigate({
      to: '/orders',
      search: { ...search, ...filters, page: 1 },
      replace: true
    })
  }

  const handleSort = (orderBy: string, orderDirection: 'asc' | 'desc') => {
    navigate({
      to: '/orders',
      search: { ...search, orderBy, orderDirection },
      replace: true
    })
  }

  const clearFilters = () => {
    navigate({
      to: '/orders',
      search: { page: 1, limit: search.limit },
      replace: true
    })
  }

  const hasActiveFilters = !!(search.status || search.userId || search.dateFrom || search.dateTo || search.withDeleted)

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-destructive mb-2">
                Erro ao carregar pedidos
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
          <h1 className="text-2xl font-bold tracking-tight">Pedidos</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie pedidos, status e clientes
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate({ to: '/orders/dashboard' })}>
            <TrendingUp className="mr-2 h-4 w-4" />
            Dashboard
          </Button>
          <Button onClick={() => navigate({ to: '/orders/create' })}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Pedido
          </Button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex-1 max-w-sm">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por cliente..."
                  value={search.clientName || ''}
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
                {hasActiveFilters && (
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
            <OrdersFilters
              filters={queryParams}
              onFiltersChange={handleFiltersApply}
              onClearFilters={clearFilters}
            />
          </CardContent>
        )}
      </Card>

      {/* Orders Table */}
      <Card>
        <CardContent className="p-0">
          <OrdersTable
            data={ordersData?.data?.orders || []}
            pagination={ordersData?.data ? {
              page: ordersData.data.pagination.page,
              limit: ordersData.data.pagination.limit,
              total: ordersData.data.pagination.total,
              totalPages: ordersData.data.pagination.totalPages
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
            Ferramentas úteis para gestão de pedidos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => navigate({
                to: '/orders',
                search: { ...search, status: 'DRAFT', page: 1 },
                replace: true
              })}
            >
              <Package className="mr-2 h-4 w-4" />
              Pedidos Rascunho
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate({
                to: '/orders',
                search: { ...search, status: 'CONFIRMED', page: 1 },
                replace: true
              })}
            >
              <Package className="mr-2 h-4 w-4" />
              Pedidos Confirmados
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate({
                to: '/orders',
                search: { ...search, withDeleted: true, page: 1 },
                replace: true
              })}
            >
              Incluir Cancelados
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}