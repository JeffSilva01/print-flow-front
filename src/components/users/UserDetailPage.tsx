import { useState } from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useUser, useChangePassword } from '@/hooks/useUsers'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { ArrowLeft, Edit, Key, User } from 'lucide-react'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import type { ChangePasswordRequest } from '@/types/users'

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Senha atual é obrigatória'),
  newPassword: z.string().min(8, 'Nova senha deve ter pelo menos 8 caracteres'),
  confirmPassword: z.string().min(1, 'Confirmação de senha é obrigatória')
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Senhas não coincidem',
  path: ['confirmPassword']
})

type ChangePasswordFormData = z.infer<typeof changePasswordSchema>

export function UserDetailPage() {
  const navigate = useNavigate()
  const { id } = useParams({ from: '/users/$id/' })
  const { data: userData, isLoading, error } = useUser(id)
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false)

  const changePasswordMutation = useChangePassword()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema)
  })

  const onSubmitPasswordChange = async (data: ChangePasswordFormData) => {
    try {
      const passwordData: ChangePasswordRequest = {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      }

      await changePasswordMutation.mutateAsync({ id, data: passwordData })
      toast.success('Senha alterada com sucesso!')
      setIsPasswordDialogOpen(false)
      reset()
    } catch (error: unknown) {
      const errorMessage = error instanceof Error && 'response' in error
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Erro ao alterar senha'
      toast.error(errorMessage || 'Erro ao alterar senha')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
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
          onClick={() => navigate({ to: '/users/' })}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <User className="h-8 w-8" />
            {user.name}
          </h1>
          <p className="text-muted-foreground">
            Detalhes do usuário
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Informações do usuário</CardTitle>
            <CardDescription>
              Dados básicos do usuário
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Nome</Label>
                <p className="text-sm font-medium">{user.name}</p>
              </div>

              <div className="space-y-2">
                <Label>E-mail</Label>
                <p className="text-sm font-medium">{user.email}</p>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <div>
                  <Badge variant={user.isActive ? 'default' : 'secondary'}>
                    {user.isActive ? 'Ativo' : 'Inativo'}
                  </Badge>
                </div>
              </div>

              <div className="space-y-2">
                <Label>ID</Label>
                <p className="text-sm font-mono text-muted-foreground">{user.id}</p>
              </div>
            </div>

            <hr className="my-4" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Criado em</Label>
                <p className="text-sm text-muted-foreground">{formatDate(user.createdAt)}</p>
              </div>

              <div className="space-y-2">
                <Label>Última atualização</Label>
                <p className="text-sm text-muted-foreground">{formatDate(user.updatedAt)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-4">
              <Button
                onClick={() => navigate({ to: '/users/$id/edit', params: { id: user.id } })}
              >
                <Edit className="mr-2 h-4 w-4" />
                Editar usuário
              </Button>

              <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Key className="mr-2 h-4 w-4" />
                    Alterar senha
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <form onSubmit={handleSubmit(onSubmitPasswordChange)}>
                    <DialogHeader>
                      <DialogTitle>Alterar senha</DialogTitle>
                      <DialogDescription>
                        Digite a senha atual e a nova senha para {user.name}.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">Senha atual</Label>
                        <Input
                          id="currentPassword"
                          type="password"
                          {...register('currentPassword')}
                          placeholder="Digite a senha atual"
                        />
                        {errors.currentPassword && (
                          <p className="text-sm text-red-500">{errors.currentPassword.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="newPassword">Nova senha</Label>
                        <Input
                          id="newPassword"
                          type="password"
                          {...register('newPassword')}
                          placeholder="Digite a nova senha"
                        />
                        {errors.newPassword && (
                          <p className="text-sm text-red-500">{errors.newPassword.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirmar nova senha</Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          {...register('confirmPassword')}
                          placeholder="Confirme a nova senha"
                        />
                        {errors.confirmPassword && (
                          <p className="text-sm text-red-500">{errors.confirmPassword.message}</p>
                        )}
                      </div>
                    </div>
                    <DialogFooter>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setIsPasswordDialogOpen(false)
                          reset()
                        }}
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting || changePasswordMutation.isPending}
                      >
                        {isSubmitting || changePasswordMutation.isPending
                          ? 'Alterando...'
                          : 'Alterar senha'
                        }
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ações rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => navigate({ to: '/users/$id/edit', params: { id: user.id } })}
              >
                <Edit className="mr-2 h-4 w-4" />
                Editar informações
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setIsPasswordDialogOpen(true)}
              >
                <Key className="mr-2 h-4 w-4" />
                Alterar senha
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}