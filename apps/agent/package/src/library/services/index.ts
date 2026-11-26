import type { AgentBackupService } from './agent-backup/agent-backup-service.js'
import type { AuditService } from './audit/audit-service.js'
import type { LicenseService } from './license/license-service.js'
import type { SystemService } from './system/system-service.js'
import type { TenantService } from './tenant/tenant-service.js'
import type { TenantBackupService } from './tenant-backup/tenant-backup-service.js'

export interface Library {
  tenantService: TenantService
  tenantBackupService: TenantBackupService
  agentBackupService: AgentBackupService
  systemService: SystemService
  auditService: AuditService
  licenseService: LicenseService
}
