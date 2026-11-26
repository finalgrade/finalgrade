import { RateLimiterMemory } from 'rate-limiter-flexible'

export type RateLimitCostType = 'ZERO' | 'LOW' | 'MEDIUM' | 'HIGH'

export interface RateLimiterConfig {
  /**
   * Maximum number of points that can be consumed over duration
   */
  points: number
  /**
   * Number of seconds before consumed points are reset.
   */
  duration: number
  costs: Omit<Record<RateLimitCostType, number>, 'ZERO'>
}

export class RateLimiter {
  private limiter: RateLimiterMemory

  private config: RateLimiterConfig

  public constructor(config: RateLimiterConfig) {
    this.config = config

    const maxCost = Math.max(...Object.values(config.costs))

    if (maxCost > config.points) {
      throw new Error(
        `RateLimiter config error: max cost (${maxCost}) cannot be greater than total points (${config.points})`
      )
    }

    this.limiter = new RateLimiterMemory({
      duration: config.duration,
      points: config.points,
    })
  }

  public async consume(
    key: string,
    costType: RateLimitCostType
  ): Promise<boolean> {
    const cost = costType === 'ZERO' ? 0 : this.config.costs[costType]

    try {
      await this.limiter.consume(key, cost)
      return true
    } catch {
      return false
    }
  }
}
