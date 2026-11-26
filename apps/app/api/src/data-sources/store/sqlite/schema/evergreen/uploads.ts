import { NameSchema, VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const UploadDataSchema = new VersionedSchema(
  'v1',
  z.object({
    content: z
      .object({
        type: z.string(),
      })
      .loose(),
    displayName: NameSchema,
    originalName: NameSchema,
    SHA256Checksum: z.string(),
  })
)

export type UploadData = z.infer<typeof UploadDataSchema.currentSchema>

export type SqliteUpload = SqliteDB['uploads']
