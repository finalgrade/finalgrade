import { VersionedSchema } from '@repo/utils'
import type { Selectable } from 'kysely'
import { z } from 'zod'
import type { SqliteDB } from '../../kysely/db-types.gen.js'

export const PasswordResetTokenDataSchema = new VersionedSchema(
  'v1',
  z.object({})
)

export type PasswordResetTokenData = z.infer<
  typeof PasswordResetTokenDataSchema.currentSchema
>

export type SqlitePasswordResetToken = Selectable<
  SqliteDB['password_reset_tokens']
>
