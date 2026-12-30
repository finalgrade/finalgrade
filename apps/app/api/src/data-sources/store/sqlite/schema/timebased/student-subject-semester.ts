import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const StudentSubjectSemesterDataSchema = new VersionedSchema(
  'v1',
  z.object({
    achievementLevel: z.enum(['basic', 'extended']).nullable(),
    grades: z.object({
      exam: z
        .object({
          finalGrade: z.object({
            value: z.string(),
          }),
          oralExam: z.object({
            value: z.string(),
          }),
          writtenExam: z.object({
            value: z.string(),
          }),
          yearlyGrade: z.object({
            value: z.string(),
          }),
        })
        .nullable(),
      reportGrade: z.object({
        type: z.enum(['REGULAR', 'NOT_ASSESSABLE']),
        value: z.string(),
      }),
    }),
  })
)

export type StudentSubjectSemesterData = z.infer<
  typeof StudentSubjectSemesterDataSchema.currentSchema
>

export type SqliteStudentSubjectSemester = SqliteDB['student_subject_semesters']
