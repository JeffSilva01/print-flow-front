import { createFileRoute, redirect } from '@tanstack/react-router'
import { OrderEditPage } from '@/components/orders/OrderEditPage'

export const Route = createFileRoute('/orders/$id/edit')({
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
  component: OrderEditPageRoute,
})

function OrderEditPageRoute() {
  return <OrderEditPage />
}