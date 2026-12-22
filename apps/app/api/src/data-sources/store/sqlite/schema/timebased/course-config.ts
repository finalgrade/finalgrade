import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const CourseConfigDataSchema = new VersionedSchema(
  'v1',
  z.object({
    settings: z.object({
      cancelled: z.boolean(),
      enabledAchievementLevel: z.boolean(),
      epochalSemesterId: SemesterIdSchema.nullable(),
      semesterDescriptions: z.partialRecord(SemesterIdSchema, z.string()),
    }),
  })
)

export type CourseConfigData = z.infer<
  typeof CourseConfigDataSchema.currentSchema
>

export type SqliteCourseConfig = SqliteDB['course_configs']
