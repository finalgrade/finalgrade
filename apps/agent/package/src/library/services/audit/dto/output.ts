import { AnyAuditActionSchema } from '@repo/priv-helper/library/entites/audit/actions.js'
import {
  AuditIdSchema,
  EntityTypeSchema,
  EntryPointSchema,
} from '@repo/priv-helper/library/entites/audit/audit.js'
import z from 'zod'

export const AuditOutputSchema = z.object({
  action: AnyAuditActionSchema,
  createdAt: z.iso.datetime(),
  entityId: z.string().nullable(),
  entityType: EntityTypeSchema.nullable(),
  entrypoint: EntryPointSchema,
  id: AuditIdSchema,
})

export type AuditOutput = z.infer<typeof AuditOutputSchema>
