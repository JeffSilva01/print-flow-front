import { createFileRoute, redirect } from '@tanstack/react-router'
import { OrdersDashboardPage } from '@/components/orders/OrdersDashboardPage'

export const Route = createFileRoute('/orders/dashboard')({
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
  component: OrdersDashboardPage,
})