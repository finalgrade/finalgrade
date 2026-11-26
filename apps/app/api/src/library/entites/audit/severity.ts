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
    case 'user.create':
    case 'user.delete':
    case 'user.change-password':
    case 'user.reset-password':
    case 'snapshot.restore':
    case 'user.change-role':
      return 'NOTICE'

    case 'session.create':
    case 'backup.create':
    case 'backup.remote-upload':
    case 'server.start':
      return 'INFO'
    default:
      action satisfies never

      return 'DEBUG'
  }
}
