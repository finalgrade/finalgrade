import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const GradeScaleDataSchema = new VersionedSchema(
  'v1',
  z.object({
    bestGrade: z.int().min(0),
    gradeLabels: z.string().array().nullable(),
    isDeletable: z.boolean().default(false),
    worstGrade: z.int().min(0),
  })
)

export type GradeScaleData = z.infer<typeof GradeScaleDataSchema.currentSchema>

export type SqliteGradeScale = SqliteDB['gradescales']
