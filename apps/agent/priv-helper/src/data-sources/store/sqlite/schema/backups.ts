import { CalVerSchema, VersionedSchema } from '@repo/utils'
import type { Selectable } from 'kysely'
import { z } from 'zod'
import { AgeKeyIdSchema } from '#priv-helper/library/entites/secrets/age.js'
import type { SqliteDB } from '../kysely/db-types.gen.ts'

export const BackupDataSchema = new VersionedSchema(
  'v1',
  z.object({
    appVersion: CalVerSchema,
    encryptedWith: z.literal('age-v2'),
    keyId: AgeKeyIdSchema,
  })
)

export type BackupData = z.infer<typeof BackupDataSchema.currentSchema>

export type SqliteBackup = Selectable<SqliteDB['backups']>
