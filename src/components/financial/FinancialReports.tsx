import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  FileText,
  Download,
  Calendar,
  Filter,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react'
import { useCashClosings, useDifferencesReport } from '@/hooks/useFinancial'
import type { CashClosingFilters } from '@/types/financial'

export function FinancialReports() {
  const [filters, setFilters] = useState<CashClosingFilters>({
    dateFrom: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // Last 7 days
    dateTo: new Date().toISOString().split('T')[0] // Today
  })

  const {
    data: closingsData,
    isLoading: isLoadingClosings,
    refetch: refetchClosings
  } = useCashClosings(filters)

  const {
    data: differencesData,
    isLoading: isLoadingDifferences,
    refetch: refetchDifferences
  } = useDifferencesReport(filters)

  const closings = closingsData?.data || []
  const differences = differencesData?.data || []

  const handleFilterChange = (key: keyof CashClosingFilters, value: string | boolean | undefined) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const applyFilters = () => {
    refetchClosings()
    refetchDifferences()
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const formatDateTime = (date: string) => {
    return new Date(date).toLocaleString('pt-BR')
  }

  const getDifferenceStatus = (difference: number) => {
    if (difference === 0) {
      return {
        icon: CheckCircle,
        color: 'text-green-600',
        bgColor: 'bg-green-100',
        label: 'Sem diferença'
      }
    } else if (difference > 0) {
      return {
        icon: AlertTriangle,
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-100',
        label: 'Sobra'
      }
    } else {
      return {
        icon: XCircle,
        color: 'text-red-600',
        bgColor: 'bg-red-100',
        label: 'Falta'
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filtros
          </CardTitle>
          <CardDescription>
            Configure os filtros para visualizar os relatórios
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="dateFrom">Data Inicial</Label>
              <Input
                id="dateFrom"
                type="date"
                value={filters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="dateTo">Data Final</Label>
              <Input
                id="dateTo"
                type="date"
                value={filters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
              />
            </div>
            <div>
              <Label>Diferenças</Label>
              <Select
                value={filters.hasObservations === undefined ? 'all' : filters.hasObservations ? 'with' : 'without'}
                onValueChange={(value) =>
                  handleFilterChange('hasObservations',
                    value === 'all' ? undefined : value === 'with'
                  )
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="with">Com observações</SelectItem>
                  <SelectItem value="without">Sem observações</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={applyFilters} className="w-full">
                Aplicar Filtros
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total de Fechamentos</p>
                <p className="text-2xl font-bold">{closings.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Sem Diferenças</p>
                <p className="text-2xl font-bold">
                  {closings.filter(c => c.difference === 0).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Com Sobras</p>
                <p className="text-2xl font-bold">
                  {closings.filter(c => c.difference > 0).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-100 rounded-lg">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Com Faltas</p>
                <p className="text-2xl font-bold">
                  {closings.filter(c => c.difference < 0).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cash Closings Report */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Fechamentos de Caixa
              </CardTitle>
              <CardDescription>
                Histórico de fechamentos com diferenças
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoadingClosings ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                </div>
              ))}
            </div>
          ) : closings.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              <Calendar className="h-12 w-12 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Nenhum fechamento encontrado</h3>
              <p>
                Não há fechamentos no período selecionado
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {closings.map((closing) => {
                const status = getDifferenceStatus(closing.difference)
                const StatusIcon = status.icon

                return (
                  <div
                    key={closing.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`p-2 rounded-lg ${status.bgColor}`}>
                        <StatusIcon className={`h-4 w-4 ${status.color}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <Badge variant="outline" className={status.bgColor}>
                            {status.label}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {formatDateTime(closing.datetime)}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Esperado: </span>
                            <span className="font-medium">
                              {formatCurrency(closing.calculatedAmount)}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Contado: </span>
                            <span className="font-medium">
                              {formatCurrency(closing.countedAmount)}
                            </span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Diferença: </span>
                            <span className={`font-medium ${closing.difference >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {closing.difference >= 0 ? '+' : ''}
                              {formatCurrency(closing.difference)}
                            </span>
                          </div>
                        </div>
                        {closing.observations && (
                          <div className="mt-2 text-sm text-muted-foreground">
                            <strong>Observações:</strong> {closing.observations}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Differences Report with Operator Names */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Relatório de Diferenças
              </CardTitle>
              <CardDescription>
                Diferenças por operador com justificativas
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoadingDifferences ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : differences.filter(d => d.difference !== 0).length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
              <h3 className="text-lg font-medium mb-2">Nenhuma diferença encontrada</h3>
              <p>
                Todos os fechamentos estão corretos no período selecionado
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {differences
                .filter(diff => diff.difference !== 0)
                .map((difference) => {
                  const status = getDifferenceStatus(difference.difference)
                  const StatusIcon = status.icon

                  return (
                    <div
                      key={difference.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center gap-4 flex-1">
                        <div className={`p-2 rounded-lg ${status.bgColor}`}>
                          <StatusIcon className={`h-4 w-4 ${status.color}`} />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="font-medium">{difference.operatorName}</span>
                            <Badge variant="outline" className={status.bgColor}>
                              {status.label}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {formatDateTime(difference.datetime)}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-muted-foreground">Diferença: </span>
                              <span className={`font-medium ${difference.difference >= 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                                {difference.difference >= 0 ? '+' : ''}
                                {formatCurrency(difference.difference)}
                              </span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Valor Contado: </span>
                              <span className="font-medium">
                                {formatCurrency(difference.countedAmount)}
                              </span>
                            </div>
                          </div>
                          {difference.observations && (
                            <div className="mt-2 text-sm">
                              <strong>Justificativa:</strong> {difference.observations}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}