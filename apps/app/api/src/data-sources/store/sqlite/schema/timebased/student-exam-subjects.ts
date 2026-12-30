import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const StudentExamSubjectDataSchema = new VersionedSchema(
  'v1',
  z.object({
    finalGrade: z.string(),
    yearlyGrade: z.string(),
  })
)

export type StudentExamSubjectData = z.infer<
  typeof StudentExamSubjectDataSchema.currentSchema
>

export type SqliteStudentExamSubject = SqliteDB['student_exam_subjects']
