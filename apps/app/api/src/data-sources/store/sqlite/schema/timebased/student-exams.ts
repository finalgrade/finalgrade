import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const StudentExamDataSchema = new VersionedSchema('v1', z.object({}))

export type StudentExamData = z.infer<typeof StudentExamDataSchema.currentSchema>

export type SqliteStudentExam = SqliteDB['student_exams']
