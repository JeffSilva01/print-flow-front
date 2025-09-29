import { createFileRoute, redirect } from '@tanstack/react-router'
import { UserDetailPage } from '@/components/users/UserDetailPage'

export const Route = createFileRoute('/users/$id/')({
  beforeLoad: ({ context }) => {
    if (context?.auth?.isLoading) {
      return
    }

    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' })
    }
  },
  component: UserDetailPage,
})