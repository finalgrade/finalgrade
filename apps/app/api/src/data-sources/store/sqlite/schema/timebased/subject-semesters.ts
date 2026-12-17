import { VersionedSchema } from '@repo/utils'
import z from 'zod'
import { DocumentTextSchema } from '#api/library/entites/text-template/document-text.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const SubjectSemesterDataSchema = new VersionedSchema(
  'v1',
  z.object({
    active: z.boolean(),
    bilingual: z.enum(['en']).nullable(),
    calculationScope: z.enum(['semester', 'year']),
    examEnabled: z.boolean(),
    graded: z.boolean(),
    reportComment: DocumentTextSchema,
  })
)

export type SubjectSemesterData = z.infer<
  typeof SubjectSemesterDataSchema.currentSchema
>

export type SqliteSubjectSemester = SqliteDB['subject_semesters']
