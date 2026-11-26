import { createFileRoute } from '@tanstack/react-router'
import { LandingContent } from '@/features/landing/content.js'

export const Route = createFileRoute('/')({
  component: LandingContent,
})
