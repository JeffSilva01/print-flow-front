import { createFileRoute, redirect } from '@tanstack/react-router'
import { OrderDetailPage } from '@/components/orders/OrderDetailPage'

export const Route = createFileRoute('/orders/$id/')({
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
  component: OrderDetailPageRoute,
})

function OrderDetailPageRoute() {
  return <OrderDetailPage />
}