import { VersionedSchema } from '@repo/utils'
import type { Selectable } from 'kysely'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const AuditDataSchema = new VersionedSchema(
  'v1',
  z.object({
    action: z.looseObject({
      type: z.string(),
    }),
    entrypoint: z.enum(['http', 'cli']),
    ipAddressHash: z.string(),
    layer: z.string(),
    userAgentHash: z.string(),
  })
)

export type AuditData = z.infer<typeof AuditDataSchema.currentSchema>

export type SqliteAudit = Selectable<SqliteDB['audits']>
