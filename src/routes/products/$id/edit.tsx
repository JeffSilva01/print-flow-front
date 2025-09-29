import { createFileRoute, redirect, useParams } from '@tanstack/react-router'
import { ProductFormPage } from '@/components/products/ProductFormPage'

export const Route = createFileRoute('/products/$id/edit')({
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
  component: () => {
    const { id } = useParams({ from: '/products/$id/edit' })
    return <ProductFormPage mode="edit" productId={id} />
  },
})