import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import { IsoDateSchema } from '#api/library/helper/schema.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const StudentExamComponentDataSchema = new VersionedSchema(
  'v1',
  z.object({
    date: IsoDateSchema.nullable(),
    grade: z.string(),
    type: z.enum(['written', 'oral']),
  })
)

export type StudentExamComponentData = z.infer<
  typeof StudentExamComponentDataSchema.currentSchema
>

export type SqliteStudentExamComponent = SqliteDB['student_exam_components']
