import {
  type RequestContext,
  updateRequestContext,
  withRequestContext,
} from '../context/request-context.js'
import {
  PermissionDeniedError,
  RateLimitExceededError,
} from '../errors/access.js'
import type { Library } from '../services/index.js'
import { getRateLimitCost } from './decorators.js'
import { PermissionManager } from './permission-manager.js'
import { appPermissions } from './permissions.js'
import { RateLimiter } from './rate-limiter.js'

const ratelimit = new RateLimiter({
  costs: {
    HIGH: 10,
    LOW: 1,
    MEDIUM: 5,
  },
  duration: 30,
  points: 120,
})

export const withAccessControl = (
  lib: Library,
  requestCtx: RequestContext
): Library => {
  // Re-enter this captured request context for every method call.
  // This avoids losing AsyncLocalStorage when the proxy is used later.

  return new Proxy({} as Library, {
    get: (_, libKey: keyof Library) => {
      return new Proxy(
        {},
        {
          get: (__, methodKey: string | symbol) => {
            const service = lib[libKey] as any
            const origMethod = service[methodKey]

            if (typeof origMethod !== 'function') {
              return origMethod
            }

            return async (...args: any[]) =>
              withRequestContext(requestCtx, async () => {
                updateRequestContext({
                  service: {
                    method: methodKey.toString(),
                    name: libKey as string,
                  },
                })

                if (requestCtx.entrypoint === 'cli') {
                  // cli has admin rights, so we don't need to check permissions or rate limits
                  return origMethod.apply(service, args)
                }

                const { session, ipAddress } = requestCtx

                // Since the frontend app often triggers many service method calls in parallel for a single page load (e.g., fetching many entities),
                // we set the default cost to 0 to avoid blocking normal usage.
                // Abuse is prevented by a global rate limiter at the HTTP request level (per IP address).
                // For particularly expensive endpoints, the cost can be set explicitly (e.g., @Cost(10)).
                const rateLimitCost =
                  getRateLimitCost(service, methodKey.toString()) || 'ZERO'

                const isValid = await ratelimit.consume(
                  session?.user.id || ipAddress,
                  rateLimitCost
                )

                if (!isValid) {
                  throw new RateLimitExceededError()
                }

                const permissionManager = new PermissionManager(
                  appPermissions,
                  session?.user || null
                )

                if (session?.user.roles.includes('ADMIN')) {
                  return origMethod.apply(service, args) // Use service as "this"
                }

                const canCall = permissionManager.canCallService(
                  libKey as any,
                  methodKey.toString()
                )

                if (!canCall) {
                  throw new PermissionDeniedError(
                    `Permission denied for service ${libKey as string}, method: ${methodKey as string}`
                  )
                }

                return origMethod.apply(service, args)
              })
          },
        }
      )
    },
  })
}
