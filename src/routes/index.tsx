import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  beforeLoad: ({ context, location }) => {
    // Only redirect if we're actually at the root path
    if (location.pathname === '/') {
      // Wait for auth loading to complete
      if (context?.auth?.isLoading) {
        return
      }
      
      if (context?.auth?.isAuthenticated) {
        throw redirect({ to: '/dashboard' })
      } else {
        throw redirect({ to: '/login' })
      }
    }
  },
})