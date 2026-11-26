import { VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import { IsoDateSchema } from '#api/library/helper/schema.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const AssessmentDataSchema = new VersionedSchema(
  'v1',
  z.object({
    type: z.enum(['default', 'klausur', 'participation']),
    writtenAt: IsoDateSchema.nullable(),
  })
)

export type AssessmentData = z.infer<typeof AssessmentDataSchema.currentSchema>

export type SqliteAssessment = SqliteDB['assessments']
