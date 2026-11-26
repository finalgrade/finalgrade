import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import { ServerConnectionGuard } from '@/provider/server-connection-guard.js'

export type RouterContext = {}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <div className="h-screen min-h-0 overflow-hidden">
      <ServerConnectionGuard>
        <Outlet />
        {/* <TanStackRouterDevtools /> */}
      </ServerConnectionGuard>
    </div>
  ),
})
