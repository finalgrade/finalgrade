import { VersionedSchema } from '@repo/utils'
import type { Selectable } from 'kysely'
import { z } from 'zod'
import { AnyAuditActionSchema } from '#priv-helper/library/entites/audit/actions.js'
import { EntryPointSchema } from '#priv-helper/library/entites/audit/audit.js'
import type { SqliteDB } from '../kysely/db-types.gen.js'

export const AuditDataSchema = new VersionedSchema(
  'v1',
  z.object({
    action: AnyAuditActionSchema,
    entrypoint: EntryPointSchema,
  })
)

export type AuditData = z.infer<typeof AuditDataSchema.currentSchema>

export type SqliteAudit = Selectable<SqliteDB['audits']>
