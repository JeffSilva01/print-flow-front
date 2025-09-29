import { createFileRoute, redirect } from '@tanstack/react-router'
import { ProductDetailPage } from '@/components/products/ProductDetailPage'

export const Route = createFileRoute('/products/$id/')({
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
  component: ProductDetailPage,
})