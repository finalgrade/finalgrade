import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import z from 'zod'
import type { UserRole } from './user-roles.js'

export const UserIdSchema = NanoIdSchema.transform((id) => id as User['id'])

export const UserNameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(100)
  .regex(/^[a-z0-9.-_@]+$/, {
    message: 'Name must contain only alphanumeric characters and .-_@ symbols',
  })

export interface User {
  id: Brand<string, 'user'>
  name: string
  email: string | null
  roles: UserRole[]
  password: string
  active: boolean
  lastLoginAt: Date | null
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}
