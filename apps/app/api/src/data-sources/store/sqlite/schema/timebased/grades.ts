import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const GradeDataSchema = new VersionedSchema(
  'v1',
  z.object({
    suffix: z.enum(['+', '-']).nullable(),
    type: z.enum(['REGULAR', 'NOT_PARTICIPATED', 'EXEMPTED']),
  })
)

export type GradeData = z.infer<typeof GradeDataSchema.currentSchema>

export type SqliteGrade = SqliteDB['grades']
