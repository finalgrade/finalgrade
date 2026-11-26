import type { Tenant } from '../entites/tenant/tenant.js'

export const AGENT_USER_NAME = 'finalgrade-agent'
export const AGENT_GROUP_NAME = 'finalgrade-agent'

// unprivileged user that runs npm lifecycle scripts of app releases
export const BUILD_USER_NAME = 'finalgrade-build'
export const BUILD_GROUP_NAME = 'finalgrade-build'

export const createTenantUserName = (tenantId: Tenant['id']): string =>
  `tenant-${tenantId}`
