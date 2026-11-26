import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const CurriculumItemDataSchema = new VersionedSchema(
  'v1',
  z.object({
    description: z.string(),
  })
)

export type CurriculumItemData = z.infer<
  typeof CurriculumItemDataSchema.currentSchema
>

export type SqliteCurriculumItem = SqliteDB['curriculum_items']
