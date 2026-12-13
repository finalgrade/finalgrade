import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import { TemplateSemesterConfigSchema } from '#api/library/entites/template-semester/template-semester-config.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const TemplateSemesterDataSchema = new VersionedSchema(
  'v1',
  z.object({
    config: TemplateSemesterConfigSchema,
  })
)

export type TemplateSemesterData = z.infer<
  typeof TemplateSemesterDataSchema.currentSchema
>

export type SqliteTemplateSemester = SqliteDB['template_semesters']
