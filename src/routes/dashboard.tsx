import { createFileRoute, redirect } from '@tanstack/react-router'
import { DashboardContent } from '@/components/DashboardLayout'

export const Route = createFileRoute('/dashboard')({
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
  component: DashboardPage,
})

function DashboardPage() {
  return <DashboardContent />
}