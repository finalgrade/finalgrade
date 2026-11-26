import { VersionedSchema } from '@repo/utils'
import type { Selectable } from 'kysely'
import { z } from 'zod'
import { UserRoleArraySchema } from '#api/library/entites/user/user-roles.js'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const UserDataSchema = new VersionedSchema(
  'v1',
  z.object({
    active: z.boolean().default(true),
    lastLoginAt: z.iso.datetime().nullable(),
    roles: UserRoleArraySchema,
  })
)

export type UserData = z.infer<typeof UserDataSchema.currentSchema>

export type SqliteUser = Selectable<SqliteDB['users']>
