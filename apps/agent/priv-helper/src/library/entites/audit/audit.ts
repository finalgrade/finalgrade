import z from 'zod'
import type { AnyAuditAction } from './actions.js'

export const AuditIdSchema = z
  .number()
  .int()
  .positive()
  .transform((val) => val as Audit['id'])

export const EntityTypeSchema = z.enum(['tenant', 'backup', 'agent-backup'])

export type EntityType = z.infer<typeof EntityTypeSchema>

export const EntryPointSchema = z.enum(['control-panel', 'cli'])
export type EntryPoint = z.infer<typeof EntryPointSchema>

export interface Audit {
  id: number
  action: AnyAuditAction
  entityId: string | null
  entityType: EntityType | null
  entrypoint: EntryPoint
  createdAt: Date
}
