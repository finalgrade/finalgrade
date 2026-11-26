import { createMiddleware } from 'hono/factory'
import { ServerRateLimit } from '../server-rate-limiter.js'
import type { HonoContext } from './../types.js'

export const createRatelimitMiddleware = () => {
  const serverRateLimit = new ServerRateLimit({
    costs: {
      HIGH: 20,
      LOW: 1,
      MEDIUM: 5,
    },
    duration: 5,
    points: 1000,
  })

  return createMiddleware<HonoContext>(async (c, next) => {
    // the services behind the trpc endpoints have their own internal rate limits,
    // but we want to have a coarse rate limit at the endpoint level as well to prevent abuse and reduce load on the server.
    await serverRateLimit.checkRateLimitCost(c, 'LOW')

    c.set('serverRateLimit', serverRateLimit)

    await next()
  })
}
