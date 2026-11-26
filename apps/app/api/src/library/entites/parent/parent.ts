import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import type { User } from '../user/user.js'

export const ParentIdSchema = NanoIdSchema.transform((id) => id as Parent['id'])

export interface Parent {
  id: Brand<string, 'parent'>
  userId: User['id'] | null
  firstName: string
  lastName: string
  createdAt: Date
  updatedAt: Date
  deletedAt: Date
}
