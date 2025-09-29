import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useCreateUser } from '@/hooks/useUsers'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, UserPlus, Info } from 'lucide-react'
import { toast } from 'sonner'
import type { CreateUserRequest } from '@/types/users'

const createUserSchema = z.object({
  name: z.string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(255, 'Nome deve ter no máximo 255 caracteres'),
  email: z.string()
    .email('E-mail inválido')
    .max(255, 'E-mail deve ter no máximo 255 caracteres'),
  password: z.string()
    .min(8, 'Senha deve ter pelo menos 8 caracteres')
    .max(100, 'Senha deve ter no máximo 100 caracteres')
    .regex(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Senha deve conter ao menos uma letra minúscula, uma maiúscula e um número')
})

type CreateUserFormData = z.infer<typeof createUserSchema>

const DEFAULT_PASSWORD = 'TempPass123!'

export function UserCreatePage() {
  const navigate = useNavigate()
  const createUserMutation = useCreateUser()
  const [useDefaultPassword, setUseDefaultPassword] = useState(true)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: '',
      email: '',
      password: DEFAULT_PASSWORD
    }
  })

  const password = watch('password')

  const handleUseDefaultPassword = (checked: boolean) => {
    setUseDefaultPassword(checked)
    if (checked) {
      setValue('password', DEFAULT_PASSWORD)
    } else {
      setValue('password', '')
    }
  }

  const onSubmit = async (data: CreateUserFormData) => {
    try {
      const createData: CreateUserRequest = {
        name: data.name,
        email: data.email,
        password: data.password
      }

      await createUserMutation.mutateAsync(createData)
      toast.success('Usuário criado com sucesso!')

      if (useDefaultPassword) {
        toast.info('O usuário deve alterar a senha no primeiro login')
      }

      navigate({ to: '/users/' })
    } catch (error: unknown) {
      const errorMessage = error instanceof Error && 'response' in error
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
        : 'Erro ao criar usuário'
      toast.error(errorMessage || 'Erro ao criar usuário')
    }
  }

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
            <UserPlus className="h-8 w-8" />
            Novo usuário
          </h1>
          <p className="text-muted-foreground">
            Criar um novo usuário no sistema
          </p>
        </div>
      </div>

      <div className="max-w-2xl space-y-6">
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            O usuário receberá uma senha temporária e será solicitado a alterá-la no primeiro login.
          </AlertDescription>
        </Alert>

        <Card>
          <CardHeader>
            <CardTitle>Informações do usuário</CardTitle>
            <CardDescription>
              Preencha os dados básicos do novo usuário
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Nome completo <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    {...register('name')}
                    placeholder="Digite o nome completo"
                    disabled={isSubmitting}
                  />
                  {errors.name && (
                    <p className="text-sm text-red-500">{errors.name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">
                    E-mail <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    {...register('email')}
                    placeholder="Digite o e-mail"
                    disabled={isSubmitting}
                  />
                  {errors.email && (
                    <p className="text-sm text-red-500">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="useDefaultPassword"
                    checked={useDefaultPassword}
                    onChange={(e) => handleUseDefaultPassword(e.target.checked)}
                    className="rounded"
                  />
                  <Label htmlFor="useDefaultPassword" className="text-sm">
                    Usar senha padrão temporária ({DEFAULT_PASSWORD})
                  </Label>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">
                    {useDefaultPassword ? 'Senha temporária' : 'Senha'} <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    {...register('password')}
                    placeholder="Digite a senha"
                    disabled={isSubmitting || useDefaultPassword}
                    className={useDefaultPassword ? 'bg-muted' : ''}
                  />
                  {errors.password && (
                    <p className="text-sm text-red-500">{errors.password.message}</p>
                  )}
                  {useDefaultPassword && (
                    <p className="text-sm text-muted-foreground">
                      O usuário deverá alterar esta senha no primeiro login
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-4">
                <Button
                  type="submit"
                  disabled={isSubmitting || createUserMutation.isPending}
                  className="flex-1"
                >
                  {isSubmitting || createUserMutation.isPending ? 'Criando...' : 'Criar usuário'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate({ to: '/users/' })}
                  disabled={isSubmitting}
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}