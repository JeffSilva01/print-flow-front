import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { ProductListPage } from '@/components/products/ProductListPage'

const productsSearchSchema = z.object({
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(100).optional().default(20),
  name: z.string().optional(),
  type: z.enum(['UNIT', 'SQUARE_METER', 'TIME', 'COMPOSITE']).optional(),
  isActive: z.boolean().optional(),
  includeDeleted: z.boolean().optional(),
  orderBy: z.enum(['name', 'createdAt', 'updatedAt']).optional().default('name'),
  orderDirection: z.enum(['asc', 'desc']).optional().default('asc')
})

export const Route = createFileRoute('/products/')({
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
  validateSearch: productsSearchSchema,
  component: ProductListPage,
})