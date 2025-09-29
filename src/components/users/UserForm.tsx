import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { User, UpdateUserRequest } from '@/types/users'

const userFormSchema = z.object({
  name: z.string()
    .min(2, 'Nome deve ter pelo menos 2 caracteres')
    .max(255, 'Nome deve ter no máximo 255 caracteres'),
  email: z.string()
    .email('E-mail inválido')
    .max(255, 'E-mail deve ter no máximo 255 caracteres')
})

type UserFormData = z.infer<typeof userFormSchema>

interface UserFormProps {
  user?: User | null
  onSubmit: (data: UpdateUserRequest) => Promise<void>
  isSubmitting?: boolean
  title?: string
  description?: string
}

export function UserForm({
  user,
  onSubmit,
  isSubmitting = false,
  title = 'Informações do usuário',
  description = 'Preencha os dados do usuário'
}: UserFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty }
  } = useForm<UserFormData>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: user?.name || '',
      email: user?.email || ''
    }
  })

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        email: user.email
      })
    }
  }, [user, reset])

  const onSubmitForm = async (data: UserFormData) => {
    const updateData: UpdateUserRequest = {}

    if (data.name !== user?.name) {
      updateData.name = data.name
    }

    if (data.email !== user?.email) {
      updateData.email = data.email
    }

    if (Object.keys(updateData).length === 0) {
      return
    }

    await onSubmit(updateData)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="name">
                Nome <span className="text-red-500">*</span>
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

          <div className="flex flex-col sm:flex-row gap-2 pt-4">
            <Button
              type="submit"
              disabled={isSubmitting || !isDirty}
              className="flex-1"
            >
              {isSubmitting ? 'Salvando...' : user ? 'Atualizar usuário' : 'Criar usuário'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}