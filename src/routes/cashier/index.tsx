import { createFileRoute, redirect } from '@tanstack/react-router'
import { CashierPage } from '@/components/cashier/CashierPage'

export const Route = createFileRoute('/cashier/')({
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
  component: CashierPageRoute,
})

function CashierPageRoute() {
  return <CashierPage />
}