import { NameSchema, SalutationSchema } from '@repo/utils'
import { z } from 'zod'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeacherIdSchema } from '#api/library/entites/teacher/teacher.js'
import { UserIdSchema } from '#api/library/entites/user/user.js'

export const UpsertTeacherInputSchema = z.object({
  academicTitle: z.string().optional(),
  alias: z.string().array().optional(),
  firstName: NameSchema,
  id: TeacherIdSchema,
  lastName: NameSchema,
  salutation: SalutationSchema,
  subjectIds: z.array(SubjectIdSchema).optional(),
  userId: UserIdSchema.nullable().optional(),
})

export type UpsertTeacherInput = z.infer<typeof UpsertTeacherInputSchema>
