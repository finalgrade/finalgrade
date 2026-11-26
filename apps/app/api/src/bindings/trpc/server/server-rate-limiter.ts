import type { Context as HonoRequestContext } from 'hono'
import {
  type RateLimitCostType,
  RateLimiter,
  type RateLimiterConfig,
} from '#api/library/auth/rate-limiter.js'
import { RateLimitExceededError } from '#api/library/errors/access.js'
// biome-ignore lint/correctness/noUnusedImports: prevents typescript error
import type * as _HonoContext from '../../../../node_modules/hono/dist/types/context.js'
import { getRequestIpAddress } from './get-request-ip.js'
import type { HonoContext } from './types.js'

export class ServerRateLimit {
  private ratelimit: RateLimiter

  public constructor(config: RateLimiterConfig) {
    this.ratelimit = new RateLimiter(config)
  }

  public async checkRateLimitCost(
    c: HonoRequestContext<HonoContext, any, any>,
    cost: RateLimitCostType
  ) {
    const ip = getRequestIpAddress(c)

    const isValid = await this.ratelimit.consume(ip, cost)

    if (isValid === false) {
      throw new RateLimitExceededError()
    }
  }
}
