import { createLazyFileRoute } from '@tanstack/react-router'
import { TeachersContent } from '@/features/teachers/content.js'

export const Route = createLazyFileRoute('/_authenticated/teachers')({
  component: TeachersContent,
})
