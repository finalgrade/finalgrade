import { VersionedSchema } from '@repo/utils'
import type { Selectable } from 'kysely'
import z from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const SettingsDataSchema = new VersionedSchema(
  'v1',
  z.object({
    settings: z.object({}).loose(),
  })
)

export type SettingsData = z.infer<typeof SettingsDataSchema.currentSchema>

export type SqliteSettings = Selectable<SqliteDB['settings']>
