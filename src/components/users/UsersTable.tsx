import { useState } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useDeleteUser, useActivateUser, useDeactivateUser } from '@/hooks/useUsers'
import { MoreHorizontal, Edit, Trash2, UserCheck, UserX } from 'lucide-react'
import { toast } from 'sonner'
import type { User } from '@/types/users'

interface UsersTableProps {
  users: User[]
  onEdit: (user: User) => void
  onViewDetails: (user: User) => void
}

export function UsersTable({ users, onEdit, onViewDetails }: UsersTableProps) {
  const [userToDelete, setUserToDelete] = useState<User | null>(null)

  const deleteUserMutation = useDeleteUser()
  const activateUserMutation = useActivateUser()
  const deactivateUserMutation = useDeactivateUser()

  const handleDelete = async () => {
    if (!userToDelete) return

    try {
      await deleteUserMutation.mutateAsync(userToDelete.id)
      toast.success('Usuário excluído com sucesso')
      setUserToDelete(null)
    } catch (error) {
      toast.error('Erro ao excluir usuário')
      console.error('Delete error:', error)
    }
  }

  const handleActivate = async (user: User) => {
    try {
      await activateUserMutation.mutateAsync(user.id)
      toast.success(`Usuário ${user.name} ativado com sucesso`)
    } catch (error) {
      toast.error('Erro ao ativar usuário')
      console.error('Activate error:', error)
    }
  }

  const handleDeactivate = async (user: User) => {
    try {
      await deactivateUserMutation.mutateAsync(user.id)
      toast.success(`Usuário ${user.name} desativado com sucesso`)
    } catch (error) {
      toast.error('Erro ao desativar usuário')
      console.error('Deactivate error:', error)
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

  if (!users.length) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Nenhum usuário encontrado.
      </div>
    )
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>E-mail</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Criado em</TableHead>
            <TableHead>Atualizado em</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id} className="cursor-pointer hover:bg-muted/50">
              <TableCell
                onClick={() => onViewDetails(user)}
                className="font-medium"
              >
                {user.name}
              </TableCell>
              <TableCell onClick={() => onViewDetails(user)}>
                {user.email}
              </TableCell>
              <TableCell onClick={() => onViewDetails(user)}>
                <Badge variant={user.isActive ? 'default' : 'secondary'}>
                  {user.isActive ? 'Ativo' : 'Inativo'}
                </Badge>
              </TableCell>
              <TableCell onClick={() => onViewDetails(user)}>
                {formatDate(user.createdAt)}
              </TableCell>
              <TableCell onClick={() => onViewDetails(user)}>
                {formatDate(user.updatedAt)}
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Abrir menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Ações</DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => onViewDetails(user)}>
                      Ver detalhes
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onEdit(user)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Editar
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {user.isActive ? (
                      <DropdownMenuItem
                        onClick={() => handleDeactivate(user)}
                        disabled={deactivateUserMutation.isPending}
                      >
                        <UserX className="mr-2 h-4 w-4" />
                        Desativar
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem
                        onClick={() => handleActivate(user)}
                        disabled={activateUserMutation.isPending}
                      >
                        <UserCheck className="mr-2 h-4 w-4" />
                        Ativar
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => setUserToDelete(user)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Excluir
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <AlertDialog open={!!userToDelete} onOpenChange={() => setUserToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza de que deseja excluir o usuário "{userToDelete?.name}"?
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteUserMutation.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteUserMutation.isPending ? 'Excluindo...' : 'Excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}