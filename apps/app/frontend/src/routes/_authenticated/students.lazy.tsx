import { createLazyFileRoute } from '@tanstack/react-router'
import { StudentsContent } from '@/features/students/content.js'

export const Route = createLazyFileRoute('/_authenticated/students')({
  component: StudentsContent,
})
