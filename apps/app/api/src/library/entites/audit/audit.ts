import z from 'zod'
import type { User } from '../user/user.js'
import type { AnyAuditAction } from './actions.js'

export const AuditIdSchema = z
  .number()
  .int()
  .positive()
  .transform((val) => val as Audit['id'])

export const EntityTypeSchema = z.enum([
  'user',
  'backup',
  'session',
  'snapshot',
])
export type EntityType = z.infer<typeof EntityTypeSchema>

export const EntryPointSchema = z.enum(['http', 'cli'])
export type EntryPoint = z.infer<typeof EntryPointSchema>

export interface Audit {
  id: number
  layer: string // like service.user.changePassword
  ipAddressHash: string | null
  userAgentHash: string | null
  actionUserId: User['id'] | null
  action: AnyAuditAction
  entityId: string | null
  entityType: EntityType | null
  entrypoint: EntryPoint
  createdAt: Date
}
