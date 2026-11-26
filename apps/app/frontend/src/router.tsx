import { createRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen.js'

export const router = createRouter({
  context: {},
  routeTree,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
