import { NameSchema, VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const SemesterDataSchema = new VersionedSchema(
  'v1',
  z.object({
    dateOfReportIssue: IsoDateSchema.nullable(),
    gradeLevelConfigByTrack: z.partialRecord(
      z.string(),
      z.record(
        GradeLevelSchema,
        z.object({
          overrides: z.object({
            dateOfReportIssue: IsoDateSchema.nullable(),
            displayName: NameSchema.nullable(),
            endsAt: IsoDateSchema.nullable(),
            startsAt: IsoDateSchema.nullable(),
          }),
        })
      )
    ),
  })
)

export type SemesterData = z.infer<typeof SemesterDataSchema.currentSchema>

export type SqliteSemester = SqliteDB['semesters']
