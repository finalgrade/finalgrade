import type { LicenseToken } from '../entites/license-token/license-token.js'
import type { Tenant } from '../entites/tenant/tenant.js'

export interface LicenseManager {
  set: (token: string) => Promise<void>
  fetch: () => Promise<void>
  get: () => Promise<LicenseToken | null>
  createTenantLicense: (
    tenant: Tenant,
    license: LicenseToken | null
  ) => Promise<void>
}
