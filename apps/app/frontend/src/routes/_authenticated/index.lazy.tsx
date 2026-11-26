import { createLazyFileRoute } from '@tanstack/react-router'
import { DashboardContent } from '@/features/dashboard/dashboard-content.js'

export const Route = createLazyFileRoute('/_authenticated/')({
  component: DashboardContent,
})
