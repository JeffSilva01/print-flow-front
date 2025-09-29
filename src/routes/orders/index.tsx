import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { OrderListPage } from '@/components/orders/OrderListPage'

const ordersSearchSchema = z.object({
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(100).optional().default(20),
  status: z.enum(['DRAFT', 'CONFIRMED', 'IN_PRODUCTION', 'READY', 'DELIVERED', 'CANCELLED']).optional(),
  clientName: z.string().optional(),
  userId: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  isActive: z.boolean().optional(),
  withDeleted: z.boolean().optional(),
  orderBy: z.enum(['orderNumber', 'clientName', 'status', 'total', 'deliveryDate', 'createdAt', 'updatedAt', 'orderDate']).optional().default('orderDate'),
  orderDirection: z.enum(['asc', 'desc']).optional().default('desc')
})

export const Route = createFileRoute('/orders/')({
  beforeLoad: ({ context }) => {
    // Wait for auth loading to complete
    if (context?.auth?.isLoading) {
      return
    }

    // Redirect to login if not authenticated
    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' })
    }
  },
  validateSearch: ordersSearchSchema,
  component: OrderListPage,
})