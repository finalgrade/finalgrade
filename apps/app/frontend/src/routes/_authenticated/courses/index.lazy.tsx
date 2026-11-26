import { createLazyFileRoute } from '@tanstack/react-router'
import { CourseListContent } from '@/features/course/content.js'

export const Route = createLazyFileRoute('/_authenticated/courses/')({
  component: CourseListContent,
})
