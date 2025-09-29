import { useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff,
  Calendar,
  TrendingUp,
  TrendingDown 
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
import { formatCurrency, getPriceRangeLabel } from '@/lib/api/prices'
import { useDeletePrice } from '@/lib/hooks/usePrices'
import type { ProductPrice, ProductType } from '@/types/products'

interface ProductPricesTableProps {
  prices: ProductPrice[]
  productType: ProductType
  isLoading?: boolean
  onEdit?: (price: ProductPrice) => void
  onView?: (price: ProductPrice) => void
}

export function ProductPricesTable({
  prices,
  productType,
  isLoading = false,
  onEdit,
  onView,
}: ProductPricesTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [priceToDelete, setPriceToDelete] = useState<ProductPrice | null>(null)
  const [deleteHard, setDeleteHard] = useState(false)
  
  const deletePriceMutation = useDeletePrice(prices[0]?.productId || '')

  const handleDeleteClick = (price: ProductPrice, hard: boolean = false) => {
    setPriceToDelete(price)
    setDeleteHard(hard)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!priceToDelete) return
    
    await deletePriceMutation.mutateAsync({
      priceId: priceToDelete.id,
      hard: deleteHard,
    })
    
    setDeleteDialogOpen(false)
    setPriceToDelete(null)
  }

  const isCurrentlyEffective = (price: ProductPrice) => {
    const now = new Date()
    const effectiveFrom = new Date(price.effectiveFrom)
    const effectiveUntil = price.effectiveUntil ? new Date(price.effectiveUntil) : null
    
    const isAfterStart = now >= effectiveFrom
    const isBeforeEnd = !effectiveUntil || now <= effectiveUntil
    
    return price.isActive && isAfterStart && isBeforeEnd
  }

  const isExpired = (price: ProductPrice) => {
    return price.effectiveUntil && new Date() > new Date(price.effectiveUntil)
  }

  const isFuture = (price: ProductPrice) => {
    return new Date() < new Date(price.effectiveFrom)
  }

  const getStatusBadge = (price: ProductPrice) => {
    if (!price.isActive) {
      return <Badge variant="secondary"><EyeOff className="w-3 h-3 mr-1" />Inativo</Badge>
    }
    
    if (isCurrentlyEffective(price)) {
      return <Badge variant="default"><TrendingUp className="w-3 h-3 mr-1" />Vigente</Badge>
    }
    
    if (isExpired(price)) {
      return <Badge variant="destructive"><Calendar className="w-3 h-3 mr-1" />Expirado</Badge>
    }
    
    if (isFuture(price)) {
      return <Badge variant="outline"><TrendingDown className="w-3 h-3 mr-1" />Futuro</Badge>
    }
    
    return <Badge variant="secondary">Indefinido</Badge>
  }

  const formatDateRange = (price: ProductPrice) => {
    const startDate = format(new Date(price.effectiveFrom), 'dd/MM/yy', { locale: ptBR })
    const endDate = price.effectiveUntil 
      ? format(new Date(price.effectiveUntil), 'dd/MM/yy', { locale: ptBR })
      : 'Indefinido'
    
    return `${startDate} - ${endDate}`
  }

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-12 bg-muted animate-pulse rounded" />
        ))}
      </div>
    )
  }

  if (prices.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">
          Nenhum preço configurado para este produto
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Adicione o primeiro preço para começar a usar este produto
        </p>
      </div>
    )
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Faixa</TableHead>
            <TableHead>Preço Unitário</TableHead>
            <TableHead>Período</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {prices.map((price) => (
            <TableRow key={price.id}>
              <TableCell>
                <div className="font-medium">
                  {getPriceRangeLabel(price, productType)}
                </div>
              </TableCell>
              
              <TableCell>
                <div className="font-mono font-semibold">
                  {formatCurrency(price.unitPrice)}
                </div>
              </TableCell>
              
              <TableCell>
                <div className="text-sm">
                  {formatDateRange(price)}
                </div>
              </TableCell>
              
              <TableCell>
                {getStatusBadge(price)}
              </TableCell>
              
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {onView && (
                      <>
                        <DropdownMenuItem onClick={() => onView(price)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Visualizar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}
                    
                    {onEdit && (
                      <DropdownMenuItem onClick={() => onEdit(price)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </DropdownMenuItem>
                    )}
                    
                    <DropdownMenuSeparator />
                    
                    <DropdownMenuItem
                      onClick={() => handleDeleteClick(price, false)}
                      className="text-orange-600"
                    >
                      <EyeOff className="mr-2 h-4 w-4" />
                      Desativar
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem
                      onClick={() => handleDeleteClick(price, true)}
                      className="text-red-600"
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

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteHard ? 'Excluir Preço' : 'Desativar Preço'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteHard ? (
                <>
                  Tem certeza que deseja <strong>excluir permanentemente</strong> este preço?
                  Esta ação não pode ser desfeita e pode afetar o histórico de pedidos.
                </>
              ) : (
                <>
                  Tem certeza que deseja <strong>desativar</strong> este preço?
                  Preços desativados não serão utilizados em novos cálculos, mas o histórico será preservado.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className={deleteHard ? 'bg-red-600 hover:bg-red-700' : 'bg-orange-600 hover:bg-orange-700'}
              disabled={deletePriceMutation.isPending}
            >
              {deletePriceMutation.isPending 
                ? 'Processando...' 
                : deleteHard ? 'Excluir' : 'Desativar'
              }
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}