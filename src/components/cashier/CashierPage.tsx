import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Search,
  CreditCard,
  Clock,
  User,
  DollarSign,
  FileText,
  Package,
  Calculator,
  TrendingUp,
  BarChart3,
  AlertTriangle
} from 'lucide-react'
import { useDraftOrders, useSearchDraftOrders } from '@/hooks/useCashier'
import { PaymentModal } from './PaymentModal'
import { CashRegisterProvider, useCashRegister } from '@/contexts/CashRegisterContext'
import {
  CashRegisterControl,
  CashSummary,
  CashMovements,
  FinancialReports
} from '@/components/financial'
import type { OrderWithPayment } from '@/types/cashier'

function CashierPageContent() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedOrder, setSelectedOrder] = useState<OrderWithPayment | null>(null)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const { isOpen, canMakeTransactions } = useCashRegister()

  // Get draft orders or search results
  const shouldSearch = searchQuery.trim().length > 0
  const { data: ordersData, isLoading: isLoadingOrders } = useDraftOrders({
    page: 1,
    limit: 20
  })
  const { data: searchData, isLoading: isSearching } = useSearchDraftOrders(searchQuery, {
    page: 1,
    limit: 20
  })

  const isLoading = shouldSearch ? isSearching : isLoadingOrders
  const orders = shouldSearch ? (searchData?.data?.orders || []) : (ordersData?.data?.orders || [])
  const pagination = shouldSearch ? searchData?.data?.pagination : ordersData?.data?.pagination

  const handleProcessPayment = (order: OrderWithPayment) => {
    if (!canMakeTransactions) {
      return
    }
    setSelectedOrder(order)
    setIsPaymentModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsPaymentModalOpen(false)
    setSelectedOrder(null)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('pt-BR')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Sistema Financeiro</h1>
        <p className="text-muted-foreground mt-1">
          Controle completo do caixa, movimentações e relatórios
        </p>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="dashboard" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="dashboard" className="flex items-center gap-2">
            <Calculator className="h-4 w-4" />
            Dashboard
          </TabsTrigger>
          <TabsTrigger value="payments" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Pagamentos
          </TabsTrigger>
          <TabsTrigger value="movements" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Movimentações
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Relatórios
          </TabsTrigger>
        </TabsList>

        {/* Dashboard Tab */}
        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cash Register Control - Full width on mobile, 2/3 on desktop */}
            <div className="lg:col-span-2">
              <CashRegisterControl />
            </div>

            {/* Quick Stats - 1/3 on desktop */}
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm">Status do Sistema</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Caixa:</span>
                    <Badge variant={isOpen ? "default" : "outline"} className={isOpen ? "bg-green-100 text-green-800" : ""}>
                      {isOpen ? "Aberto" : "Fechado"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Transações:</span>
                    <Badge variant={canMakeTransactions ? "default" : "destructive"}>
                      {canMakeTransactions ? "Habilitadas" : "Bloqueadas"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Aguardando Pagamento:</span>
                    <span className="font-medium">{pagination?.total || 0}</span>
                  </div>
                </CardContent>
              </Card>

              {!isOpen && (
                <Card>
                  <CardContent className="p-4">
                    <div className="text-center text-muted-foreground">
                      <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                      <p className="text-sm font-medium">Atenção</p>
                      <p className="text-xs">Abra o caixa para processar pagamentos</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Cash Summary - Only show when cash register is open */}
          {isOpen && (
            <CashSummary />
          )}
        </TabsContent>

        {/* Payments Tab */}
        <TabsContent value="payments" className="space-y-6">
          {!canMakeTransactions && (
            <Card>
              <CardContent className="p-6">
                <div className="text-center text-muted-foreground">
                  <AlertTriangle className="h-12 w-12 mx-auto mb-2 text-yellow-500" />
                  <p className="font-medium">Caixa Fechado</p>
                  <p className="text-sm">Abra o caixa para processar pagamentos</p>
                </div>
              </CardContent>
            </Card>
          )}

          {canMakeTransactions && (
            <div className="space-y-6">
              {/* Search */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="h-5 w-5" />
                    Buscar Pedidos
                  </CardTitle>
                  <CardDescription>
                    Busque por nome do cliente ou número do pedido
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative max-w-md">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Digite o nome do cliente ou número do pedido..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Package className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Aguardando Pagamento</p>
                        <p className="text-2xl font-bold">
                          {pagination?.total || 0}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <DollarSign className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Valor Total</p>
                        <p className="text-2xl font-bold">
                          {formatCurrency(
                            orders.reduce((sum, order) => sum + Number(order.total), 0)
                          )}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <Clock className="h-6 w-6 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Pedidos Prontos para Pagamento</p>
                        <p className="text-2xl font-bold">
                          {orders.filter(order => order.status === 'DRAFT').length}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Orders List */}
              <Card>
                <CardHeader>
                  <CardTitle>Pedidos Aguardando Pagamento</CardTitle>
                  <CardDescription>
                    Pedidos prontos para receber o pagamento e serem confirmados
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-48" />
                            <Skeleton className="h-3 w-32" />
                          </div>
                          <Skeleton className="h-10 w-32" />
                        </div>
                      ))}
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-medium mb-2">Nenhum pedido aguardando pagamento</h3>
                      <p className="text-muted-foreground">
                        {searchQuery
                          ? 'Nenhum pedido encontrado com este termo de busca'
                          : 'Não há pedidos aguardando pagamento no momento'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {orders.map((order) => (
                        <div
                          key={order.id}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold">{order.orderNumber}</h3>
                              <Badge variant="outline">AGUARDANDO PAGAMENTO</Badge>
                              {order.deliveryDate && (
                                <span className="text-xs text-muted-foreground">
                                  Entrega: {formatDate(order.deliveryDate)}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {order.clientName}
                              </div>
                              {order.clientPhone && (
                                <span>{order.clientPhone}</span>
                              )}
                              <div className="flex items-center gap-1">
                                <FileText className="h-3 w-3" />
                                {formatDate(order.orderDate)}
                              </div>
                            </div>

                            {order.items && order.items.length > 0 && (
                              <div className="mt-2 text-xs text-muted-foreground">
                                {order.items.length} item(s) - {order.items.map(item => item.productName).join(', ')}
                              </div>
                            )}
                          </div>

                          <div className="text-right flex items-center gap-4">
                            <div>
                              <div className="text-lg font-bold">
                                {formatCurrency(Number(order.total))}
                              </div>
                              {order.discountAmount > 0 && (
                                <div className="text-xs text-muted-foreground">
                                  Desc: {formatCurrency(Number(order.discountAmount))}
                                </div>
                              )}
                            </div>

                            <Button
                              onClick={() => handleProcessPayment(order)}
                              className="flex items-center gap-2"
                            >
                              <CreditCard className="h-4 w-4" />
                              Processar Pagamento
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        {/* Movements Tab */}
        <TabsContent value="movements" className="space-y-6">
          <CashMovements />
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-6">
          <FinancialReports />
        </TabsContent>
      </Tabs>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={handleCloseModal}
        order={selectedOrder}
      />
    </div>
  )
}

export function CashierPage() {
  return (
    <CashRegisterProvider>
      <CashierPageContent />
    </CashRegisterProvider>
  )
}