/** biome-ignore-all assist/source/useSortedKeys: order matters */
import { createFileRoute, redirect } from '@tanstack/react-router'
import { fetchPublicSettings } from '@/api/public-settings.js'
import { fetchMySession } from '@/api/session.js'
import { LoginContent } from '@/features/login/login-content.js'

export const Route = createFileRoute('/login')({
  validateSearch: (search) => {
    return {
      redirect: (search.redirect as string) || '/',
    }
  },
  beforeLoad: async ({ search }) => {
    const session = await fetchMySession()
    // Redirect if already authenticated
    if (session) {
      throw redirect({ to: search.redirect })
    }

    const settings = await fetchPublicSettings()

    if (!settings.isInitialSetupCompleted) {
      throw redirect({ to: '/welcome' })
    }
  },
  component: LoginContent,
})
