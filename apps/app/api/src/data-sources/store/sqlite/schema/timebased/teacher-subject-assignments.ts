import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const TeacherSubjectAssignmentDataSchema = new VersionedSchema(
  'v1',
  z.object({})
)

export type TeacherSubjectAssignmentData = z.infer<
  typeof TeacherSubjectAssignmentDataSchema.currentSchema
>

export type SqliteTeacherSubjectAssignment =
  SqliteDB['teacher_subject_assignments']
