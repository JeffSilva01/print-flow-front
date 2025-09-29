import { createFileRoute, redirect } from '@tanstack/react-router'
import { UserEditPage } from '@/components/users/UserEditPage'

export const Route = createFileRoute('/users/$id/edit')({
  beforeLoad: ({ context }) => {
    if (context?.auth?.isLoading) {
      return
    }

    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' })
    }
  },
  component: UserEditPage,
})