import { createLazyFileRoute } from '@tanstack/react-router'
import { ClassGroupsContent } from '@/features/class-groups/content.js'

export const Route = createLazyFileRoute('/_authenticated/classgroups')({
  component: ClassGroupsContent,
})
