import { useNavigate } from '@tanstack/react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle,
  DollarSign,
  TrendingUp,
  Users,
  Calendar,
  Eye
} from 'lucide-react'
import { useOrdersDashboard, useRecentOrders, usePendingOrders } from '@/hooks/useOrders'
import { ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/types/orders'

export function OrdersDashboardPage() {
  const navigate = useNavigate()

  const { data: dashboardData, isLoading: isDashboardLoading } = useOrdersDashboard()
  const { data: recentOrdersData, isLoading: isRecentLoading } = useRecentOrders(5)
  const { data: pendingOrdersData, isLoading: isPendingLoading } = usePendingOrders({ limit: 10 })

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR')
  }

  if (isDashboardLoading || isRecentLoading || isPendingLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  const dashboard = dashboardData?.data
  const recentOrders = recentOrdersData?.data || []
  const pendingOrders = pendingOrdersData?.data?.orders || []

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate({ to: '/orders' })}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard de Pedidos</h1>
            <p className="text-muted-foreground mt-1">Visão geral dos seus pedidos</p>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      {dashboard && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Pedidos</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboard.totalOrders}</div>
              <p className="text-xs text-muted-foreground">Todos os tempos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pedidos Pendentes</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboard.pendingOrders}</div>
              <p className="text-xs text-muted-foreground">Em andamento</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Concluídos este Mês</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dashboard.completedThisMonth}</div>
              <p className="text-xs text-muted-foreground">Este mês</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Receita</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(dashboard.revenue)}</div>
              <p className="text-xs text-muted-foreground">Total</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Orders */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Pedidos Recentes
            </CardTitle>
            <CardDescription>Últimos pedidos criados</CardDescription>
          </CardHeader>
          <CardContent>
            {recentOrders.length > 0 ? (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50"
                    onClick={() => navigate({ to: '/orders/$id', params: { id: order.id } })}
                  >
                    <div className="flex-1">
                      <div className="font-medium">{order.orderNumber}</div>
                      <div className="text-sm text-muted-foreground">{order.clientName}</div>
                      <div className="text-sm text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={ORDER_STATUS_COLORS[order.status]}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </Badge>
                      <div className="text-right">
                        <div className="font-medium">{formatCurrency(order.total)}</div>
                      </div>
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate({ to: '/orders' })}
                >
                  Ver Todos os Pedidos
                </Button>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Nenhum pedido recente
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Orders */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Pedidos Pendentes
            </CardTitle>
            <CardDescription>Pedidos que precisam de atenção</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingOrders.length > 0 ? (
              <div className="space-y-4">
                {pendingOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50"
                    onClick={() => navigate({ to: '/orders/$id', params: { id: order.id } })}
                  >
                    <div className="flex-1">
                      <div className="font-medium">{order.orderNumber}</div>
                      <div className="text-sm text-muted-foreground">{order.clientName}</div>
                      {order.deliveryDate && (
                        <div className="text-sm text-muted-foreground">
                          Entrega: {formatDate(order.deliveryDate)}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={ORDER_STATUS_COLORS[order.status]}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </Badge>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate({
                    to: '/orders',
                    search: { status: 'DRAFT' }
                  })}
                >
                  Ver Todos Pendentes
                </Button>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Nenhum pedido pendente
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Orders by Status */}
      {dashboard && dashboard.ordersByStatus && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Distribuição por Status
            </CardTitle>
            <CardDescription>Quantidade de pedidos por status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {Object.entries(dashboard.ordersByStatus).map(([status, count]) => (
                <div key={status} className="text-center">
                  <Badge className={`mb-2 ${ORDER_STATUS_COLORS[status as keyof typeof ORDER_STATUS_COLORS]}`}>
                    {ORDER_STATUS_LABELS[status as keyof typeof ORDER_STATUS_LABELS]}
                  </Badge>
                  <div className="text-2xl font-bold">{count}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Ações Rápidas</CardTitle>
          <CardDescription>Acesso rápido às funcionalidades principais</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => navigate({ to: '/orders/create' })}>
              <Package className="mr-2 h-4 w-4" />
              Novo Pedido
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate({
                to: '/orders',
                search: { status: 'DRAFT' }
              })}
            >
              <Clock className="mr-2 h-4 w-4" />
              Rascunhos
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate({
                to: '/orders',
                search: { status: 'CONFIRMED' }
              })}
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              Confirmados
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate({ to: '/orders' })}
            >
              <Users className="mr-2 h-4 w-4" />
              Todos os Pedidos
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}