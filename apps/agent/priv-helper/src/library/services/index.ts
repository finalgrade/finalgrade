import type { SystemService } from './system/system-service.js'
import type { SystemCheckService } from './system-check/system-check-service.js'
import type { TenantService } from './tenant/tenant-service.js'
import type { AgentBackupService } from './tenant-backup/agent/agent-backup-service.js'
import type { TenantBackupService } from './tenant-backup/tenant/tenant-backup-service.js'

export interface Library {
  tenantService: TenantService
  systemService: SystemService
  tenantBackupService: TenantBackupService
  agentBackupService: AgentBackupService
  systemCheckService: SystemCheckService
}
