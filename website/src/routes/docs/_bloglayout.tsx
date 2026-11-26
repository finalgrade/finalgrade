import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/docs/_bloglayout')({
  component: RouteComponent,
})

function RouteComponent() {
  return <Outlet />
}
