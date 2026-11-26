import { createLazyFileRoute } from '@tanstack/react-router'
import { CurriculumContent } from '@/features/curriculum/content.js'

export const Route = createLazyFileRoute('/_authenticated/curriculum')({
  component: CurriculumContent,
})
