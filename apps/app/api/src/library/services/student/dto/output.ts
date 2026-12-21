import { CountryCodeSchema, NameSchema } from '@repo/utils'
import { z } from 'zod'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'

export const StudentListArgsSchema = z.object({
  ids: StudentIdSchema.array().optional(),
})

export type StudentListArgs = z.infer<typeof StudentListArgsSchema>

export const StudentOutputSchema = z.object({
  active: z.boolean(),
  birthCountry: CountryCodeSchema.nullable(),
  birthDate: IsoDateSchema.nullable(),
  birthPlace: z.string().nullable(),
  createdAt: z.iso.datetime(),
  firstName: NameSchema,
  id: StudentIdSchema,
  lastName: NameSchema,
  nationality: CountryCodeSchema.nullable(),
  updatedAt: z.iso.datetime(),
})

export type StudentOutput = z.infer<typeof StudentOutputSchema>
