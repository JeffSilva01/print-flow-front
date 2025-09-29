import { createFileRoute, redirect } from '@tanstack/react-router'
import { OrderFormPage } from '@/components/orders/OrderFormPage'

export const Route = createFileRoute('/orders/create')({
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
  component: OrderFormPage,
})