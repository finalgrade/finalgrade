import {
  createFileRoute,
  isRedirect,
  Outlet,
  redirect,
} from '@tanstack/react-router'
import { fetchMySession } from '@/api/session.js'
import { IS_DEV } from '@/constants/is-dev.js'
import { DialogRegister } from '@/layouts/dialog-register.jsx'
import { MainLayout } from '@/layouts/main/index.js'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ location }) => {
    try {
      const session = await fetchMySession()
      if (session === null) {
        console.warn('No session found - redirecting to login')
        throw redirect({
          search: { redirect: location.href },
          to: '/login',
        })
      }
    } catch (error) {
      // Re-throw redirects (they're intentional, not errors)
      if (isRedirect(error)) {
        throw error
      }

      if (IS_DEV) {
        return
      }

      // Auth check failed (network error, etc.) - redirect to login
      throw redirect({
        search: { redirect: location.href },
        to: '/login',
      })
    }
  },
  component: () => (
    <>
      <MainLayout.Root>
        <MainLayout.Content>
          <Outlet />
        </MainLayout.Content>
        <MainLayout.Aside />
      </MainLayout.Root>
      <DialogRegister />
    </>
  ),
})
