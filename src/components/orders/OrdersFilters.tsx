import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { ORDER_STATUS_OPTIONS } from '@/types/orders'
import type { OrdersListParams, OrderStatus } from '@/types/orders'

interface OrdersFiltersProps {
  filters: OrdersListParams
  onFiltersChange: (filters: Partial<OrdersListParams>) => void
  onClearFilters: () => void
}

export function OrdersFilters({ filters, onFiltersChange, onClearFilters }: OrdersFiltersProps) {
  const [localFilters, setLocalFilters] = useState<Partial<OrdersListParams>>(filters)

  const handleFilterChange = (key: keyof OrdersListParams, value: any) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const handleApplyFilters = () => {
    // Remove empty values
    const cleanFilters = Object.entries(localFilters).reduce((acc, [key, value]) => {
      if (value !== undefined && value !== '' && value !== null) {
        acc[key as keyof OrdersListParams] = value
      }
      return acc
    }, {} as Partial<OrdersListParams>)

    onFiltersChange(cleanFilters)
  }

  const handleClearFilters = () => {
    setLocalFilters({})
    onClearFilters()
  }

  const hasActiveFilters = Object.values(localFilters).some(value =>
    value !== undefined && value !== '' && value !== null
  )

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Status Filter */}
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select
            value={localFilters.status || ''}
            onValueChange={(value) => handleFilterChange('status', value as OrderStatus)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todos os status</SelectItem>
              {ORDER_STATUS_OPTIONS.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date From */}
        <div className="space-y-2">
          <Label htmlFor="dateFrom">Data Inicial</Label>
          <Input
            id="dateFrom"
            type="date"
            value={localFilters.dateFrom || ''}
            onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
          />
        </div>

        {/* Date To */}
        <div className="space-y-2">
          <Label htmlFor="dateTo">Data Final</Label>
          <Input
            id="dateTo"
            type="date"
            value={localFilters.dateTo || ''}
            onChange={(e) => handleFilterChange('dateTo', e.target.value)}
          />
        </div>

        {/* User ID (Hidden for now - could be used for admin users) */}
        {/*
        <div className="space-y-2">
          <Label htmlFor="userId">Usuário</Label>
          <Input
            id="userId"
            placeholder="ID do usuário"
            value={localFilters.userId || ''}
            onChange={(e) => handleFilterChange('userId', e.target.value)}
          />
        </div>
        */}

        {/* Order By */}
        <div className="space-y-2">
          <Label htmlFor="orderBy">Ordenar por</Label>
          <Select
            value={localFilters.orderBy || 'orderDate'}
            onValueChange={(value) => handleFilterChange('orderBy', value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="orderDate">Data do Pedido</SelectItem>
              <SelectItem value="orderNumber">Número do Pedido</SelectItem>
              <SelectItem value="clientName">Nome do Cliente</SelectItem>
              <SelectItem value="status">Status</SelectItem>
              <SelectItem value="total">Total</SelectItem>
              <SelectItem value="deliveryDate">Data de Entrega</SelectItem>
              <SelectItem value="createdAt">Criado em</SelectItem>
              <SelectItem value="updatedAt">Atualizado em</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Order Direction */}
        <div className="space-y-2">
          <Label htmlFor="orderDirection">Direção</Label>
          <Select
            value={localFilters.orderDirection || 'desc'}
            onValueChange={(value) => handleFilterChange('orderDirection', value as 'asc' | 'desc')}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Decrescente</SelectItem>
              <SelectItem value="asc">Crescente</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Boolean Filters */}
      <div className="flex flex-wrap gap-6">
        <div className="flex items-center space-x-2">
          <Switch
            id="isActive"
            checked={localFilters.isActive}
            onCheckedChange={(checked) => handleFilterChange('isActive', checked ? true : undefined)}
          />
          <Label htmlFor="isActive">Apenas ativos</Label>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="withDeleted"
            checked={localFilters.withDeleted}
            onCheckedChange={(checked) => handleFilterChange('withDeleted', checked ? true : undefined)}
          />
          <Label htmlFor="withDeleted">Incluir excluídos</Label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-4">
        <Button onClick={handleApplyFilters}>
          Aplicar Filtros
        </Button>
        <Button
          variant="outline"
          onClick={handleClearFilters}
          disabled={!hasActiveFilters}
        >
          Limpar Filtros
        </Button>
      </div>
    </div>
  )
}