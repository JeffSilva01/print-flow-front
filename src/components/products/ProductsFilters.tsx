import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { RotateCcw } from 'lucide-react'
import { PRODUCT_TYPES } from '@/types/products'
import type { ProductsListParams } from '@/types/products'

interface ProductsFiltersProps {
  filters: ProductsListParams
  onFiltersChange: (filters: Partial<ProductsListParams>) => void
  onClearFilters: () => void
}

export function ProductsFilters({ filters, onFiltersChange, onClearFilters }: ProductsFiltersProps) {
  const [localFilters, setLocalFilters] = useState({
    type: filters.type,
    includeDeleted: filters.includeDeleted,
    orderBy: filters.orderBy,
    orderDirection: filters.orderDirection
  })

  useEffect(() => {
    setLocalFilters({
      type: filters.type,
        includeDeleted: filters.includeDeleted,
      orderBy: filters.orderBy,
      orderDirection: filters.orderDirection
    })
  }, [filters])

  const handleApplyFilters = () => {
    onFiltersChange(localFilters)
  }

  const handleClearFilters = () => {
    const clearedFilters = {
      type: undefined,
      includeDeleted: undefined,
      orderBy: 'name' as const,
      orderDirection: 'asc' as const
    }
    setLocalFilters(clearedFilters)
    onClearFilters()
  }

  const hasActiveFilters = localFilters.type !== undefined || 
 
                          localFilters.includeDeleted !== undefined

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Product Type Filter */}
        <div className="space-y-2">
          <Label htmlFor="type-filter">Tipo de Produto</Label>
          <Select
            value={localFilters.type || 'all'}
            onValueChange={(value) => 
              setLocalFilters(prev => ({ 
                ...prev, 
                type: value === 'all' ? undefined : value as any 
              }))
            }
          >
            <SelectTrigger id="type-filter">
              <SelectValue placeholder="Todos os tipos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              {Object.entries(PRODUCT_TYPES).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>


        {/* Order By */}
        <div className="space-y-2">
          <Label htmlFor="order-filter">Ordenar por</Label>
          <Select
            value={localFilters.orderBy || 'name'}
            onValueChange={(value) => 
              setLocalFilters(prev => ({ 
                ...prev, 
                orderBy: value as any 
              }))
            }
          >
            <SelectTrigger id="order-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Nome</SelectItem>
              <SelectItem value="createdAt">Data de Criação</SelectItem>
              <SelectItem value="updatedAt">Última Atualização</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Order Direction */}
        <div className="space-y-2">
          <Label htmlFor="direction-filter">Direção</Label>
          <Select
            value={localFilters.orderDirection || 'asc'}
            onValueChange={(value) => 
              setLocalFilters(prev => ({ 
                ...prev, 
                orderDirection: value as any 
              }))
            }
          >
            <SelectTrigger id="direction-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="asc">Crescente</SelectItem>
              <SelectItem value="desc">Decrescente</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Switches */}
      <div className="flex flex-wrap items-center gap-6">
        <div className="flex items-center space-x-2">
          <Switch
            id="include-deleted"
            checked={localFilters.includeDeleted || false}
            onCheckedChange={(checked) => 
              setLocalFilters(prev => ({ 
                ...prev, 
                includeDeleted: checked || undefined 
              }))
            }
          />
          <Label htmlFor="include-deleted">Incluir produtos excluídos</Label>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-2 border-t">
        <Button onClick={handleApplyFilters} size="sm">
          Aplicar Filtros
        </Button>
        
        {hasActiveFilters && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleClearFilters}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Limpar Filtros
          </Button>
        )}

        <div className="text-sm text-muted-foreground ml-auto">
          {hasActiveFilters ? 'Filtros aplicados' : 'Nenhum filtro ativo'}
        </div>
      </div>
    </div>
  )
}