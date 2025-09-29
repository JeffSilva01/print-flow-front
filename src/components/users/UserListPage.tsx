import { useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useUsers } from '@/hooks/useUsers'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { UsersTable } from './UsersTable'
import { UsersFilters } from './UsersFilters'
import { Plus, Search, Filter, Users } from 'lucide-react'
import type { UsersListParams, User } from '@/types/users'

export function UserListPage() {
  const navigate = useNavigate()
  const search = useSearch({ from: '/users/' })
  const [showFilters, setShowFilters] = useState(false)

  const queryParams: UsersListParams = {
    page: search.page,
    limit: search.limit,
    name: search.name,
    email: search.email,
    isActive: search.isActive,
    orderBy: search.orderBy,
    orderDirection: search.orderDirection
  }

  const { data: usersData, isLoading, error } = useUsers(queryParams)

  const handleSearch = (searchTerm: string) => {
    navigate({
      to: '/users',
      search: {
        ...search,
        name: searchTerm || undefined,
        page: 1
      },
      replace: true
    })
  }

  const handlePageChange = (page: number) => {
    navigate({
      to: '/users',
      search: { ...search, page },
      replace: true
    })
  }

  const handleLimitChange = (limit: number) => {
    navigate({
      to: '/users',
      search: { ...search, limit, page: 1 },
      replace: true
    })
  }

  const handleEdit = (user: User) => {
    navigate({ to: '/users/$id/edit', params: { id: user.id } })
  }

  const handleViewDetails = (user: User) => {
    navigate({ to: '/users/$id/', params: { id: user.id } })
  }

  if (error) {
    return (
      <div className="container mx-auto py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-red-500">
              Erro ao carregar usuários: {error.message}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const totalPages = usersData ? Math.ceil(usersData.total / (queryParams.limit || 20)) : 0
  const currentPage = queryParams.page || 1

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Users className="h-8 w-8" />
            Usuários
          </h1>
          <p className="text-muted-foreground">
            Gerencie os usuários do sistema
          </p>
        </div>
        <Button onClick={() => navigate({ to: '/users/create' })}>
          <Plus className="mr-2 h-4 w-4" />
          Novo usuário
        </Button>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome..."
            value={search.name || ''}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="mr-2 h-4 w-4" />
            {showFilters ? 'Ocultar filtros' : 'Filtros'}
          </Button>
        </div>
      </div>

      {showFilters && (
        <UsersFilters onClose={() => setShowFilters(false)} />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Lista de usuários</CardTitle>
          <CardDescription>
            {usersData
              ? `${usersData.total} usuário${usersData.total !== 1 ? 's' : ''} encontrado${usersData.total !== 1 ? 's' : ''}`
              : 'Carregando...'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <p className="mt-2 text-sm text-muted-foreground">Carregando usuários...</p>
            </div>
          ) : (
            <UsersTable
              users={usersData?.data || []}
              onEdit={handleEdit}
              onViewDetails={handleViewDetails}
            />
          )}

          {usersData && usersData.data.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  Mostrar
                </span>
                <Select
                  value={String(queryParams.limit || 20)}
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
                <span className="text-sm text-muted-foreground">
                  por página
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                >
                  Anterior
                </Button>
                <span className="text-sm text-muted-foreground">
                  Página {currentPage} de {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                >
                  Próxima
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}