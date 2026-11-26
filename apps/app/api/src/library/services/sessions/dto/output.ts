import { NameSchema } from '@repo/utils'
import z from 'zod'
import { SessionIdSchema } from '#api/library/entites/session/session.js'
import { TeacherIdSchema } from '#api/library/entites/teacher/teacher.js'
import { UserIdSchema } from '#api/library/entites/user/user.js'
import { UserRoleArraySchema } from '#api/library/entites/user/user-roles.js'

export const SessionOutputSchema = z.object({
  id: SessionIdSchema,
  user: z.object({
    id: UserIdSchema,
    name: NameSchema,
    roles: UserRoleArraySchema,
    teacherId: TeacherIdSchema.nullable(),
  }),
})

export type SessionOutput = z.infer<typeof SessionOutputSchema>
