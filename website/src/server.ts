import handler, { createServerEntry } from '@tanstack/react-start/server-entry'
import { Hono } from 'hono'
import { FastResponse } from 'srvx'

globalThis.Response = FastResponse

const app = new Hono()

// eigene API
app.get('/api2/test', (c) => {
  return c.json({
    ok: true,
  })
})

export default createServerEntry({
  async fetch(request) {
    const url = new URL(request.url)

    // API -> Hono
    if (url.pathname.startsWith('/api2')) {
      return app.fetch(request)
    }

    // alles andere -> TanStack
    return handler.fetch(request)
  },
})
