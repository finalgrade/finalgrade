import z from 'zod'
import type { AuditAction } from './actions.js'

export const AuditSeveritySchema = z.enum([
  'CRITICAL',
  'DEBUG',
  'INFO',
  'NOTICE',
  'WARNING',
])

export type AuditSeverity = z.infer<typeof AuditSeveritySchema>

export const getAuditActionSeverity = (action: AuditAction): AuditSeverity => {
  if (action.type === 'invalid-audit-action') {
    return 'INFO'
  }

  if (action.result.type === 'failure') {
    return 'WARNING'
  }

  switch (action.type) {
    case 'tenant.create':
    case 'tenant.delete':
      return 'NOTICE'

    case 'tenant.backup.create':
    case 'tenant.backup.restore':
    case 'tenant.backup.delete':
    case 'tenant.backup.remote-download':
    case 'tenant.backup.remote-upload':
    case 'tenant.server.start':
    case 'tenant.server.stop':
    case 'tenant.undelete':
    case 'tenant.purge':
    case 'agent.backup.create':
    case 'agent.backup.restore':
    case 'agent.backup.remote-download':
    case 'agent.backup.remote-upload':
    case 'agent.settings.change':
    case 'agent.app.install':
    case 'agent.releasemanifest.update':
    case 'agent.service.start':
    case 'agent.service.stop':
      return 'INFO'
    default:
      action satisfies never

      return 'DEBUG'
  }
}
