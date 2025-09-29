import { createFileRoute, redirect } from '@tanstack/react-router'
import { UserCreatePage } from '@/components/users/UserCreatePage'

export const Route = createFileRoute('/users/create')({
  beforeLoad: ({ context }) => {
    if (context?.auth?.isLoading) {
      return
    }

    if (!context?.auth?.isAuthenticated) {
      throw redirect({ to: '/login' })
    }
  },
  component: UserCreatePage,
})