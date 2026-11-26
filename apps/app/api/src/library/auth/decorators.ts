import 'reflect-metadata'
import type { RateLimitCostType } from './rate-limiter.js'

const RATE_LIMIT_COST_METADATA_KEY = Symbol('rateLimitCost')

export function Cost(cost: RateLimitCostType) {
  return (target: any, propertyKey: string) => {
    Reflect.defineMetadata(
      RATE_LIMIT_COST_METADATA_KEY,
      cost,
      target,
      propertyKey
    )
  }
}

export function getRateLimitCost(
  target: any,
  propertyKey: string
): RateLimitCostType | null {
  return (
    Reflect.getMetadata(RATE_LIMIT_COST_METADATA_KEY, target, propertyKey) ||
    null
  )
}
