import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useDeleteProduct } from '@/hooks/useProducts'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
import {
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  ChevronUp,
  ChevronDown,
  Loader2
} from 'lucide-react'
import { PRODUCT_TYPES, UNITS_OF_MEASURE } from '@/types/products'
import type { Product } from '@/types/products'

interface ProductsTableProps {
  data: Product[]
  pagination?: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  isLoading: boolean
  sortBy?: string
  sortDirection?: 'asc' | 'desc'
  onSort: (orderBy: string, direction: 'asc' | 'desc') => void
  onPageChange: (page: number) => void
}

export function ProductsTable({
  data,
  pagination,
  isLoading,
  sortBy,
  sortDirection,
  onSort,
  onPageChange
}: ProductsTableProps) {
  const navigate = useNavigate()
  const deleteProduct = useDeleteProduct()
  const [deleteDialog, setDeleteDialog] = useState<{ 
    isOpen: boolean
    product: Product | null
  }>({ isOpen: false, product: null })

  const handleSort = (column: string) => {
    if (sortBy === column) {
      onSort(column, sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      onSort(column, 'asc')
    }
  }

  const handleDelete = async (product: Product) => {
    try {
      await deleteProduct.mutateAsync({ 
        id: product.id, 
        hard: false // Soft delete
      })
      setDeleteDialog({ isOpen: false, product: null })
    } catch (error) {
      console.error('Error deleting product:', error)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(value)
  }

  const SortButton = ({ column, children }: { column: string, children: React.ReactNode }) => (
    <Button
      variant="ghost"
      onClick={() => handleSort(column)}
      className="h-auto p-0 font-semibold hover:bg-transparent"
    >
      {children}
      {sortBy === column && (
        sortDirection === 'asc' ? 
          <ChevronUp className="ml-1 h-4 w-4" /> : 
          <ChevronDown className="ml-1 h-4 w-4" />
      )}
    </Button>
  )

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Carregando produtos...</span>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-8">
        <h3 className="text-lg font-semibold mb-2">Nenhum produto encontrado</h3>
        <p className="text-muted-foreground mb-4">
          Não há produtos cadastrados com os filtros aplicados.
        </p>
        <Button onClick={() => navigate({ to: '/products/create' })}>
          Criar Primeiro Produto
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <SortButton column="name">Nome</SortButton>
              </TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Unidade</TableHead>
              <TableHead>Mínimos</TableHead>
              <TableHead>
                <SortButton column="createdAt">Criado em</SortButton>
              </TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{product.name}</div>
                    {product.description && (
                      <div className="text-sm text-muted-foreground truncate max-w-xs">
                        {product.description}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {PRODUCT_TYPES[product.type]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <span className="text-sm">
                    {UNITS_OF_MEASURE[product.unitOfMeasure]}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="text-sm space-y-1">
                    {product.minQuantity > 0 && (
                      <div>Qtd: {formatNumber(product.minQuantity)}</div>
                    )}
                    {product.minArea > 0 && (
                      <div>Área: {formatNumber(product.minArea)}m²</div>
                    )}
                    {product.minTime > 0 && (
                      <div>Tempo: {product.minTime}min</div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-sm text-muted-foreground">
                    {formatDate(product.createdAt)}
                  </span>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Ações</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => navigate({ 
                          to: '/products/$id', 
                          params: { id: product.id } 
                        })}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        Visualizar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => navigate({ 
                          to: '/products/$id/edit', 
                          params: { id: product.id } 
                        })}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setDeleteDialog({ 
                          isOpen: true, 
                          product 
                        })}
                        className="text-destructive"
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
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Página {pagination.page} de {pagination.totalPages} ({pagination.total} produtos)
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
            >
              Próxima
            </Button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog 
        open={deleteDialog.isOpen} 
        onOpenChange={(open) => setDeleteDialog({ isOpen: open, product: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o produto "{deleteDialog.product?.name}"?
              Esta ação pode ser desfeita posteriormente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteDialog.product && handleDelete(deleteDialog.product)}
              className="bg-destructive text-destructive-foreground"
              disabled={deleteProduct.isPending}
            >
              {deleteProduct.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}