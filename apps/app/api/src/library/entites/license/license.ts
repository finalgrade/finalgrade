export interface License {
  expiresAt: Date
  gracePeriodEndsAt: Date
  grants: {
    features: string[]
  }
}
