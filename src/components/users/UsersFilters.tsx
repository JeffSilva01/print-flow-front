import { useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { X, Filter } from 'lucide-react'
import type { UsersListParams } from '@/types/users'

interface UsersFiltersProps {
  onClose?: () => void
}

export function UsersFilters({ onClose }: UsersFiltersProps) {
  const navigate = useNavigate()
  const search = useSearch({ from: '/users/' })

  const [filters, setFilters] = useState({
    name: search.name || '',
    email: search.email || '',
    isActive: search.isActive?.toString() || '',
    orderBy: search.orderBy || 'name',
    orderDirection: search.orderDirection || 'asc'
  })

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const applyFilters = () => {
    const searchParams: UsersListParams = {
      page: 1,
      limit: search.limit || 20,
      name: filters.name || undefined,
      email: filters.email || undefined,
      isActive: filters.isActive ? (filters.isActive === 'true') : undefined,
      orderBy: filters.orderBy as 'name' | 'email' | 'createdAt' | 'updatedAt',
      orderDirection: filters.orderDirection as 'asc' | 'desc'
    }

    navigate({
      to: '/users',
      search: searchParams,
      replace: true
    })

    onClose?.()
  }

  const clearFilters = () => {
    setFilters({
      name: '',
      email: '',
      isActive: '',
      orderBy: 'name',
      orderDirection: 'asc'
    })

    navigate({
      to: '/users',
      search: {
        page: 1,
        limit: search.limit || 20,
        orderBy: 'name',
        orderDirection: 'asc'
      },
      replace: true
    })

    onClose?.()
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-base flex items-center gap-2">
          <Filter className="h-4 w-4" />
          Filtros
        </CardTitle>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name-filter">Nome</Label>
            <Input
              id="name-filter"
              placeholder="Filtrar por nome..."
              value={filters.name}
              onChange={(e) => handleFilterChange('name', e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email-filter">E-mail</Label>
            <Input
              id="email-filter"
              placeholder="Filtrar por e-mail..."
              value={filters.email}
              onChange={(e) => handleFilterChange('email', e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="status-filter">Status</Label>
            <Select
              value={filters.isActive}
              onValueChange={(value) => handleFilterChange('isActive', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Todos os status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todos os status</SelectItem>
                <SelectItem value="true">Ativos</SelectItem>
                <SelectItem value="false">Inativos</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="orderBy-filter">Ordenar por</Label>
            <Select
              value={filters.orderBy}
              onValueChange={(value) => handleFilterChange('orderBy', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Nome</SelectItem>
                <SelectItem value="email">E-mail</SelectItem>
                <SelectItem value="createdAt">Data de criação</SelectItem>
                <SelectItem value="updatedAt">Última atualização</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="direction-filter">Direção</Label>
            <Select
              value={filters.orderDirection}
              onValueChange={(value) => handleFilterChange('orderDirection', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="asc">Crescente</SelectItem>
                <SelectItem value="desc">Decrescente</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-4">
          <Button onClick={applyFilters} className="flex-1">
            Aplicar filtros
          </Button>
          <Button onClick={clearFilters} variant="outline" className="flex-1">
            Limpar filtros
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}