import { z } from 'zod'
import { UserIdSchema, UserNameSchema } from '#api/library/entites/user/user.js'
import { UserRoleArraySchema } from '#api/library/entites/user/user-roles.js'

export const UpsertUserInputSchema = z.object({
  active: z.boolean(),
  id: UserIdSchema,
  name: UserNameSchema,
  password: z.string().optional(),
  roles: UserRoleArraySchema,
})

export type UpsertUserInput = z.infer<typeof UpsertUserInputSchema>

export const UpdatePasswordInputSchema = z.object({
  newPassword: z.string(),
  oldPassword: z.string(),
  userId: UserIdSchema,
})

export type UpdatePasswordInput = z.infer<typeof UpdatePasswordInputSchema>
