import { NameSchema, VersionedSchema } from '@repo/utils'
import { z } from 'zod'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { CountrySchema } from '#api/library/entites/settings/countries.js'
import { EducationTrackSchema } from '#api/library/entites/settings/education-tracks.js'
import { GermanStateSchema } from '#api/library/entites/settings/german-states.js'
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
    settings: z.object({
      abitur_examCommitteeChair: NameSchema,
      educationTracks: EducationTrackSchema.array().min(1),
      gradeLevels: GradeLevelSchema.array().min(1),
      school_address_city: z.string(),
      school_address_country: CountrySchema,
      school_address_postalCode: z.string(),
      school_address_state: GermanStateSchema,
      school_address_street: z.string(),
      school_contact_email: z.string(),
      school_contact_phone: z.string(),
      school_contact_website: z.string(),
      school_displayName: NameSchema,
      school_principal_displayName: NameSchema,
      school_principal_salutation: z.enum(['mr', 'ms', 'none']),
      school_sec2Coordinator_displayName: NameSchema,
      school_sec2Coordinator_salutation: z.enum(['mr', 'ms', 'none']),
    }),
  })
)

export type SemesterData = z.infer<typeof SemesterDataSchema.currentSchema>

export type SqliteSemester = SqliteDB['semesters']
