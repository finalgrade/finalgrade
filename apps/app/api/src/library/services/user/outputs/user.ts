import { NameSchema } from '@repo/utils'
import { z } from 'zod'
import { UserIdSchema } from '#api/library/entites/user/user.js'
import { UserRoleArraySchema } from '#api/library/entites/user/user-roles.js'

export const UserOutputSchema = z.object({
  active: z.boolean(),
  createdAt: z.iso.datetime(),
  id: UserIdSchema,
  lastLoginAt: z.string().nullable(),
  name: NameSchema,
  roles: UserRoleArraySchema,
  updatedAt: z.iso.datetime(),
})

export type UserOutput = z.infer<typeof UserOutputSchema>
