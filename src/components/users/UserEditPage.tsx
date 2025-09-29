import { useNavigate, useParams } from '@tanstack/react-router'
import { useUser, useUpdateUser } from '@/hooks/useUsers'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { UserForm } from './UserForm'
import { ArrowLeft, User } from 'lucide-react'
import { toast } from 'sonner'
import type { UpdateUserRequest } from '@/types/users'

export function UserEditPage() {
  const navigate = useNavigate()
  const { id } = useParams({ from: '/users/$id/edit' })
  const { data: userData, isLoading, error } = useUser(id)
  const updateUserMutation = useUpdateUser()

  const handleSubmit = async (data: UpdateUserRequest) => {
    try {
      await updateUserMutation.mutateAsync({ id, data })
      toast.success('Usuário atualizado com sucesso!')
      navigate({ to: '/users/$id/', params: { id } })
    } catch (error: unknown) {
      const errorMessage = error instanceof Error && 'response' in error
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Erro ao atualizar usuário'
      toast.error(errorMessage || 'Erro ao atualizar usuário')
      throw error
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto py-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              <p className="mt-2 text-sm text-muted-foreground">Carregando usuário...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !userData) {
    return (
      <div className="container mx-auto py-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-red-500">
              Erro ao carregar usuário: {error?.message || 'Usuário não encontrado'}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const user = userData.data

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate({ to: '/users/$id/', params: { id } })}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <User className="h-8 w-8" />
            Editar usuário
          </h1>
          <p className="text-muted-foreground">
            Editando informações de {user.name}
          </p>
        </div>
      </div>

      <div className="max-w-2xl">
        <UserForm
          user={user}
          onSubmit={handleSubmit}
          isSubmitting={updateUserMutation.isPending}
          title="Editar informações"
          description="Atualize os dados do usuário"
        />
      </div>
    </div>
  )
}