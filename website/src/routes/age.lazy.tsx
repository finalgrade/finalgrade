import { createLazyFileRoute } from '@tanstack/react-router'
import { AgeContent } from '@/features/age/content.jsx'

export const Route = createLazyFileRoute('/age')({
  component: AgeContent,
})
