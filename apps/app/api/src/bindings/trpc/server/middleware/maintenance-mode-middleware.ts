import { createMiddleware } from 'hono/factory'
import { HTTPException } from 'hono/http-exception'
import type { HonoContext } from '../types.js'

export const createMaintenanceModeMiddleware = () =>
  createMiddleware<HonoContext>(async (c, next) => {
    if (await c.get('systemCtx').isMaintenanceModeActive()) {
      throw new HTTPException(503, {
        message:
          'The server is currently in maintenance mode. Please try again later.',
      })
    }

    await next()
  })
