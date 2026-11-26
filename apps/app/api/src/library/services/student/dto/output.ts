import { NameSchema } from '@repo/utils'
import { z } from 'zod'
import { StudentIdSchema } from '#api/library/entites/student/student.js'
import { IsoDateSchema } from '#api/library/helper/schema.js'

export const StudentListArgsSchema = z.object({
  ids: StudentIdSchema.array().optional(),
})

export type StudentListArgs = z.infer<typeof StudentListArgsSchema>

export const StudentOutputSchema = z.object({
  active: z.boolean(),
  createdAt: z.iso.datetime(),
  dateOfBirth: IsoDateSchema.nullable(),
  firstName: NameSchema,
  id: StudentIdSchema,
  lastName: NameSchema,
  placeOfBirth: z.string().nullable(),
  updatedAt: z.iso.datetime(),
})

export type StudentOutput = z.infer<typeof StudentOutputSchema>
