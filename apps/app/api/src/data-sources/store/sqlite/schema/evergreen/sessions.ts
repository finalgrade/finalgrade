import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const SessionDataSchema = new VersionedSchema(
  'v1',
  z.object({
    lastVerifiedAt: z.string(),
    secretHash: z.string(),
  })
)

export type SessionData = z.infer<typeof SessionDataSchema.currentSchema>

export type SqliteSession = SqliteDB['sessions']
