import { NameSchema } from '@repo/utils'
import { z } from 'zod'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'

export const UpsertStudentInputSchema = z.object({
  active: z.boolean().optional(),
  birthPlace: z.string().nullable().optional(),
  dateOfBirth: IsoDateSchema.nullable().optional(),
  firstName: NameSchema,
  id: StudentIdSchema,
  lastName: NameSchema,
})

export type UpsertStudentInput = z.infer<typeof UpsertStudentInputSchema>
