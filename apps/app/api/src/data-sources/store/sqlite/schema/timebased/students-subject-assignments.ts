import { VersionedSchema } from '@repo/utils'
import type { Selectable } from 'kysely'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const StudentSubjectAssignmentDataSchema = new VersionedSchema(
  'v1',
  z.object({})
)

export type StudentSubjectAssignmentData = z.infer<
  typeof StudentSubjectAssignmentDataSchema.currentSchema
>

export type SqliteStudentSubjectAssignment = Selectable<
  SqliteDB['student_subject_assignments']
>
