import { CountryCodeSchema, NameSchema } from '@repo/utils'
import { z } from 'zod'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'

export const UpsertStudentInputSchema = z.object({
  active: z.boolean().optional(),
  birthCountry: CountryCodeSchema.nullable().optional(),
  birthDate: IsoDateSchema.nullable().optional(),
  birthPlace: z.string().nullable().optional(),
  firstName: NameSchema,
  id: StudentIdSchema,
  lastName: NameSchema,
  nationality: CountryCodeSchema.nullable().optional(),
})

export type UpsertStudentInput = z.infer<typeof UpsertStudentInputSchema>
