import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const ParentDataSchema = new VersionedSchema('v1', z.object({}))

export type ParentData = z.infer<typeof ParentDataSchema.currentSchema>

export type SqliteParent = SqliteDB['parents']
