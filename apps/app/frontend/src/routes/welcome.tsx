import { createFileRoute } from '@tanstack/react-router'
import { WelcomeContent } from '@/features/welcome/welcome-content.js'

export const Route = createFileRoute('/welcome')({
  component: WelcomeContent,
})
