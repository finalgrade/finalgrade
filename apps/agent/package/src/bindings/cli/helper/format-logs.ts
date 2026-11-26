import type { AgentBackupOutput } from '#agent/library/services/agent-backup/dto/output.js'
import type { AuditOutput } from '#agent/library/services/audit/dto/output.js'
import type { BackupOutput } from '#agent/library/services/tenant-backup/dto/output.js'

export const formatAgentBackup = (backup: AgentBackupOutput) => {
  return `${backup.id} - agent ${backup.agentVersion} - ${backup.createdAt}`
}

export const formatBackup = (backup: BackupOutput) => {
  const createdAt = backup.createdAt
  const location = backup.location

  const id = backup.id.split('/')[1]

  return `${id} - ${location} - ${createdAt}`
}

export const formatAudit = (audit: AuditOutput) => {
  const createdAt = audit.createdAt
  const action = audit.action
  const entityId = audit.entityId ?? 'N/A'
  const entityType = audit.entityType ?? 'N/A'
  const entrypoint = audit.entrypoint

  return `${createdAt} - ${JSON.stringify(action)} - ${entityType} - ${entityId} - ${entrypoint}`
}
