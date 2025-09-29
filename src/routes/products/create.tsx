import { createFileRoute, redirect } from '@tanstack/react-router'
import { ProductFormPage } from '@/components/products/ProductFormPage'

export const Route = createFileRoute('/products/create')({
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
  component: () => <ProductFormPage mode="create" />,
})