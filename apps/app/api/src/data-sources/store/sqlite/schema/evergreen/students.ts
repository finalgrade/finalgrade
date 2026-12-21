import { CountryCodeSchema, VersionedSchema } from '@repo/utils'
import type { Selectable } from 'kysely'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const StudentDataSchema = new VersionedSchema(
  'v1',
  z.object({
    birthCountry: CountryCodeSchema.nullable(),
    birthPlace: z.string().nullable(),
    nationality: CountryCodeSchema.nullable(),
  })
)

export type StudentData = z.infer<typeof StudentDataSchema.currentSchema>

export type SqliteStudent = Selectable<SqliteDB['students']>
