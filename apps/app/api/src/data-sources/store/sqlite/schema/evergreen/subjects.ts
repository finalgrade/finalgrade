import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const SubjectDataSchema = new VersionedSchema('v1', z.object({}))

export type SubjectData = z.infer<typeof SubjectDataSchema.currentSchema>

export type SqliteSubject = SqliteDB['subjects']
