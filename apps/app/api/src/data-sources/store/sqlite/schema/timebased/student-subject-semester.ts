import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const StudentSubjectSemesterDataSchema = new VersionedSchema(
  'v1',
  z.object({
    achievementLevel: z.enum(['basic', 'extended']).nullable(),
    grades: z.object({
      reportGrade: z.object({
        type: z.enum(['REGULAR', 'NOT_ASSESSABLE']),
        value: z.string(),
      }),
      researchPaper: z
        .object({
          grade: z.object({ value: z.string() }),
          topic: z.string(),
        })
        .nullable(),
    }),
  })
)

export type StudentSubjectSemesterData = z.infer<
  typeof StudentSubjectSemesterDataSchema.currentSchema
>

export type SqliteStudentSubjectSemester = SqliteDB['student_subject_semesters']
