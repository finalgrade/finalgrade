import type { HTTPRequestContext } from '#api/library/context/request-context.js'
import type { SystemContext } from '#api/library/context/system/system-ctx.js'
import type { TRPCContext } from '../trpc.js'
import type { ServerRateLimit } from './server-rate-limiter.js'

export type HonoContext = {
  Variables: {
    trpcContext: TRPCContext
    session: HTTPRequestContext['session'] | null
    serverRateLimit: ServerRateLimit
    systemCtx: SystemContext
  }
}
