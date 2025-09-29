import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { UserListPage } from '@/components/users/UserListPage'

const usersSearchSchema = z.object({
  page: z.number().int().min(1).optional().default(1),
  limit: z.number().int().min(1).max(100).optional().default(20),
  name: z.string().optional(),
  email: z.string().optional(),
  isActive: z.boolean().optional(),
  orderBy: z.enum(['name', 'email', 'createdAt', 'updatedAt']).optional().default('name'),
  orderDirection: z.enum(['asc', 'desc']).optional().default('asc')
})

export const Route = createFileRoute('/users/')({
  beforeLoad: ({ context }) => {
    if (context?.auth?.isLoading) {
      return
    }

    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' })
    }
  },
  validateSearch: usersSearchSchema,
  component: UserListPage,
})