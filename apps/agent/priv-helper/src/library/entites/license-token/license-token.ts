export interface LicenseToken {
  id: string
  createdAt: Date
  expiresAt: Date
  grants: {
    maxTenants: number
  }
  isExpired: boolean
  gracePeriodEndsAt: Date
  inGracePeriod: boolean
}
