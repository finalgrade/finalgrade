import { createLazyFileRoute } from '@tanstack/react-router'
import { CourseContent } from '@/features/assessments/content.js'

export const Route = createLazyFileRoute('/_authenticated/courses/course')({
  component: CourseContent,
})
