import { NameSchema, VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const TeacherDataSchema = new VersionedSchema(
  'v1',
  z.object({
    academicTitle: NameSchema,
    alias: z.array(z.string()).default([]),
    salutation: z.enum(['mr', 'ms', 'none']),
    subjectIds: z.array(SubjectIdSchema).default([]),
  })
)

export type TeacherData = z.infer<typeof TeacherDataSchema.currentSchema>

export type SqliteTeacher = SqliteDB['teachers']
