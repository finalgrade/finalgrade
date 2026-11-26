import { NameSchema, SalutationSchema } from '@repo/utils'
import { z } from 'zod'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { TeacherIdSchema } from '#api/library/entites/teacher/teacher.js'
import { UserIdSchema } from '#api/library/entites/user/user.js'

export const TeacherListArgsSchema = z.object({
  ids: TeacherIdSchema.array().optional(),
})

export type TeacherListArgs = z.infer<typeof TeacherListArgsSchema>

export const TeacherOutputSchema = z.object({
  academicTitle: z.string(),
  alias: z.string().array(),
  createdAt: z.iso.datetime(),
  firstName: NameSchema,
  id: TeacherIdSchema,
  lastName: NameSchema,
  salutation: SalutationSchema,
  subjectIds: z.array(SubjectIdSchema),
  updatedAt: z.iso.datetime(),
  userId: UserIdSchema.nullable(),
})

export type TeacherOutput = z.infer<typeof TeacherOutputSchema>
