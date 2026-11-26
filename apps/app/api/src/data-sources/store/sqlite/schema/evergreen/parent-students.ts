import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const ParentStudentDataSchema = new VersionedSchema('v1', z.object({}))

export type ParentStudentData = z.infer<typeof ParentStudentDataSchema.currentSchema>

export type SqliteParentStudent = SqliteDB['parent_students']
