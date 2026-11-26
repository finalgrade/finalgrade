import type { Tenant } from '../entites/tenant/tenant.js'
import type { TenantServiceStatus } from '../entites/tenant/tenant-service-status.js'

export interface ProcessManager {
  reconcileAgentDeamonService(input: { active: boolean }): Promise<void>

  reconcile(tenants: Tenant[]): Promise<void>
  start(tenantId: Tenant['id']): Promise<void>
  stop(tenantId: Tenant['id']): Promise<void>
  restart(tenantId: Tenant['id']): Promise<void>
  getStatus: (tenantId: Tenant['id']) => Promise<TenantServiceStatus>
  createBackup: (tenantId: Tenant['id']) => Promise<void>
  restoreBackup: (tenantId: Tenant['id']) => Promise<void>
}
