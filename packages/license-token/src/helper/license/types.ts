import type { LicenseToken } from '../../types/license-token.js'

export interface LicenseVerificationResult {
  licenseId: string
  isExpired: boolean
  inGracePeriod: boolean
  gracePeriodEndsAt: Date
  token: LicenseToken
}
