import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const ClassGroupTeacherDataSchema = new VersionedSchema(
  'v1',
  z.object({})
)

export type ClassGroupTeacherData = z.infer<typeof ClassGroupTeacherDataSchema.currentSchema>

export type SqliteClassGroupTeacher = SqliteDB['class_group_teachers']
