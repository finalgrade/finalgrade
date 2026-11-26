import { z } from 'zod'
import { AnyAuditActionSchema } from '#api/library/entites/audit/actions.js'
import { EntryPointSchema } from '#api/library/entites/audit/audit.js'
import { AuditSeveritySchema } from '#api/library/entites/audit/severity.js'
import { UserIdSchema } from '#api/library/entites/user/user.js'

export const ListAuditInputSchema = z.object({
  limit: z.number().int().positive().max(1000),
  offset: z.number().int().nonnegative(),
})

export type ListAuditInput = z.infer<typeof ListAuditInputSchema>

export const AuditOutputSchema = z.object({
  action: AnyAuditActionSchema,
  actionUserId: UserIdSchema.nullable(),
  entrypoint: EntryPointSchema,
  id: z.string(),
  ipAddressHash: z.string().nullable(),
  layer: z.string(),
  severity: AuditSeveritySchema,
  timestamp: z.number().int().nonnegative(),
  userAgentHash: z.string().nullable(),
})

export type AuditOutput = z.infer<typeof AuditOutputSchema>
