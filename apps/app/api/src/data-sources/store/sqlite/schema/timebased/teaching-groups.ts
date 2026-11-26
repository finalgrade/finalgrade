import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const TeachingGroupDataSchema = new VersionedSchema(
  'v1',
  z.object({
    gradeLevels: z.array(GradeLevelSchema),
    index: z.number(),
  })
)

export type TeachingGroupData = z.infer<
  typeof TeachingGroupDataSchema.currentSchema
>

export type SqliteTeachingGroup = SqliteDB['teaching_groups']
