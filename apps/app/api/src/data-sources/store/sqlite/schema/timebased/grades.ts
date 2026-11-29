import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const GradeDataSchema = new VersionedSchema(
  'v1',
  z.object({
    value: z
      .object({
        suffix: z.enum(['+', '-']).nullable(),
        type: z.literal('REGULAR'),
        value: z.string(),
      })
      .or(
        z.object({
          type: z.literal('NOT_PARTICIPATED'),
        })
      )
      .or(
        z.object({
          type: z.literal('EXEMPTED'),
        })
      ),
  })
)

export type GradeData = z.infer<typeof GradeDataSchema.currentSchema>

export type SqliteGrade = SqliteDB['grades']
