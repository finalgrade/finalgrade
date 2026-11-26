import { createLazyFileRoute } from '@tanstack/react-router'
import { UsersContent } from '@/features/users/content.js'

export const Route = createLazyFileRoute('/_authenticated/users')({
  component: UsersContent,
})
